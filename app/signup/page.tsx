"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function EyeIcon({ visible }: { visible: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>{visible && <path d="m4 4 16 16"/>}</svg>;
}

export default function SignupPage() {
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [show,setShow] = useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setLoading(true);
    const form = new FormData(e.currentTarget);
    const firstName=String(form.get("firstName")||"").trim();
    const lastName=String(form.get("lastName")||"").trim();
    const email=String(form.get("email")||"").trim();
    const password=String(form.get("password")||"");
    const role=String(form.get("role")||"learner");
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.signUp({email,password,options:{data:{first_name:firstName,last_name:lastName,requested_role:role}}});
      if(error) throw error;
      window.location.href="/dashboard";
    } catch(err) { setError(err instanceof Error?err.message:"Impossible de créer le compte."); }
    finally { setLoading(false); }
  }
  return <main className="auth-wrap">
    <aside className="auth-aside">
      <Link className="auth-brand" href="/"><img src="/logo.svg" alt="Coach Environ"/></Link>
      <div className="auth-aside-copy"><span className="eyebrow auth-eyebrow">Bienvenue dans votre communauté</span><h1>Faites de chaque étape un progrès.</h1><p>Rejoignez vos coachs, partagez vos connaissances et construisez votre propre espace de formation.</p></div>
      <small className="auth-aside-foot">Apprendre · Enseigner · Progresser</small>
    </aside>
    <section className="auth-main"><div className="form-card signup-card">
      <span className="form-kicker">COMMENCEZ VOTRE PARCOURS</span><h2>Créer un compte</h2><p className="muted">Quelques informations pour rejoindre Coach Environ.</p>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="firstName">Prénom</label><input id="firstName" name="firstName" autoComplete="given-name" placeholder="Votre prénom" required/></div>
        <div className="field"><label htmlFor="lastName">Nom</label><input id="lastName" name="lastName" autoComplete="family-name" placeholder="Votre nom" required/></div>
        <div className="field"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" placeholder="exemple@email.com" required/></div>
        <div className="field"><label htmlFor="role">Je souhaite</label><select id="role" name="role"><option value="learner">Apprendre avec des coachs</option><option value="coach">Créer mon espace de coach</option></select></div>
        <div className="field"><label htmlFor="password">Mot de passe</label><div className="password-control"><input id="password" name="password" type={show?"text":"password"} minLength={8} autoComplete="new-password" placeholder="8 caractères minimum" required/><button className="eye-toggle" type="button" onClick={()=>setShow(v=>!v)} aria-label={show?"Masquer le mot de passe":"Afficher le mot de passe"} aria-pressed={show}><EyeIcon visible={show}/></button></div></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn auth-submit" disabled={loading}>{loading?"Création...":"Créer mon compte"} <span>→</span></button>
      </form>
      <p className="form-note">Le rôle administrateur ne peut pas être choisi lors de l'inscription.</p><p className="auth-switch">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
    </div></section>
  </main>;
}