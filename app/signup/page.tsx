import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="auth-wrap">
      <aside className="auth-aside">
        <Link className="auth-brand" href="/"><img src="/logo.svg" alt="Coach Environ"/></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow auth-eyebrow">Bienvenue sur Coach Environ</span>
          <h1>Un espace de formation pour chaque coach.</h1>
          <p>Les enseignants créent leur propre espace et invitent directement leurs apprenants. Chaque communauté reste organisée autour de son coach.</p>
        </div>
        <small className="auth-aside-foot">Apprendre · Enseigner · Progresser</small>
      </aside>
      <section className="auth-main">
        <div className="form-card signup-card">
          <span className="form-kicker">CHOISIR VOTRE ESPACE</span>
          <h2>Comment souhaitez-vous utiliser Coach Environ ?</h2>
          <p className="muted">Deux parcours distincts, selon votre rôle dans la formation.</p>
          <div className="signup-choices">
            <Link className="signup-choice" href="/signup/coach">
              <span className="signup-choice-icon">🎓</span>
              <strong>Je suis coach / enseignant</strong>
              <span>Créer mon espace, publier mes cours et inviter mes apprenants.</span>
              <b>Créer mon espace <span aria-hidden="true">→</span></b>
            </Link>
            <Link className="signup-choice" href="/signup/learner">
              <span className="signup-choice-icon">📘</span>
              <strong>Je suis apprenant</strong>
              <span>Rejoindre l'espace d'un coach avec son code d'invitation.</span>
              <b>Rejoindre mon coach <span aria-hidden="true">→</span></b>
            </Link>
          </div>
          <p className="auth-switch">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
          <Link className="back-home" href="/">← Retour à l'accueil</Link>
        </div>
      </section>
    </main>
  );
}
