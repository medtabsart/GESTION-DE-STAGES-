import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { stageAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { FormModal, ErrorBox, useSave, useUsers, toDate, PageHeader, Badge, EmptyState, Loading, ConfirmDialog, GithubLink } from '../components/ui'

const Stages = () => {
  const { isAdmin, isEncadrant } = useAuth()
  const [statutFilter, setStatutFilter] = useState('')
  const queryClient = useQueryClient()
  const [removing, setRemoving] = useState(null)
  const [editing, setEditing] = useState(null)
  const stagiaires = useUsers('stagiaire', isAdmin())
  const encadrants = useUsers('encadrant', isAdmin())
  const save = useSave(
    (values) => (editing.id ? stageAPI.update(editing.id, values) : stageAPI.create(values)),
    ['stages', 'dashboard'],
    () => setEditing(null),
  )
  const open = (stage) => {
    save.reset()
    setEditing(stage)
  }

  const { data: stages, isLoading } = useQuery({
    queryKey: ['stages', { statut: statutFilter }],
    queryFn: () => stageAPI.getAll({ statut: statutFilter, per_page: 200 }),
    enabled: isAdmin() || isEncadrant(),
  })

  const deleteMutation = useMutation({
    mutationFn: stageAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stages'] })
    },
  })

  if (!isAdmin() && !isEncadrant()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading && !statutFilter) return <Loading />

  return (
    <div>
      <PageHeader title="Stages">
        <select aria-label="Filtrer par statut" className="input sm:!w-48" value={statutFilter} onChange={(e) => setStatutFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="a_venir">À venir</option>
          <option value="en_cours">En cours</option>
          <option value="termine">Terminé</option>
          <option value="annule">Annulé</option>
        </select>
        {isAdmin() && (
          <button className="btn btn-primary" onClick={() => open({})}>
            <Plus className="h-4 w-4" />
            Nouveau stage
          </button>
        )}
      </PageHeader>

      <ErrorBox error={deleteMutation.error} />

      {editing && (
        <FormModal
          title={editing.id ? 'Modifier le stage' : 'Nouveau stage'}
          initial={{ ...editing, date_debut: toDate(editing.date_debut), date_fin: toDate(editing.date_fin) }}
          mutation={save}
          onSubmit={(values) => save.mutate(values)}
          onClose={() => setEditing(null)}
          fields={[
            { name: 'intitule', label: 'Intitulé', required: true },
            { name: 'organisme', label: 'Organisme', required: true },
            { name: 'description', label: 'Description', type: 'textarea' },
            { name: 'date_debut', label: 'Date de début', type: 'date', required: true },
            { name: 'date_fin', label: 'Date de fin', type: 'date', required: true },
            { name: 'statut', label: 'Statut', type: 'select', required: true, options: [
              { value: 'a_venir', label: 'À venir' },
              { value: 'en_cours', label: 'En cours' },
              { value: 'termine', label: 'Terminé' },
              { value: 'annule', label: 'Annulé' },
            ] },
            { name: 'stagiaire_id', label: 'Stagiaire', type: 'select', required: true, options: stagiaires },
            { name: 'encadrant_id', label: 'Encadrant', type: 'select', required: true, options: encadrants },
          ]}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Supprimer le stage"
          message={`Supprimer « ${removing.intitule} » ? Cette action est définitive.`}
          onConfirm={() => deleteMutation.mutate(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}

      {stages?.data?.data?.length === 0 && (
        <div className="card"><EmptyState title="Aucun stage">{statutFilter ? 'Aucun stage avec ce statut.' : 'Les stages créés apparaîtront ici.'}</EmptyState></div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stages?.data?.data?.map((stage) => (
          <div key={stage.id} className="card">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              {stage.intitule}
            </h3>
            <p className="text-sm text-slate-600 mb-4">{stage.organisme}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Stagiaire:</span>
                <span className="font-medium">
                  {stage.stagiaire?.prenom} {stage.stagiaire?.nom}
                </span>
              </div>
              {stage.stagiaire?.github_url && <div className="flex justify-end"><GithubLink url={stage.stagiaire.github_url} /></div>}
              <div className="flex justify-between">
                <span className="text-slate-500">Encadrant:</span>
                <span className="font-medium">
                  {stage.encadrant?.prenom} {stage.encadrant?.nom}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dates:</span>
                <span className="font-medium">
                  {new Date(stage.date_debut).toLocaleDateString('fr-FR')} -{' '}
                  {new Date(stage.date_fin).toLocaleDateString('fr-FR')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Statut :</span>
                <Badge value={stage.statut} />
              </div>
              {stage.pourcentage_temps_ecoule !== undefined && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Progression:</span>
                  <span className="font-medium">{stage.pourcentage_temps_ecoule}%</span>
                </div>
              )}
            </div>
            {isAdmin() && (
              <div className="mt-4 pt-3 border-t flex justify-end gap-1">
                <button className="btn-link" onClick={() => open(stage)}><Edit className="h-4 w-4" />Modifier</button>
                <button className="btn-link btn-link-danger" onClick={() => setRemoving(stage)}><Trash2 className="h-4 w-4" />Supprimer</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Stages
