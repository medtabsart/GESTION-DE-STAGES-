import { Link } from 'react-router-dom'
import { BookOpen, FileText, GraduationCap, MessageCircle, PlayCircle, UserRound } from 'lucide-react'
import PublicLayout, { Notice } from '../components/PublicLayout'
import { useAuth } from '../contexts/AuthContext'
import HeroArt from '../components/HeroArt'

const spaces = [
  { id: 'stagiaire', icon: GraduationCap, title: 'Stagiaire', points: ['Voir mon stage et mon encadrant', 'Suivre les étapes de mon projet PFE', 'Déposer mes rapports et livrables', 'Échanger avec mon encadrant'] },
  { id: 'encadrant', icon: BookOpen, title: 'Encadrant', points: ['Suivre mes stagiaires', 'Évaluer les livrables', 'Consulter les documents déposés', 'Envoyer des messages et des annonces'] },
  { id: 'administration', icon: FileText, title: 'Administration', points: ['Gérer les utilisateurs', 'Organiser les stages', 'Affecter les encadrants', 'Voir les indicateurs'] },
]

const shortcuts = [
  { to: '/dashboard', icon: UserRound, text: 'Mon espace' },
  { to: '/pfe', icon: GraduationCap, text: 'Projet PFE' },
  { to: '/messages', icon: MessageCircle, text: 'Messagerie' },
]

const Home = () => {
  const { user } = useAuth()

  return (
    <PublicLayout>
      <div className="hidden lg:flex fixed right-2 top-1/2 -translate-y-1/2 z-30 flex-col gap-3">
        {shortcuts.map((s) => (
          <Link key={s.to} to={s.to} title={s.text} aria-label={s.text} className="h-14 w-14 rounded-full bg-primary-600 text-white shadow-glow flex items-center justify-center hover:brightness-110">
            <s.icon className="h-7 w-7" />
          </Link>
        ))}
      </div>

      <section className="relative overflow-hidden md:min-h-[32rem]">
        <HeroArt />
        <div className="relative max-w-6xl mx-auto px-4 py-12 md:py-24">
          <div className="md:max-w-lg">
            <h1 className="!text-primary-500 text-4xl lg:text-5xl font-bold leading-tight">Bienvenue sur Gestion de Stages,</h1>
            <p className="mt-6 text-lg text-ink">Vous êtes sur la bonne voie pour réussir votre stage et votre projet de fin d'études !</p>
            <p className="mt-4 text-lg text-ink">Stagiaires, encadrants et administration travaillent au même endroit.</p>
            <a href="#decouvrir" className="mt-8 inline-flex items-center gap-3 bg-surface/80 text-accent-dark font-semibold rounded-full shadow-glow border border-primary-500/50 px-7 py-4 hover:bg-primary-50">
              <PlayCircle className="h-6 w-6" aria-hidden="true" />
              Découvrir la plateforme
            </a>
          </div>
        </div>
      </section>

      {!user && <Notice />}

      <section id="decouvrir" className="max-w-6xl mx-auto px-4 py-16 scroll-mt-4">
        <h2 className="text-3xl font-bold text-center !text-primary-400">Un espace pour chaque profil</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {spaces.map((s) => (
            <article key={s.id} id={s.id} className="card border-b-4 border-b-primary-500 flex flex-col scroll-mt-4">
              <s.icon className="h-10 w-10 text-primary-500" aria-hidden="true" />
              <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
              <ul className="mt-3 mb-6 space-y-2 text-sm list-disc pl-5 marker:text-primary-500">
                {s.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary mt-auto self-start">
                {user ? 'Mon espace' : 'Se connecter'}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  )
}

export default Home
