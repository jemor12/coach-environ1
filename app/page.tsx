const features = [
  { number: "01", icon: "◫", title: "Un espace pour chaque coach", text: "Présentez votre univers, rassemblez vos apprenants et organisez vos formations dans un espace qui vous ressemble." },
  { number: "02", icon: "▤", title: "Des cours bien structurés", text: "Créez des parcours avec des modules, des leçons, des documents, des vidéos et des exercices." },
  { number: "03", icon: "↗", title: "Une progression visible", text: "Retrouvez vos contenus, vos activités et vos avancées au même endroit, à votre rythme." },
];

export default function Home() {
  return <main className="shell">
    <header className="nav">
      <a className="brand" href="/" aria-label="Coach Environ, accueil"><img src="/logo.svg" alt="Coach Environ" /></a>
      <nav className="navlinks" aria-label="Navigation principale">
        <a href="#fonctionnalites">Fonctionnalités</a><a href="#comment">Comment ça marche</a>
        <a className="nav-login" href="/login">Connexion</a><a className="btn nav-cta" href="/signup">Commencer gratuitement <span>↗</span></a>
      </nav>
    </header>
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> L'apprentissage prend une nouvelle dimension</span>
        <h1>Apprendre mieux.<br/><span>Enseigner autrement.</span></h1>
        <p className="lead">Coach Environ rassemble les coachs et les apprenants dans un environnement simple, structuré et accessible. Des espaces de formation pensés pour faire grandir chaque parcours.</p>
        <div className="actions"><a className="btn" href="/signup">Créer mon compte <span>→</span></a><a className="btn secondary" href="/login">J'ai déjà un compte</a></div>
        <div className="hero-proof"><span className="proof-check">✓</span><span>Un seul compte pour retrouver vos coachs et vos formations.</span></div>
      </div>
      <div className="hero-art" aria-label="Aperçu illustratif d'un espace de formation">
        <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
        <div className="learning-card">
          <div className="learning-top"><div><span className="card-kicker">VOTRE ESPACE</span><h3>Bonjour et bienvenue !</h3></div><div className="avatar-stack"><span>CE</span></div></div>
          <div className="learning-banner"><div className="banner-icon">✦</div><div><small>CONTINUEZ À APPRENDRE</small><strong>Votre prochaine réussite commence ici.</strong></div></div>
          <div className="progress-heading"><strong>Mes formations</strong><span>Voir tout →</span></div>
          <div className="mini-course"><div className="mini-icon blue">✧</div><div className="mini-info"><strong>Compétences numériques</strong><small>Module 2 · 6 leçons</small><div className="progress-track"><i style={{width:"72%"}}/></div></div><b>72%</b></div>
          <div className="mini-course"><div className="mini-icon gold">⌘</div><div className="mini-info"><strong>Entrepreneuriat pratique</strong><small>Module 1 · 4 leçons</small><div className="progress-track"><i style={{width:"38%"}}/></div></div><b>38%</b></div>
          <div className="learning-bottom"><span className="status-dot"/> Votre parcours avance à votre rythme</div>
        </div>
        <div className="floating-note"><span>✦</span><div><strong>Un espace, plusieurs coachs</strong><small>Tout votre apprentissage réuni</small></div></div>
      </div>
    </section>
    <section className="trust-strip"><div><strong>Apprendre</strong><span>avec méthode</span></div><i/><div><strong>Enseigner</strong><span>avec liberté</span></div><i/><div><strong>Progresser</strong><span>avec confiance</span></div></section>
    <section className="section" id="fonctionnalites">
      <div className="section-intro"><span className="eyebrow">Un environnement complet</span><h2>Tout ce qu'il faut pour<br/><span>avancer ensemble.</span></h2><p>Les bons outils pour partager le savoir, accompagner les apprenants et faire vivre une communauté.</p></div>
      <div className="features">{features.map((f)=><article className="feature" key={f.number}><div className="feature-top"><span className="feature-icon">{f.icon}</span><span className="feature-number">{f.number}</span></div><h3>{f.title}</h3><p>{f.text}</p></article>)}</div>
    </section>
    <section className="how-section" id="comment"><div><span className="eyebrow light">Simple dès le premier jour</span><h2>Votre prochaine étape<br/>commence ici.</h2><p>Rejoignez Coach Environ et construisez un parcours d'apprentissage qui vous ressemble.</p></div><a className="btn light-btn" href="/signup">Rejoindre Coach Environ <span>→</span></a></section>
    <footer className="footer"><a className="footer-brand" href="/"><img src="/logo.svg" alt="Coach Environ"/></a><span>© {new Date().getFullYear()} Coach Environ. Tous droits réservés.</span><a href="/login">Se connecter</a></footer>
  </main>;
}