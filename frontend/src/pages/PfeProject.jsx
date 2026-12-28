import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pfeAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { FormModal, ErrorBox, useSave, useUsers, toDate, toFormData, PageHeader, Badge, EmptyState, Loading, ConfirmDialog, GithubLink, StagiaireLink } from '../components/ui'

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
  const [removing, setRemoving] = useState(null)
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

  if (isLoading) return <Loading />

  const canCreate = isAdmin() || (isStagiaire() && projects?.length === 0)
  const owns = isStagiaire() && project?.stagiaire_id === user.id

  return (
    <div>
      <PageHeader title="Projet PFE">
        {!isStagiaire() && projects?.length > 0 && (
          <select aria-label="Choisir un projet" className="input sm:!w-72" value={currentId} onChange={(e) => setSelectedId(Number(e.target.value))}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.stagiaire?.nom_complet} — {p.titre}</option>)}
          </select>
        )}
        {canCreate && <button className="btn btn-primary" onClick={() => open('project')}>Nouveau projet</button>}
        {project && (owns || isAdmin()) && <button className="btn btn-secondary" onClick={() => open('project', project)}>Modifier</button>}
      </PageHeader>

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

      {removing && (
        <ConfirmDialog
          title="Supprimer le livrable"
          message={`Supprimer « ${removing.titre} » ? Cette action est définitive.`}
          onConfirm={() => remove.mutate(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}

      {!project ? (
        <div className="card">
          <EmptyState title="Aucun projet PFE pour le moment">
            {isStagiaire() ? 'Cliquez sur « Nouveau projet » pour décrire votre sujet.' : 'Les projets des stagiaires apparaîtront ici.'}
          </EmptyState>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold">{project.titre}</h2>
            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-slate-600">
              <StagiaireLink id={project.stagiaire_id} name={project.stagiaire?.nom_complet} />
              <GithubLink url={project.stagiaire?.github_url} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {infos.map(([name, label]) => (
                <div key={name}>
                  <p className="text-sm text-slate-500">{label}</p>
                  {name === 'lien_repo' && project[name] ? (
                    <a href={project[name]} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline break-all">{project[name]}</a>
                  ) : (
                    <p className="text-slate-900 whitespace-pre-wrap">{project[name] || '-'}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <Badge value={project.statut_global} />
              <div className="flex items-center gap-3 flex-1 max-w-xs ml-4">
                <div className="h-2.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: `${project.avancement}%` }} />
                </div>
                <p className="text-xl font-bold text-primary-700">{project.avancement}%</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Étapes du projet</h3>
            <div className="space-y-3">
              {project.phases?.map((phase, index) => (
                <div key={phase.id} className="flex flex-wrap gap-3 items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span aria-hidden="true" className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${phase.statut === 'terminee' ? 'bg-primary-600 text-white' : phase.statut === 'en_cours' ? 'border-2 border-primary-500 text-primary-700 bg-surface' : 'bg-slate-200 text-slate-600'}`}>
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-[12rem]">
                    <p className="font-medium text-slate-900">{phase.intitule}</p>
                    <p className="text-sm text-slate-500">{phase.description}</p>
                    {phase.date_limite && <p className="text-xs text-slate-400">Date limite : {new Date(phase.date_limite).toLocaleDateString('fr-FR')}</p>}
                  </div>
                  <div className="flex items-center space-x-2">
                    {phase.est_en_retard && <span className="text-xs text-red-700 dark:text-red-400 font-medium">En retard</span>}
                    {owns ? (
                      <>
                        <button className="btn-link" onClick={() => open('phase', phase)}>Dates</button>
                        <select aria-label={`Statut de ${phase.intitule}`} className="input !w-44" value={phase.statut} onChange={(e) => setStatus.mutate({ id: phase.id, statut: e.target.value })}>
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
              {project.livrables?.length === 0 && <EmptyState title="Aucun livrable déposé">{owns ? 'Déposez un fichier ou un lien avec le bouton « Déposer ».' : null}</EmptyState>}
              {project.livrables?.map((l) => (
                <div key={l.id} className="flex flex-wrap gap-2 items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">{l.titre}</p>
                    <p className="text-sm text-slate-500">{l.categorie} · version {l.version}</p>
                    {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-400 hover:underline break-all">{l.url}</a>}
                    {l.reviews?.[0]?.commentaire && <p className="text-sm text-slate-600 italic">{l.reviews[0].commentaire}</p>}
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Badge value={l.statut} />
                    {l.fichier && <button className="btn-link" onClick={() => downloadDeliverable(l)}>Télécharger</button>}
                    {isEncadrant() && <button className="btn-link" onClick={() => open('review', l)}>Évaluer</button>}
                    {owns && (
                      <>
                        <button className="btn-link" onClick={() => open('deliverable', l)}>Nouvelle version</button>
                        <button className="btn-link btn-link-danger" onClick={() => setRemoving(l)}>Supprimer</button>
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
