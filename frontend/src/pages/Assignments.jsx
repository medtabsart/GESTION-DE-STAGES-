import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { assignmentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { FormModal, ErrorBox, useSave, useUsers, toDate } from '../components/ui'

const Assignments = () => {
  const { isAdmin } = useAuth()
  const [adding, setAdding] = useState(false)
  const stagiaires = useUsers('stagiaire', isAdmin())
  const encadrants = useUsers('encadrant', isAdmin())

  const { data, isLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => assignmentAPI.getAll({ per_page: 200 }),
    enabled: isAdmin(),
  })

  const create = useSave(assignmentAPI.create, ['assignments', 'dashboard'], () => setAdding(false))
  const remove = useSave(assignmentAPI.delete, ['assignments', 'dashboard'])

  if (!isAdmin()) return <div>Accès non autorisé</div>
  if (isLoading) return <div>Chargement...</div>

  const rows = data?.data?.data || []
  const date = (d) => (d ? new Date(toDate(d)).toLocaleDateString('fr-FR') : '—')

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestion des affectations</h1>
        <button className="btn btn-primary flex items-center" onClick={() => { create.reset(); setAdding(true) }}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle affectation
        </button>
      </div>

      <ErrorBox error={remove.error} />

      {adding && (
        <FormModal
          title="Nouvelle affectation"
          mutation={create}
          onSubmit={(values) => create.mutate(values)}
          onClose={() => setAdding(false)}
          fields={[
            { name: 'stagiaire_id', label: 'Stagiaire', type: 'select', required: true, options: stagiaires },
            { name: 'encadrant_id', label: 'Encadrant', type: 'select', required: true, options: encadrants },
            { name: 'date_debut', label: 'Date de début', type: 'date', required: true },
            { name: 'date_fin', label: 'Date de fin', type: 'date' },
          ]}
        />
      )}

      <div className="card overflow-x-auto">
        {rows.length === 0 ? (
          <p className="text-gray-500">Aucune affectation pour le moment.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-gray-500">
                {['Stagiaire', 'Encadrant', 'Début', 'Fin', 'État', ''].map((h) => <th key={h} className="px-4 py-2">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">{a.stagiaire?.nom_complet}</td>
                  <td className="px-4 py-3">{a.encadrant?.nom_complet}</td>
                  <td className="px-4 py-3">{date(a.date_debut)}</td>
                  <td className="px-4 py-3">{date(a.date_fin)}</td>
                  <td className="px-4 py-3">{a.actif ? 'Active' : 'Terminée'}</td>
                  <td className="px-4 py-3 text-right">
                    {a.actif && (
                      <button className="text-red-600" onClick={() => window.confirm('Retirer cette affectation ?') && remove.mutate(a.id)}>
                        Retirer
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Assignments
