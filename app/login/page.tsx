"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function EyeIcon({ visible }: { visible: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>{visible && <path d="m4 4 16 16"/>}</svg>;
}

export default function LoginPage() {
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  const [show,setShow] = useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    const data = new FormData(e.currentTarget);
    try {
      const supabase = createClient();
      const {error} = await supabase.auth.signInWithPassword({email:String(data.get("email")),password:String(data.get("password"))});
      if(error) throw error;
      window.location.href = "/dashboard";
    } catch(err) { setError(err instanceof Error ? err.message : "Connexion impossible."); }
    finally { setLoading(false); }
  }
  return <main className="auth-wrap">
    <aside className="auth-aside">
      <Link className="auth-brand" href="/"><img src="/logo.svg" alt="Coach Environ"/></Link>
      <div className="auth-aside-copy"><span className="eyebrow auth-eyebrow">Heureux de vous revoir</span><h1>Votre prochaine réussite vous attend.</h1><p>Retrouvez vos cours, vos coachs et votre communauté dans un espace pensé pour votre progression.</p></div>
      <small className="auth-aside-foot">Apprendre · Enseigner · Progresser</small>
    </aside>
    <section className="auth-main"><div className="form-card">
      <span className="form-kicker">VOTRE ESPACE D'APPRENTISSAGE</span><h2>Bon retour !</h2><p className="muted">Connectez-vous pour continuer votre parcours.</p>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" placeholder="exemple@email.com" required /></div>
        <div className="field"><label htmlFor="password">Mot de passe</label><div className="password-control"><input id="password" name="password" type={show?"text":"password"} autoComplete="current-password" placeholder="Saisissez votre mot de passe" required/><button className="eye-toggle" type="button" onClick={()=>setShow(v=>!v)} aria-label={show?"Masquer le mot de passe":"Afficher le mot de passe"} aria-pressed={show}><EyeIcon visible={show}/></button></div></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn auth-submit" disabled={loading}>{loading?"Connexion...":"Se connecter"} <span>→</span></button>
      </form>
      <p className="auth-switch">Pas encore de compte ? <Link href="/signup">Créer un compte</Link></p><Link className="back-home" href="/">← Retour à l'accueil</Link>
    </div></section>
  </main>;
}