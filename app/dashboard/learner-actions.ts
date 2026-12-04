"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function submitLearnerPayment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const planId=String(form.get("plan_id")||"");const reference=String(form.get("payment_reference")||"").trim();const proof=String(form.get("proof_url")||"").trim();
 const {data:plan}=await s.from("access_plans").select("id,coach_id,price_xof,is_active").eq("id",planId).eq("is_active",true).maybeSingle();
 if(!plan)throw new Error("Formule indisponible.");
 const {data:membership}=await s.from("coach_memberships").select("id").eq("coach_id",plan.coach_id).eq("learner_id",user.id).eq("status","active").maybeSingle();
 if(!membership)throw new Error("Vous devez d'abord rejoindre cet espace avec le lien d'invitation du coach.");
 const {error}=await s.from("learner_payments").insert({coach_id:plan.coach_id,learner_id:user.id,plan_id:plan.id,amount_xof:plan.price_xof,payment_reference:reference||null,proof_url:proof||null,status:"submitted",paid_at:new Date().toISOString()});
 if(error)throw new Error(error.message);revalidatePath("/dashboard");redirect("/dashboard?payment=submitted");
}
