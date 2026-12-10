import { useQuery } from '@tanstack/react-query'
import { pfeAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const PfeProject = () => {
  const { isStagiaire, isEncadrant, user } = useAuth()

  const { data: pfeProjects, isLoading } = useQuery({
    queryKey: ['pfe-projects'],
    queryFn: () => pfeAPI.getAll(),
    enabled: isStagiaire() || isEncadrant(),
  })

  const projectsList = pfeProjects?.data || pfeProjects
  const pfeProject = projectsList?.find(p => p.stagiaire_id === user?.id)

  if (!isStagiaire() && !isEncadrant()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading) return <div>Chargement...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Projet PFE</h1>

      {!pfeProject ? (
        <div className="card">
          <p className="text-gray-600">
            {isStagiaire()
              ? 'Aucun projet PFE associé à votre compte.'
              : 'Aucun projet PFE trouvé.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">{pfeProject.titre}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Contexte</p>
                <p className="text-gray-900">{pfeProject.contexte || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Problématique</p>
                <p className="text-gray-900">{pfeProject.problematique || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Objectifs</p>
                <p className="text-gray-900">{pfeProject.objectifs || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Technologies</p>
                <p className="text-gray-900">{pfeProject.technologies || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Organisme</p>
                <p className="text-gray-900">{pfeProject.organisme || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Lien du dépôt</p>
                <p className="text-gray-900">
                  {pfeProject.lien_repo ? (
                    <a href={pfeProject.lien_repo} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                      {pfeProject.lien_repo}
                    </a>
                  ) : '-'}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Statut global</p>
                  <span className="px-2 py-1 rounded text-sm font-semibold bg-blue-100 text-blue-800">
                    {pfeProject.statut_global}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avancement</p>
                  <p className="text-2xl font-bold text-primary-600">{pfeProject.avancement}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Étapes du projet</h3>
            <div className="space-y-3">
              {pfeProject.phases?.map((phase) => (
                <div key={phase.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{phase.intitule}</p>
                    <p className="text-sm text-gray-500">{phase.description}</p>
                    {phase.date_limite && (
                      <p className="text-xs text-gray-400">
                        Date limite: {new Date(phase.date_limite).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        phase.statut === 'terminee'
                          ? 'bg-green-100 text-green-800'
                          : phase.statut === 'en_cours'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {phase.statut.replace('_', ' ')}
                    </span>
                    {phase.est_en_retard && (
                      <span className="text-xs text-red-600 font-medium">En retard</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Livrables</h3>
            <div className="space-y-3">
              {pfeProject.livrables?.length === 0 ? (
                <p className="text-gray-500">Aucun livrable déposé</p>
              ) : (
                pfeProject.livrables.map((livrable) => (
                  <div key={livrable.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{livrable.titre}</p>
                      <p className="text-sm text-gray-500">{livrable.categorie}</p>
                      <p className="text-xs text-gray-400">Version {livrable.version}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        livrable.statut === 'valide'
                          ? 'bg-green-100 text-green-800'
                          : livrable.statut === 'en_revision'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {livrable.statut.replace('_', ' ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PfeProject
