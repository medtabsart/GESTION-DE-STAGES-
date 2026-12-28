import { useEffect, useState } from 'react'
import { Outlet, Link, NavLink, useLocation } from 'react-router-dom'
import { LogOut, Menu, UserRound, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { label } from './ui'
import Brand from './Brand'
import { pageIcons } from './pageIcons'
import ThemeToggle from './ThemeToggle'
import Notifications from './Notifications'

const Layout = () => {
  const { user, logout, isAdmin, isEncadrant, isStagiaire } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const navItems = [
    { path: '/dashboard', label: 'Tableau de bord', show: true },
    { path: '/my-interns', label: 'Mes stagiaires', show: isEncadrant() },
    { path: '/users', label: 'Utilisateurs', show: isAdmin() },
    { path: '/stages', label: 'Stages', show: isAdmin() || isEncadrant() },
    { path: '/assignments', label: 'Affectations', show: isAdmin() },
    { path: '/messages', label: 'Messagerie', show: isEncadrant() || isStagiaire() },
    { path: '/documents', label: 'Documents', show: true },
    { path: '/pfe', label: 'Projet PFE', show: true },
  ].filter((item) => item.show)

  const icon = (path) => {
    const Icon = pageIcons[path]
    return <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
  }

  const linkClass = ({ isActive }) =>
    `font-medium whitespace-nowrap border-b-4 ${isActive ? 'border-primary-500 text-primary-700' : 'border-transparent text-ink hover:text-primary-700'}`

  return (
    <div className="min-h-screen flex flex-col">
      <header className="relative">
        <Brand />
        <div className="bg-charcoal h-[4.5rem] flex items-center justify-end gap-2 sm:gap-4 px-4 lg:px-12">
          <Link to="/profile" title="Mon profil" className="flex items-center gap-2 bg-surface text-ink rounded-full px-4 py-2 text-sm font-semibold hover:bg-primary-50">
            <UserRound className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:block max-w-[14rem] truncate">{user?.prenom} {user?.nom}</span>
            <span className="hidden md:block font-normal text-slate-500">· {label(user?.role)}</span>
            <span className="sr-only sm:hidden">Mon profil</span>
          </Link>
          <ThemeToggle />
          <Notifications />
          <button onClick={logout} className="flex items-center gap-2 text-white text-sm p-2 rounded-full hover:bg-white/10" aria-label="Déconnexion" title="Déconnexion">
            <LogOut className="h-5 w-5" />
            <span className="hidden md:inline">Déconnexion</span>
          </button>
          <button onClick={() => setOpen(!open)} className="lg:hidden text-white p-2" aria-expanded={open} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <nav aria-label="Navigation principale" className="hidden lg:flex justify-end gap-8 bg-surface border-b border-slate-200 px-12 h-16 items-stretch">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={(s) => `${linkClass(s)} flex items-center gap-2 pt-1 text-sm`}><span className="hidden xl:block">{icon(item.path)}</span>{item.label}</NavLink>
          ))}
        </nav>
        {open && (
          <nav aria-label="Menu mobile" className="lg:hidden bg-surface border-b border-slate-200 shadow-card px-4 pb-3">
            {[...navItems, { path: '/profile', label: 'Mon profil' }].map((item) => (
              <NavLink key={item.path} to={item.path} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 font-medium ${isActive ? 'bg-primary-50 text-primary-700' : 'text-ink'}`}>
                {icon(item.path)}
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto py-8 px-4">
        <Outlet />
      </main>

      <footer className="bg-charcoal text-white text-sm text-center px-4 py-5">
        Gestion des Stages © {new Date().getFullYear()}
      </footer>
    </div>
  )
}

export default Layout
