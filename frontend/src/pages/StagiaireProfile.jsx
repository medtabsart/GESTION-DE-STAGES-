import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { assignmentAPI, pfeAPI, stageAPI, userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Badge, EmptyState, ErrorBox, GithubLink, Loading, PageHeader, toDate } from '../components/ui'

// L'administration et l'encadrant n'ont pas les mêmes routes : on réunit ici la fiche, les stages et le PFE
const charger = async (id, admin) => {
  if (!admin) {
    const { data } = await assignmentAPI.showIntern(id)
    return { user: data, stages: data.stages || [], pfe: data.pfe_project }
  }
  const [user, stages, pfes] = await Promise.all([
    userAPI.get(id),
    stageAPI.getAll({ per_page: 200 }),
    pfeAPI.getAll({ per_page: 200 }),
  ])
  return {
    user: user.data,
    stages: stages.data.data.filter((s) => s.stagiaire_id === user.data.id),
    pfe: pfes.data.data.find((p) => p.stagiaire_id === user.data.id),
  }
}

const date = (d) => (d ? new Date(toDate(d)).toLocaleDateString('fr-FR') : '—')

const StagiaireProfile = () => {
  const { id } = useParams()
  const { isAdmin, isEncadrant } = useAuth()
  const navigate = useNavigate()
  const allowed = isAdmin() || isEncadrant()
  const { data, isLoading, error } = useQuery({
    queryKey: ['stagiaire', id],
    queryFn: () => charger(id, isAdmin()),
    enabled: allowed,
  })

  if (!allowed) return <div>Accès non autorisé</div>
  if (isLoading) return <Loading />

  const { user, stages, pfe } = data || {}
  const infos = user && [
    ['Email', user.email],
    ['Téléphone', user.telephone],
    ['Filière', user.filiere],
    ['Établissement', user.etablissement],
  ]

  return (
    <div>
      <PageHeader title={user?.nom_complet || 'Profil du stagiaire'} subtitle="Profil du stagiaire">
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />Retour
        </button>
      </PageHeader>
      <ErrorBox error={error} />

      {user && (
        <div className="grid gap-5 lg:grid-cols-2 items-start">
          <section className="card">
            <h2 className="font-semibold mb-3">Coordonnées</h2>
            <dl className="space-y-2 text-sm">
              {infos.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-medium text-right break-all">{value || '—'}</dd>
                </div>
              ))}
            </dl>
            <GithubLink url={user.github_url} />
          </section>

          <section className="card">
            <h2 className="font-semibold mb-3">Projet PFE</h2>
            {pfe ? (
              <>
                <p className="font-medium">{pfe.titre}</p>
                {pfe.description && <p className="text-sm text-slate-600 mt-1">{pfe.description}</p>}
              </>
            ) : <p className="text-sm text-slate-500">Pas encore créé.</p>}
          </section>

          <section className="card lg:col-span-2">
            <h2 className="font-semibold mb-3">Stages</h2>
            {stages.length === 0 ? <EmptyState title="Aucun stage" /> : (
              <ul className="divide-y divide-slate-200">
                {stages.map((s) => (
                  <li key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="block font-medium">{s.intitule}</span>
                      <span className="block text-sm text-slate-500">{s.organisme} · {date(s.date_debut)} - {date(s.date_fin)}</span>
                    </span>
                    <Badge value={s.statut} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default StagiaireProfile
