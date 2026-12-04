drop policy if exists coach_profiles_member_read on public.coach_profiles;
create policy coach_profiles_member_read on public.coach_profiles for select to authenticated using (is_public or user_id=(select auth.uid()) or exists(select 1 from public.coach_memberships m where m.coach_id=coach_profiles.user_id and m.learner_id=(select auth.uid()) and m.status='active'));
grant select,insert,update,delete on public.assessment_questions,public.assessment_answer_keys,public.assessment_responses,public.platform_payments,public.platform_payment_settings to authenticated;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
declare requested_role text; profile_role public.app_role; first_name_value text; last_name_value text; display_name_value text; slug_base text; invitation_coach_id uuid; invitation_id uuid;
begin
 requested_role:=coalesce(new.raw_user_meta_data->>'requested_role','learner');
 first_name_value:=coalesce(nullif(trim(new.raw_user_meta_data->>'first_name'),''),'Utilisateur');
 last_name_value:=coalesce(nullif(trim(new.raw_user_meta_data->>'last_name'),''),'');
 if requested_role='coach' then profile_role:='coach'::public.app_role; else profile_role:='learner'::public.app_role; end if;
 if profile_role='learner' then
  select ci.id,ci.coach_id into invitation_id,invitation_coach_id from public.coach_invitations ci
   where ci.token=nullif(trim(new.raw_user_meta_data->>'invitation_token'),'') and (ci.expires_at is null or ci.expires_at>now()) and (ci.max_uses is null or ci.uses_count<ci.max_uses) for update;
  if invitation_id is null then raise exception 'Code d’invitation invalide, expiré ou déjà utilisé.'; end if;
 end if;
 insert into public.profiles(id,first_name,last_name,phone,role) values(new.id,first_name_value,last_name_value,new.raw_user_meta_data->>'phone',profile_role);
 if profile_role='coach' then
  display_name_value:=coalesce(nullif(trim(new.raw_user_meta_data->>'coach_name'),''),nullif(trim(concat_ws(' ',first_name_value,last_name_value)),''),'Espace de formation');
  slug_base:=trim(both '-' from lower(regexp_replace(display_name_value,'[^a-zA-Z0-9]+','-','g'))); if slug_base='' then slug_base:='coach'; end if;
  insert into public.coach_profiles(user_id,slug,display_name,is_public) values(new.id,left(slug_base,48)||'-'||left(replace(new.id::text,'-',''),8),display_name_value,false);
  insert into public.coach_subscriptions(coach_id,tier,status,active_learners,amount_xof,trial_ends_at) values(new.id,'trial','trial',0,0,now()+interval '7 days') on conflict (coach_id) do nothing;
 else
  insert into public.coach_memberships(coach_id,learner_id,status) values(invitation_coach_id,new.id,'active'::public.membership_status);
  update public.coach_invitations set uses_count=uses_count+1 where id=invitation_id;
 end if;
 return new;
end; $$;
