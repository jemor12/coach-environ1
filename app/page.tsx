const features = [
  { icon: "🎓", title: "Un espace par coach", text: "Chaque formateur présente ses cours, ses ressources et sa communauté dans un espace personnalisé." },
  { icon: "📚", title: "Des cours structurés", text: "Organisez vos formations en modules et leçons, avec des documents, vidéos et exercices." },
  { icon: "📈", title: "Un suivi clair", text: "Les apprenants retrouvent leurs contenus et suivent leur progression au même endroit." },
];

export default function Home() {
  return <main className="shell">
    <nav className="nav"><a className="brand" href="/"><span className="brand-mark">C</span> Coach Environ</a><div className="navlinks"><a href="#fonctionnalites">Fonctionnalités</a><a href="/login">Connexion</a><a className="btn" href="/signup">Commencer gratuitement</a></div></nav>
    <section className="hero"><div><span className="eyebrow">La formation, mieux organisée</span><h1>Apprendre ensemble. <span>Progresser durablement.</span></h1><p className="lead">Coach Environ réunit les coachs et leurs apprenants dans des espaces de formation simples, organisés et accessibles. Un compte pour suivre plusieurs formateurs et avancer à son rythme.</p><div className="actions"><a className="btn" href="/signup">Créer mon espace</a><a className="btn secondary" href="/login">J'ai déjà un compte</a></div></div>
    <div className="visual"><div className="visual-head"><div className="visual-title">Votre espace d'apprentissage</div><span className="pill">● Organisé</span></div><div className="metric-grid"><div className="metric"><small>Mes formations</small><strong>03</strong></div><div className="metric"><small>Progression</small><strong>78%</strong></div></div><div style={{marginTop:22,fontWeight:800,fontSize:13}}>Reprendre mon apprentissage</div><div className="course"><div className="course-icon">🧠</div><div><b>Les bases de l'entrepreneuriat</b><small>Module 2 · 6 leçons</small></div></div><div className="course"><div className="course-icon">💻</div><div><b>Compétences numériques</b><small>Module 1 · 4 leçons</small></div></div><div className="course"><div className="course-icon">🚀</div><div><b>Développer son projet</b><small>Module 3 · 8 leçons</small></div></div></div></section>
    <section className="section" id="fonctionnalites"><span className="eyebrow">Un environnement complet</span><h2>Tout pour apprendre et enseigner</h2><div className="features">{features.map((f)=><article className="feature" key={f.title}><div className="emoji">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p></article>)}</div></section>
    <footer className="footer">© {new Date().getFullYear()} Coach Environ. Tous droits réservés.</footer>
  </main>;
}
