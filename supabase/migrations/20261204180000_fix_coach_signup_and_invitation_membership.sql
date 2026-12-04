-- Coach Environ: create the correct account type and coach workspace at signup.
-- Learners can only register with an active invitation token from a coach.
-- Platform-admin privileges are never accepted from user-editable signup metadata.

alter table public.coach_profiles
  alter column is_public set default false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  profile_role public.app_role;
  first_name_value text;
  last_name_value text;
  display_name_value text;
  slug_base text;
  invitation_coach_id uuid;
  invitation_id uuid;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'requested_role', 'learner');
  first_name_value := coalesce(nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''), 'Utilisateur');
  last_name_value := coalesce(nullif(trim(new.raw_user_meta_data ->> 'last_name'), ''), '');
  
  if requested_role = 'coach' then
    profile_role := 'coach'::public.app_role;
  else
    -- Any unknown or privileged role request is reduced to learner.
    profile_role := 'learner'::public.app_role;
  end if;

  if profile_role = 'learner' then
    -- An apprenant must arrive through an invitation created by a coach.
    select ci.id, ci.coach_id
      into invitation_id, invitation_coach_id
    from public.coach_invitations as ci
    where ci.token = nullif(trim(new.raw_user_meta_data ->> 'invitation_token'), '')
      and (ci.expires_at is null or ci.expires_at > now())
      and (ci.max_uses is null or ci.uses_count < ci.max_uses)
    for update;

    if invitation_id is null then
      raise exception 'Code d’invitation invalide, expiré ou déjà utilisé.';
    end if;
  end if;

  insert into public.profiles (id, first_name, last_name, phone, role)
  values (
    new.id,
    first_name_value,
    last_name_value,
    new.raw_user_meta_data ->> 'phone',
    profile_role
  );

  if profile_role = 'coach' then
    display_name_value := coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'coach_name'), ''),
      nullif(trim(concat_ws(' ', first_name_value, last_name_value)), ''),
      'Espace de formation'
    );
    slug_base := lower(regexp_replace(display_name_value, '[^a-zA-Z0-9]+', '-', 'g'));
    slug_base := trim(both '-' from slug_base);
    if slug_base = '' then
      slug_base := 'coach';
    end if;

    insert into public.coach_profiles (user_id, slug, display_name, is_public)
    values (
      new.id,
      left(slug_base, 48) || '-' || left(replace(new.id::text, '-', ''), 8),
      display_name_value,
      false
    );
  else
    insert into public.coach_memberships (coach_id, learner_id, status)
    values (invitation_coach_id, new.id, 'active'::public.membership_status);

    update public.coach_invitations
       set uses_count = uses_count + 1
     where id = invitation_id;
  end if;

  return new;
end;
$$;

-- Prevent users from changing their own role through the public profile API.
create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Le type de compte ne peut pas être modifié depuis le profil.';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_self_role_change on public.profiles;
create trigger prevent_self_role_change
before update on public.profiles
for each row execute function public.prevent_self_role_change();

-- Ensure the new coach workspaces are not publicly discoverable by default.
