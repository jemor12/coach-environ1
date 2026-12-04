"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { verifyLearnerPayment as verifyPaymentRpc } from "./payments-actions";

async function coachClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "coach") throw new Error("Accès réservé aux comptes Coach.");
  const { data: space } = await supabase.from("coach_profiles").select("user_id").eq("user_id", user.id).single();
  if (!space) throw new Error("Votre espace Coach n'est pas encore initialisé.");
  return { supabase, user };
}
function value(form: FormData, key: string) { return String(form.get(key) ?? "").trim(); }
function safeHttpUrl(raw: string) { if (!raw) return null; try { const u = new URL(raw); return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null; } catch { return null; } }
function slugify(input: string) {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function saveCoachSpace(form: FormData) {
  const { supabase, user } = await coachClient();
  const domain = value(form, "training_domain");
  const name = value(form, "display_name");
  if (!domain || !name) throw new Error("Le nom de votre espace et le domaine de formation sont obligatoires.");
  const paymentUrl = safeHttpUrl(value(form, "payment_url"));
  if (value(form, "payment_url") && !paymentUrl) throw new Error("Le lien de paiement doit être une adresse HTTP ou HTTPS valide.");
  const { error } = await supabase.from("coach_profiles").update({
    display_name: name, training_domain: domain,
    training_description: value(form, "training_description"),
    welcome_message: value(form, "welcome_message"),
    payment_url: paymentUrl,
    payment_instructions: value(form, "payment_instructions") || null,
    contact_email: value(form, "contact_email") || null
  }).eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/coach");
}

export async function createCourse(form: FormData) {
  const { supabase, user } = await coachClient();
  const title = value(form, "title");
  if (title.length < 3) throw new Error("Le titre de la formation est trop court.");
  const { error } = await supabase.from("courses").insert({
    coach_id: user.id, title, slug: slugify(title) + "-" + crypto.randomUUID().slice(0, 8),
    description: value(form, "description") || null, status: "draft"
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createInvitation(form: FormData) {
  const { supabase, user } = await coachClient();
  const max = Number(value(form, "max_uses") || 0);
  const expires = value(form, "expires_at");
  const { data, error } = await supabase.from("coach_invitations").insert({
    coach_id: user.id, max_uses: max > 0 ? max : null, expires_at: expires ? new Date(expires).toISOString() : null
  }).select("token").single();
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
  redirect("/dashboard/coach?invitation=" + encodeURIComponent(data.token));
}

export async function createCommunityPost(form: FormData) {
  const { supabase, user } = await coachClient();
  const body = value(form, "body");
  if (!body) throw new Error("Le message ne peut pas être vide.");
  const { error } = await supabase.from("community_posts").insert({ coach_id: user.id, author_id: user.id, body });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createAnnouncement(form: FormData) {
  const { supabase, user } = await coachClient();
  const title = value(form, "title"), body = value(form, "body");
  if (!title || !body) throw new Error("Le titre et le message sont obligatoires.");
  const { error } = await supabase.from("announcements").insert({ coach_id: user.id, title, body, published_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createAssignment(form: FormData) {
  const { supabase, user } = await coachClient();
  const title = value(form, "title");
  if (!title) throw new Error("Donnez un titre à votre activité.");
  const { error } = await supabase.from("assignments").insert({
    coach_id: user.id, title, instructions: value(form, "instructions") || null,
    assessment_type: value(form, "assessment_type") || "exercise",
    due_at: value(form, "due_at") ? new Date(value(form, "due_at")).toISOString() : null,
    max_score: Number(value(form, "max_score") || 20)
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createAccessPlan(form: FormData) {
  const { supabase, user } = await coachClient();
  const name = value(form, "name");
  const type = value(form, "access_type");
  const price = Number(value(form, "price_xof") || 0);
  const duration = Number(value(form, "duration_days") || 0);
  const url = value(form, "payment_url");
  if (!name) throw new Error("Donnez un nom à cette formule.");
  if (!["free","course_purchase","subscription"].includes(type)) throw new Error("Type d'accès invalide.");
  if (type !== "free" && price <= 0) throw new Error("Indiquez un prix supérieur à zéro.");
  if (type !== "free" && !url) throw new Error("Ajoutez le lien de paiement que vos apprenants utiliseront.");
  if (type !== "free" && !safeHttpUrl(url)) throw new Error("Le lien de paiement doit être une adresse HTTP ou HTTPS valide.");
  if (type === "course_purchase" && !value(form, "course_id")) throw new Error("Choisissez la formation concernée par cet achat.");
  const { error } = await supabase.from("access_plans").insert({
    coach_id: user.id, name, access_type: type, price_xof: type === "free" ? 0 : price,
    duration_days: duration > 0 ? duration : null, course_id: value(form, "course_id") || null,
    payment_url: safeHttpUrl(url), payment_instructions: value(form, "payment_instructions") || null,
    access_scope: value(form, "course_id") ? "single_course" : "platform"
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createModule(form: FormData) {
  const { supabase, user } = await coachClient();
  const courseId = value(form, "course_id");
  const title = value(form, "title");
  const { data: course } = await supabase.from("courses").select("id").eq("id", courseId).eq("coach_id", user.id).maybeSingle();
  if (!course) throw new Error("Formation introuvable.");
  const { error } = await supabase.from("course_modules").insert({ course_id: courseId, title, description: value(form, "description") || null });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function createLesson(form: FormData) {
  const { supabase, user } = await coachClient();
  const moduleId = value(form, "module_id");
  const title = value(form, "title");
  const { data: module } = await supabase.from("course_modules").select("id,course_id").eq("id", moduleId).maybeSingle();
  if (!module) throw new Error("Module introuvable.");
  const { data: course } = await supabase.from("courses").select("id").eq("id", module.course_id).eq("coach_id", user.id).maybeSingle();
  if (!course) throw new Error("Module introuvable.");
  const { error } = await supabase.from("lessons").insert({
    module_id: moduleId, title, content: value(form, "content") || null,
    media_url: value(form, "media_url") || value(form, "external_media_url") || null, media_type: value(form, "media_type") || (value(form, "external_media_url") ? "link" : null),
    is_preview: form.get("is_preview") === "on"
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
}

export async function verifyLearnerPayment(form: FormData) { return verifyPaymentRpc(form); }

export async function publishCourse(form: FormData) {
  const { supabase, user } = await coachClient();
  const id = value(form, "course_id");
  const { error } = await supabase.from("courses").update({ status: "published" }).eq("id", id).eq("coach_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/courses/" + id);
}
export async function gradeSubmission(form: FormData) {
  const { supabase, user } = await coachClient();
  const id = value(form, "submission_id");
  const score = Number(value(form, "score"));
  const feedback = value(form, "feedback");
  if (!Number.isFinite(score) || score < 0) throw new Error("Note invalide.");
  const { error } = await supabase.from("submissions").update({ score, feedback, graded_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/coach/results");
}
