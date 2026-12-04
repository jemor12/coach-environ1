"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function verifyLearnerPayment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:p}=await s.from("profiles").select("role").eq("id",user.id).maybeSingle();if(p?.role!=="coach")throw new Error("Action réservée au coach.");
 const id=String(form.get("payment_id")||"");const {error}=await s.rpc("verify_learner_payment",{p_payment_id:id});
 if(error)throw new Error(error.message);revalidatePath("/dashboard/coach");revalidatePath("/dashboard");
}
