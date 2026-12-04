insert into public.coach_subscriptions(coach_id,tier,status,active_learners,amount_xof,trial_ends_at,next_tier,next_amount_xof)
select cp.user_id,'trial','trial',(select count(*)::int from public.coach_memberships m where m.coach_id=cp.user_id and m.status='active'),2000,p.created_at+interval '7 days','starter',2000
from public.coach_profiles cp join public.profiles p on p.id=cp.user_id
where not exists(select 1 from public.coach_subscriptions cs where cs.coach_id=cp.user_id)
on conflict (coach_id) do nothing;