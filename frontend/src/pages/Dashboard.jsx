import { useQuery } from '@tanstack/react-query'
import { dashboardAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Users, Calendar, FileText, AlertTriangle } from 'lucide-react'

const Dashboard = () => {
  const { isAdmin, isEncadrant, isStagiaire } = useAuth()

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await dashboardAPI.get()).data,
  })

  if (isLoading) {
    return <div>Chargement...</div>
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tableau de bord</h1>

      {isAdmin() && dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Stagiaires"
            value={dashboardData.total_stagiaires}
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Encadrants"
            value={dashboardData.total_encadrants}
            icon={Users}
            color="green"
          />
          <StatCard
            title="Stages en cours"
            value={dashboardData.stages_par_statut.en_cours}
            icon={Calendar}
            color="purple"
          />
          <StatCard
            title="Stages terminés"
            value={dashboardData.stages_par_statut.termine}
            icon={Calendar}
            color="gray"
          />
          <StatCard
            title="Sans encadrant"
            value={dashboardData.stagiaires_sans_encadrant}
            icon={AlertTriangle}
            color="red"
          />
          <StatCard
            title="Se terminant sous 30j"
            value={dashboardData.stages_se_terminant_sous_30_jours}
            icon={AlertTriangle}
            color="orange"
          />
        </div>
      )}

      {isEncadrant() && dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Mes stagiaires"
            value={dashboardData.nombre_stagiaires}
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Messages non lus"
            value={dashboardData.messages_non_lus}
            icon={FileText}
            color="green"
          />
          <StatCard
            title="Documents récents"
            value={dashboardData.derniers_documents?.length || 0}
            icon={FileText}
            color="purple"
          />
        </div>
      )}

      {isStagiaire() && dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Documents déposés"
            value={dashboardData.documents_deposes}
            icon={FileText}
            color="blue"
          />
          <StatCard
            title="Messages non lus"
            value={dashboardData.messages_non_lus}
            icon={FileText}
            color="green"
          />
        </div>
      )}
    </div>
  )
}

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500',
    gray: 'bg-gray-500',
  }

  return (
    <div className="card">
      <div className="flex items-center">
        <div className={`${colorClasses[color]} p-3 rounded-lg`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
