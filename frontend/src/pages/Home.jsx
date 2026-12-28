import { Link } from 'react-router-dom'
import { BookOpen, Briefcase, FileText, GraduationCap, MessageCircle, PlayCircle, UserRound } from 'lucide-react'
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

      <section className="max-w-6xl mx-auto px-4 py-10 md:py-16 lg:pr-20 xl:pr-4 overflow-hidden grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-primary-500/40 px-4 py-1.5 text-sm font-medium text-primary-700">
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            Plateforme de gestion des stages
          </p>
          <h1 className="mt-5 text-4xl lg:text-5xl font-bold leading-tight">
            Gérez vos stages, <span className="block text-primary-500">de l'affectation à la soutenance</span>
          </h1>
          <p className="mt-6 text-lg text-slate-700">Stagiaires, encadrants et administration suivent le parcours, les projets PFE et les rapports au même endroit.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary !min-h-[3.25rem] !px-7 !text-base">Accéder à mon espace de stage</Link>
            <a href="#decouvrir" className="btn btn-secondary !min-h-[3.25rem] !px-7 !text-base">
              <PlayCircle className="h-5 w-5" aria-hidden="true" />
              Découvrir
            </a>
          </div>
        </div>
        <HeroArt />
      </section>

      {!user && <Notice />}

      <section id="decouvrir" className="max-w-6xl mx-auto px-4 py-16 scroll-mt-4">
        <h2 className="text-3xl font-bold text-center !text-primary-400">Un espace de stage pour chaque profil</h2>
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
