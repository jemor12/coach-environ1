"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type SignupRole = "coach" | "learner";

function EyeIcon({ visible }: { visible: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>{visible && <path d="m4 4 16 16"/>}</svg>;
}

export default function SignupForm({ role, invitationCode = "" }: { role: SignupRole; invitationCode?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const isCoach = role === "coach";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const invitationToken = String(form.get("invitationToken") || "").trim();

    try {
      const supabase = createClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            requested_role: role,
            ...(isCoach ? {} : { invitation_token: invitationToken }),
          },
        },
      });
      if (signupError) throw signupError;

      if (data.session) {
        window.location.assign("/dashboard");
        return;
      }
      setMessage("Votre demande de création a été envoyée. Si la confirmation par e-mail est activée, consultez votre boîte de réception avant de vous connecter.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de créer le compte.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-wrap">
      <aside className="auth-aside">
        <Link className="auth-brand" href="/"><img src="/logo.svg" alt="Coach Environ"/></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow auth-eyebrow">{isCoach ? "Votre espace pédagogique" : "Invitation de votre coach"}</span>
          <h1>{isCoach ? "Créez votre propre communauté de formation." : "Rejoignez l'espace de votre enseignant."}</h1>
          <p>{isCoach ? "Votre espace, vos cours, vos apprenants. Vous invitez directement les personnes que vous accompagnez." : "Vous rejoignez votre coach grâce à son invitation. Coach Environ ne propose pas de catalogue public de coachs."}</p>
        </div>
        <small className="auth-aside-foot">Apprendre · Enseigner · Progresser</small>
      </aside>
      <section className="auth-main">
        <div className="form-card signup-card">
          <span className="form-kicker">{isCoach ? "INSCRIPTION COACH" : "INSCRIPTION APPRENANT"}</span>
          <h2>{isCoach ? "Créer mon espace coach" : "Rejoindre mon coach"}</h2>
          <p className="muted">{isCoach ? "Créez votre compte enseignant. Votre espace sera créé automatiquement." : "Saisissez le code transmis par votre coach pour rejoindre son espace."}</p>
          <form onSubmit={submit}>
            <div className="field"><label htmlFor="firstName">Prénom</label><input id="firstName" name="firstName" autoComplete="given-name" placeholder="Votre prénom" required/></div>
            <div className="field"><label htmlFor="lastName">Nom</label><input id="lastName" name="lastName" autoComplete="family-name" placeholder="Votre nom" required/></div>
            <div className="field"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" placeholder="exemple@email.com" required/></div>
            {!isCoach && <div className="field"><label htmlFor="invitationToken">Code d'invitation</label><input id="invitationToken" name="invitationToken" autoComplete="off" defaultValue={invitationCode} placeholder="Code fourni par votre coach" required/></div>}
            <div className="field"><label htmlFor="password">Mot de passe</label><div className="password-control"><input id="password" name="password" type={show ? "text" : "password"} minLength={8} autoComplete="new-password" placeholder="8 caractères minimum" required/><button className="eye-toggle" type="button" onClick={() => setShow(v => !v)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={show}><EyeIcon visible={show}/></button></div></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {message && <p className="notice" role="status">{message}</p>}
            <button className="btn auth-submit" disabled={loading}>{loading ? "Création..." : isCoach ? "Créer mon espace coach" : "Rejoindre mon coach"} <span>→</span></button>
          </form>
          <p className="form-note">{isCoach ? "Le rôle administrateur est attribué séparément et ne peut jamais être choisi ici." : "Votre compte sera rattaché à l'espace du coach associé à ce code."}</p>
          <p className="auth-switch">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
          <Link className="back-home" href="/signup">← Choisir un autre type de compte</Link>
        </div>
      </section>
    </main>
  );
}
