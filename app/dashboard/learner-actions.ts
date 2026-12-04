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

export async function submitAssignment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const assignmentId=String(form.get("assignment_id")||"");const response=String(form.get("response_text")||"").trim();
 if(!response)throw new Error("Écrivez votre réponse avant de l'envoyer.");
 const {data:a}=await s.from("assignments").select("id,coach_id,course_id").eq("id",assignmentId).maybeSingle();
 if(!a)throw new Error("Activité introuvable ou inaccessible.");
 const {data:m}=await s.from("coach_memberships").select("id").eq("coach_id",a.coach_id).eq("learner_id",user.id).eq("status","active").maybeSingle();
 if(!m)throw new Error("Vous ne faites pas partie de cet espace.");
 const {error}=await s.from("submissions").insert({assignment_id:assignmentId,learner_id:user.id,response_text:response,attachment_url:String(form.get("attachment_url")||"").trim()||null});
 if(error)throw new Error(error.message);revalidatePath("/dashboard");redirect("/dashboard?submitted=1");
}
export async function learnerCreatePost(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const coachId=String(form.get("coach_id")||"");const body=String(form.get("body")||"").trim();if(!body)throw new Error("Le message ne peut pas être vide.");
 const {error}=await s.from("community_posts").insert({coach_id:coachId,author_id:user.id,body});
 if(error)throw new Error(error.message);revalidatePath("/dashboard");
}
export async function learnerCreateComment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const postId=String(form.get("post_id")||"");const body=String(form.get("body")||"").trim();if(!body)throw new Error("Le commentaire ne peut pas être vide.");
 const {error}=await s.from("community_comments").insert({post_id:postId,author_id:user.id,body});
 if(error)throw new Error(error.message);revalidatePath("/dashboard");
}
