"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function savePlatformPayment(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:admin}=await s.from("platform_admins").select("user_id").eq("user_id",user.id).maybeSingle();if(!admin)throw new Error("Accès administrateur requis.");
 const rawUrl=String(form.get("payment_url")||"").trim();let paymentUrl:string|null=null;if(rawUrl){try{const u=new URL(rawUrl);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();paymentUrl=u.toString();}catch{throw new Error("Le lien SasPay doit être une URL HTTP ou HTTPS valide.");}}
 const {error}=await s.from("platform_payment_settings").upsert({id:true,provider_name:String(form.get("provider_name")||"").trim(),payment_url:paymentUrl,payment_instructions:String(form.get("payment_instructions")||"").trim()||null,updated_by:user.id,updated_at:new Date().toISOString()});
 if(error)throw new Error(error.message);revalidatePath("/admin");
}