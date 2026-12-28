import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import Brand from './Brand'
import ThemeToggle from './ThemeToggle'

const PublicLayout = ({ children }) => {
  const { user } = useAuth()
  const target = user ? '/dashboard' : '/login'

  return (
    <div className="min-h-screen flex flex-col circuit-bg">
      <header className="relative">
        <Brand />
        <div className="bg-charcoal h-[4.5rem] flex items-center justify-end gap-3 px-4 lg:px-12">
          <ThemeToggle />
          <Link to={target} className="flex items-center gap-3 bg-surface text-ink text-sm font-semibold rounded-full px-5 py-3 hover:bg-primary-50">
            <UserRound className="h-5 w-5" aria-hidden="true" />
            {user ? 'Mon espace' : 'Me connecter'}
          </Link>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-charcoal text-white text-sm">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-wrap gap-x-10 gap-y-3 items-center justify-center md:justify-between">
          <span className="font-semibold">Gestion de Stages · de l'affectation à la soutenance</span>
          <nav aria-label="Liens de pied de page" className="flex flex-wrap justify-center gap-x-8 gap-y-2">
            <a href="/#stagiaire" className="hover:underline">Stagiaires</a>
            <a href="/#encadrant" className="hover:underline">Encadrants</a>
            <a href="/#administration" className="hover:underline">Administration</a>
            <Link to="/forgot-password" className="hover:underline">Mot de passe oublié</Link>
          </nav>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  )
}

export const Notice = () => (
  <div className="max-w-5xl mx-auto px-4">
    <div className="rounded-lg border border-accent/40 bg-accent/10 text-slate-800 p-4">
      <p className="font-semibold">Première connexion ?</p>
      <p className="text-sm mt-1">Votre compte est créé par l'administration. Utilisez l'e-mail et le mot de passe qu'elle vous a communiqués.</p>
    </div>
  </div>
)

export default PublicLayout
