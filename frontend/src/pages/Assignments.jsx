import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { assignmentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { FormModal, ErrorBox, useSave, useUsers, toDate, PageHeader, Badge, EmptyState, Loading, ConfirmDialog, StagiaireLink } from '../components/ui'

const Assignments = () => {
  const { isAdmin } = useAuth()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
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
  if (isLoading) return <Loading />

  const rows = data?.data?.data || []
  const date = (d) => (d ? new Date(toDate(d)).toLocaleDateString('fr-FR') : '—')

  return (
    <div>
      <PageHeader title="Affectations" subtitle="Quel encadrant suit quel stagiaire">
        <button className="btn btn-primary" onClick={() => { create.reset(); setAdding(true) }}>
          <Plus className="h-4 w-4" />
          Nouvelle affectation
        </button>
      </PageHeader>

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

      {removing && (
        <ConfirmDialog
          title="Retirer l'affectation"
          message={`Retirer ${removing.stagiaire?.nom_complet} de ${removing.encadrant?.nom_complet} ?`}
          action="Retirer"
          onConfirm={() => remove.mutate(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}

      <div className="card !p-0 overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState title="Aucune affectation pour le moment">Cliquez sur « Nouvelle affectation » pour commencer.</EmptyState>
        ) : (
          <table className="table">
            <thead>
              <tr>{['Stagiaire', 'Encadrant', 'Début', 'Fin', 'État', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td data-label="Stagiaire"><StagiaireLink id={a.stagiaire_id} name={a.stagiaire?.nom_complet} /></td>
                  <td data-label="Encadrant">{a.encadrant?.nom_complet}</td>
                  <td data-label="Début">{date(a.date_debut)}</td>
                  <td data-label="Fin">{date(a.date_fin)}</td>
                  <td data-label="État"><Badge tone={a.actif ? 'green' : 'gray'}>{a.actif ? 'Active' : 'Terminée'}</Badge></td>
                  <td data-label="Actions">
                    {a.actif ? <button className="btn-link btn-link-danger" onClick={() => setRemoving(a)}>Retirer</button> : '—'}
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
