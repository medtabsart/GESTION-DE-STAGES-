import { useQuery } from '@tanstack/react-query'
import { assignmentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const Assignments = () => {
  const { isAdmin } = useAuth()

  const { data: assignments, isLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: assignmentAPI.getAll,
    enabled: isAdmin(),
  })

  if (!isAdmin()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading) return <div>Chargement...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Gestion des affectations</h1>
      <div className="card">
        <p className="text-gray-600">Liste des affectations encadrant-stagiaire</p>
        {assignments?.data?.length === 0 && (
          <p className="mt-4 text-gray-500">Aucune affectation pour le moment.</p>
        )}
      </div>
    </div>
  )
}

export default Assignments
