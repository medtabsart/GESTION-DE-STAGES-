import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pfeAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { FormModal, ErrorBox, useSave, useUsers, toDate, toFormData } from '../components/ui'

const badge = {
  terminee: 'bg-green-100 text-green-800',
  valide: 'bg-green-100 text-green-800',
  en_cours: 'bg-blue-100 text-blue-800',
  en_revision: 'bg-yellow-100 text-yellow-800',
}
const Badge = ({ value }) => (
  <span className={`px-2 py-1 rounded text-xs font-semibold ${badge[value] || 'bg-gray-100 text-gray-800'}`}>
    {value?.replaceAll('_', ' ')}
  </span>
)

const infos = [
  ['contexte', 'Contexte'],
  ['problematique', 'Problématique'],
  ['objectifs', 'Objectifs'],
  ['technologies', 'Technologies'],
  ['organisme', 'Organisme'],
  ['lien_repo', 'Lien du dépôt'],
]

const PfeProject = () => {
  const { isStagiaire, isEncadrant, isAdmin, user } = useAuth()
  const [selectedId, setSelectedId] = useState(null)
  const [modal, setModal] = useState(null) // { type, item }
  const stagiaires = useUsers('stagiaire', isAdmin())

  const { data: projects, isLoading } = useQuery({
    queryKey: ['pfe-projects'],
    queryFn: async () => (await pfeAPI.getAll({ per_page: 200 })).data.data,
  })
  const currentId = selectedId ?? projects?.[0]?.id

  const { data: project } = useQuery({
    queryKey: ['pfe-project', currentId],
    queryFn: async () => (await pfeAPI.get(currentId)).data,
    enabled: !!currentId,
  })

  const keys = ['pfe-projects', 'pfe-project']
  const close = () => setModal(null)
  const save = useSave(
    ({ item, values }) => (item?.id ? pfeAPI.update(item.id, values) : pfeAPI.create(values)),
    keys,
    ({ data }) => { setSelectedId(data.id); close() },
  )
  const savePhase = useSave(({ id, values }) => pfeAPI.updatePhase(id, values), keys, close)
  const setStatus = useSave(({ id, statut }) => pfeAPI.updatePhaseStatus(id, statut), keys)
  const deposit = useSave(
    ({ item, values }) => {
      const form = toFormData({ ...values, projet_id: currentId })
      if (!item?.id) return pfeAPI.createDeliverable(form)
      // PHP only reads multipart bodies on POST
      form.append('_method', 'PUT')
      return pfeAPI.replaceDeliverable(item.id, form)
    },
    keys,
    close,
  )
  const remove = useSave(pfeAPI.deleteDeliverable, keys)
  const review = useSave(({ id, values }) => pfeAPI.reviewDeliverable(id, values), keys, close)

  const open = (type, item) => {
    ;[save, savePhase, deposit, review].forEach((m) => m.reset())
    setModal({ type, item })
  }

  if (isLoading) return <div>Chargement...</div>

  const canCreate = isAdmin() || (isStagiaire() && projects?.length === 0)
  const owns = isStagiaire() && project?.stagiaire_id === user.id

  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Projet PFE</h1>
        <div className="flex gap-2">
          {!isStagiaire() && projects?.length > 0 && (
            <select className="input w-72" value={currentId} onChange={(e) => setSelectedId(Number(e.target.value))}>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.stagiaire?.nom_complet} — {p.titre}</option>)}
            </select>
          )}
          {canCreate && <button className="btn btn-primary" onClick={() => open('project')}>Nouveau projet</button>}
          {project && (owns || isAdmin()) && <button className="btn btn-secondary" onClick={() => open('project', project)}>Modifier</button>}
        </div>
      </div>

      <ErrorBox error={setStatus.error || remove.error} />

      {modal?.type === 'project' && (
        <FormModal
          title={modal.item ? 'Modifier le projet' : 'Nouveau projet PFE'}
          initial={modal.item ? { ...modal.item, date_debut: toDate(modal.item.date_debut), date_fin_prevue: toDate(modal.item.date_fin_prevue) } : {}}
          mutation={save}
          onSubmit={(values) => save.mutate({ item: modal.item, values })}
          onClose={close}
          fields={[
            { name: 'titre', label: 'Titre', required: true },
            ...(isAdmin() && !modal.item ? [{ name: 'stagiaire_id', label: 'Stagiaire', type: 'select', required: true, options: stagiaires }] : []),
            ...infos.map(([name, label]) => ({ name, label, type: name === 'lien_repo' ? 'url' : name === 'organisme' ? 'text' : 'textarea' })),
            { name: 'date_debut', label: 'Date de début', type: 'date' },
            { name: 'date_fin_prevue', label: 'Fin prévue', type: 'date' },
          ]}
        />
      )}
      {modal?.type === 'phase' && (
        <FormModal
          title={modal.item.intitule}
          initial={{ date_debut: toDate(modal.item.date_debut), date_limite: toDate(modal.item.date_limite) }}
          mutation={savePhase}
          onSubmit={(values) => savePhase.mutate({ id: modal.item.id, values })}
          onClose={close}
          fields={[
            { name: 'date_debut', label: 'Date de début', type: 'date' },
            { name: 'date_limite', label: 'Date limite', type: 'date' },
          ]}
        />
      )}
      {modal?.type === 'deliverable' && (
        <FormModal
          title={modal.item ? `Nouvelle version : ${modal.item.titre}` : 'Déposer un livrable (fichier ou lien)'}
          initial={modal.item || {}}
          mutation={deposit}
          onSubmit={(values) => deposit.mutate({ item: modal.item, values })}
          onClose={close}
          fields={[
            { name: 'titre', label: 'Titre', required: true },
            { name: 'categorie', label: 'Catégorie', required: true },
            ...(modal.item ? [] : [{ name: 'phase_id', label: 'Étape', type: 'select', options: project.phases.map((p) => ({ value: p.id, label: p.intitule })) }]),
            { name: 'fichier', label: 'Fichier (10 Mo max)', type: 'file' },
            { name: 'url', label: 'Lien', type: 'url' },
          ]}
        />
      )}
      {modal?.type === 'review' && (
        <FormModal
          title={`Évaluer : ${modal.item.titre}`}
          mutation={review}
          onSubmit={(values) => review.mutate({ id: modal.item.id, values })}
          onClose={close}
          fields={[
            { name: 'decision', label: 'Décision', type: 'select', required: true, options: [
              { value: 'valide', label: 'Valider' },
              { value: 'demande_correction', label: 'Demander une correction' },
            ] },
            { name: 'commentaire', label: 'Commentaire', type: 'textarea' },
          ]}
        />
      )}

      {!project ? (
        <div className="card"><p className="text-gray-600">Aucun projet PFE pour le moment.</p></div>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">{project.titre}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {infos.map(([name, label]) => (
                <div key={name}>
                  <p className="text-sm text-gray-500">{label}</p>
                  {name === 'lien_repo' && project[name] ? (
                    <a href={project[name]} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline break-all">{project[name]}</a>
                  ) : (
                    <p className="text-gray-900 whitespace-pre-wrap">{project[name] || '-'}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <Badge value={project.statut_global} />
              <p className="text-2xl font-bold text-primary-600">{project.avancement}%</p>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Étapes du projet</h3>
            <div className="space-y-3">
              {project.phases?.map((phase) => (
                <div key={phase.id} className="flex flex-wrap gap-2 items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{phase.intitule}</p>
                    <p className="text-sm text-gray-500">{phase.description}</p>
                    {phase.date_limite && <p className="text-xs text-gray-400">Date limite : {new Date(phase.date_limite).toLocaleDateString('fr-FR')}</p>}
                  </div>
                  <div className="flex items-center space-x-2">
                    {phase.est_en_retard && <span className="text-xs text-red-600 font-medium">En retard</span>}
                    {owns ? (
                      <>
                        <button className="text-sm text-primary-600" onClick={() => open('phase', phase)}>Dates</button>
                        <select className="input text-sm w-44" value={phase.statut} onChange={(e) => setStatus.mutate({ id: phase.id, statut: e.target.value })}>
                          <option value="non_commencee">Non commencée</option>
                          <option value="en_cours">En cours</option>
                          <option value="terminee">Terminée</option>
                        </select>
                      </>
                    ) : (
                      <Badge value={phase.statut} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Livrables</h3>
              {owns && <button className="btn btn-primary" onClick={() => open('deliverable')}>Déposer</button>}
            </div>
            <div className="space-y-3">
              {project.livrables?.length === 0 && <p className="text-gray-500">Aucun livrable déposé</p>}
              {project.livrables?.map((l) => (
                <div key={l.id} className="flex flex-wrap gap-2 items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{l.titre}</p>
                    <p className="text-sm text-gray-500">{l.categorie} · version {l.version}</p>
                    {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline break-all">{l.url}</a>}
                    {l.reviews?.[0]?.commentaire && <p className="text-sm text-gray-600 italic">{l.reviews[0].commentaire}</p>}
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Badge value={l.statut} />
                    {l.fichier && <button className="text-primary-600" onClick={() => downloadDeliverable(l)}>Télécharger</button>}
                    {isEncadrant() && <button className="text-primary-600" onClick={() => open('review', l)}>Évaluer</button>}
                    {owns && (
                      <>
                        <button className="text-primary-600" onClick={() => open('deliverable', l)}>Nouvelle version</button>
                        <button className="text-red-600" onClick={() => window.confirm('Supprimer ce livrable ?') && remove.mutate(l.id)}>Supprimer</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const downloadDeliverable = async (deliverable) => {
  const response = await pfeAPI.downloadDeliverable(deliverable.id)
  const url = window.URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = deliverable.titre + (deliverable.fichier.match(/\.\w+$/)?.[0] || '')
  link.click()
  window.URL.revokeObjectURL(url)
}

export default PfeProject
