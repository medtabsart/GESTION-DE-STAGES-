import { useQuery } from '@tanstack/react-query'
import { assignmentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import ImportUsers from '../components/ImportUsers'
import { PageHeader, EmptyState, Loading, ErrorBox, GithubLink, StagiaireLink } from '../components/ui'

const MyInterns = () => {
  const { isEncadrant } = useAuth()
  const { data, isLoading, error } = useQuery({
    queryKey: ['my-interns'],
    queryFn: async () => (await assignmentAPI.myInterns()).data,
    enabled: isEncadrant(),
  })

  if (!isEncadrant()) return <div>Accès non autorisé</div>
  if (isLoading) return <Loading />

  return (
    <div>
      <PageHeader title="Mes stagiaires">
        <ImportUsers />
      </PageHeader>
      <ErrorBox error={error} />
      {data?.length === 0 ? (
        <div className="card"><EmptyState title="Aucun stagiaire">Importez un fichier Excel ou demandez une affectation à l'administration.</EmptyState></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((i) => (
            <div key={i.id} className="card relative hover:border-primary-500">
              <h2 className="mb-2"><StagiaireLink id={i.id} name={i.nom_complet} className="after:absolute after:inset-0" /></h2>
              <p className="text-sm text-slate-600 break-all">{i.email}</p>
              <p className="text-sm text-slate-600">{[i.filiere, i.etablissement].filter(Boolean).join(' · ')}</p>
              <p className="text-sm mt-2">PFE : {i.pfe_project?.titre || 'pas encore créé'}</p>
              <span className="relative z-10"><GithubLink url={i.github_url} /></span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyInterns
