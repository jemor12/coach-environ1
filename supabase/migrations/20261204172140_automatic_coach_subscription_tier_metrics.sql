create or replace function public.sync_coach_subscription_metrics() returns trigger language plpgsql security definer set search_path='' as $$
declare v_coach uuid; v_count integer; v_tier text; v_amount integer;
begin if tg_op='DELETE' then v_coach:=old.coach_id; else v_coach:=new.coach_id; end if;
 select count(*) into v_count from public.coach_memberships where coach_id=v_coach and status='active';
 if v_count<=30 then v_tier:='starter';v_amount:=2000; elsif v_count<=99 then v_tier:='growth';v_amount:=5000; else v_tier:='academy';v_amount:=20000; end if;
 update public.coach_subscriptions set active_learners=v_count,next_tier=case when status='trial' then v_tier else null end,next_amount_xof=case when status='trial' then v_amount else null end,tier=case when status='trial' then 'trial' else v_tier end,amount_xof=v_amount,updated_at=now() where coach_id=v_coach;
 return null; end; $$;
drop trigger if exists sync_coach_subscription_metrics on public.coach_memberships;
create trigger sync_coach_subscription_metrics after insert or update of status or delete on public.coach_memberships for each row execute function public.sync_coach_subscription_metrics();