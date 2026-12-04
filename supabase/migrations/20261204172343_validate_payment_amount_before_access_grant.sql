create or replace function public.verify_learner_payment(p_payment_id uuid)
returns void language plpgsql security invoker set search_path=public
as $$
declare v_payment public.learner_payments%rowtype; v_plan public.access_plans%rowtype;
begin
 select * into v_payment from public.learner_payments where id=p_payment_id and coach_id=(select auth.uid()) for update;
 if not found then raise exception 'Paiement introuvable ou accès refusé.'; end if;
 if v_payment.status not in ('submitted','pending') then raise exception 'Ce paiement a déjà été traité.'; end if;
 if v_payment.plan_id is null then raise exception 'Aucune formule associée à ce paiement.'; end if;
 select * into v_plan from public.access_plans where id=v_payment.plan_id and coach_id=(select auth.uid()) and is_active;
 if not found then raise exception 'La formule est introuvable ou inactive.'; end if;
 if v_payment.amount_xof<>v_plan.price_xof then raise exception 'Le montant déclaré ne correspond pas au tarif de la formule.'; end if;
 update public.learner_payments set status='verified',verified_at=now(),verified_by=(select auth.uid()),paid_at=coalesce(paid_at,now()) where id=p_payment_id;
 insert into public.learner_access(coach_id,learner_id,plan_id,course_id,starts_at,ends_at,granted_by)
 values(v_payment.coach_id,v_payment.learner_id,v_plan.id,v_plan.course_id,now(),case when v_plan.duration_days is null then null else now()+make_interval(days=>v_plan.duration_days) end,(select auth.uid()));
end; $$;
revoke all on function public.verify_learner_payment(uuid) from public,anon;
grant execute on function public.verify_learner_payment(uuid) to authenticated;