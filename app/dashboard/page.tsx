import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Profile = {
  first_name: string | null;
  last_name: string | null;
  role: "learner" | "coach" | string;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: adminRecord }, { count: coachCount }, { count: accessCount }, { count: courseCount }] =
    await Promise.all([
      supabase.from("profiles").select("first_name,last_name,role").eq("id", user.id).maybeSingle(),
      supabase.from("platform_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
      supabase.from("coach_memberships").select("id", { count: "exact", head: true }).eq("learner_id", user.id),
      supabase.from("learner_access").select("id", { count: "exact", head: true }).eq("learner_id", user.id).gt("ends_at", new Date().toISOString()),
      supabase.from("courses").select("id", { count: "exact", head: true }).eq("coach_id", user.id),
    ]);

  const currentProfile = (profile ?? {}) as Profile;
  const isAdmin = Boolean(adminRecord);
  const role = isAdmin ? "Administrateur" : currentProfile.role === "coach" ? "Coach" : "Apprenant";
  const firstName = currentProfile.first_name || String(user.user_metadata?.first_name || "");
  const displayName = [firstName, currentProfile.last_name].filter(Boolean).join(" ") || user.email || "Bienvenue";

  const cards = currentProfile.role === "coach" && !isAdmin
    ? [
        { icon: "📚", title: "Mes formations", value: String(courseCount ?? 0), description: "Formations que vous avez créées" },
        { icon: "👥", title: "Mes apprenants", value: "Espace prêt", description: "Retrouvez les personnes inscrites à vos espaces" },
        { icon: "📣", title: "Communauté", value: "Espace prêt", description: "Préparez vos annonces et échanges" },
      ]
    : [
        { icon: "📚", title: "Mes formations", value: String(accessCount ?? 0), description: "Accès actifs à vos cours" },
        { icon: "👥", title: "Mes coachs", value: String(coachCount ?? 0), description: "Espaces de coach que vous avez rejoints" },
        { icon: "⚙️", title: "Mon profil", value: "Compte actif", description: "Consultez vos informations de compte" },
      ];

  return (
    <main className="dash">
      <nav className="dash-nav">
        <Link className="brand" href="/dashboard" aria-label="Coach Environ, tableau de bord">
          <img src="/logo.svg" alt="Coach Environ" />
        </Link>
        <div className="dash-nav-actions">
          {isAdmin && <span className="admin-label">Administration</span>}
          <form action="/auth/signout" method="post">
            <button className="btn secondary" type="submit">Se déconnecter</button>
          </form>
        </div>
      </nav>

      <section className="dash-content">
        <span className="eyebrow">Espace {role.toLowerCase()}</span>
        <h1>Bonjour {displayName} 👋</h1>
        <p className="muted">Bienvenue sur votre espace Coach Environ. Retrouvez ici le suivi de votre compte et de vos activités.</p>

        {isAdmin && (
          <section className="admin-welcome">
            <strong>Compte administrateur reconnu</strong>
            <p>Les outils de gestion de la plateforme sont réservés à ce compte. Les apprenants et les coachs conservent leurs propres droits.</p>
          </section>
        )}

        <div className="dash-cards">
          {cards.map((card) => (
            <article className="dash-card" key={card.title}>
              <div className="emoji" aria-hidden="true">{card.icon}</div>
              <h3>{card.title}</h3>
              <strong className="dash-card-value">{card.value}</strong>
              <p>{card.description}</p>
            </article>
          ))}
        </div>

        <section className="dash-next">
          <h2>Votre compte</h2>
          <div className="account-row"><span>Nom</span><strong>{displayName}</strong></div>
          <div className="account-row"><span>Adresse e-mail</span><strong>{user.email}</strong></div>
          <div className="account-row"><span>Type de compte</span><strong>{role}</strong></div>
        </section>

        <p className="dash-security">Vos données restent protégées par les règles d'accès de Supabase. Les paiements et les accès payants ne sont jamais considérés comme validés sans vérification.</p>
      </section>
    </main>
  );
}
