import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  UserCheck, 
  MessageSquare, 
  FileText, 
  BookOpen, 
  User, 
  LogOut
} from 'lucide-react'

const Layout = () => {
  const { user, logout, isAdmin, isEncadrant, isStagiaire } = useAuth()
  const location = useLocation()

  const navItems = [
    { path: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, show: true },
    { path: '/users', label: 'Utilisateurs', icon: Users, show: isAdmin() },
    { path: '/stages', label: 'Stages', icon: Calendar, show: isAdmin() || isEncadrant() },
    { path: '/assignments', label: 'Affectations', icon: UserCheck, show: isAdmin() },
    { path: '/messages', label: 'Messagerie', icon: MessageSquare, show: isEncadrant() || isStagiaire() },
    { path: '/documents', label: 'Documents', icon: FileText, show: true },
    { path: '/pfe', label: 'Projet PFE', icon: BookOpen, show: true },
    { path: '/profile', label: 'Mon Profil', icon: User, show: true },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-primary-600">Gestion des Stages</h1>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navItems.filter(item => item.show).map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      isActive(item.path)
                        ? 'border-primary-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    <item.icon className="h-4 w-4 mr-2" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">
                  {user?.prenom} {user?.nom}
                </span>
                <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                  {user?.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-400 hover:text-red-600"
                title="Déconnexion"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
        <div className="sm:hidden flex overflow-x-auto space-x-4 px-4 py-2 border-t">
          {navItems.filter(item => item.show).map((item) => (
            <Link key={item.path} to={item.path} className={`text-sm whitespace-nowrap ${isActive(item.path) ? 'text-primary-600 font-semibold' : 'text-gray-500'}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
