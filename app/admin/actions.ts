"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function savePlatformPayment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:admin}=await s.from("platform_admins").select("user_id").eq("user_id",user.id).maybeSingle();if(!admin)throw new Error("Accès administrateur requis.");
 const {error}=await s.from("platform_payment_settings").upsert({id:true,provider_name:String(form.get("provider_name")||"").trim(),payment_url:String(form.get("payment_url")||"").trim()||null,payment_instructions:String(form.get("payment_instructions")||"").trim()||null,updated_by:user.id,updated_at:new Date().toISOString()});
 if(error)throw new Error(error.message);revalidatePath("/admin");
}