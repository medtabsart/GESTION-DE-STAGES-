import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { documentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Upload, Download, Trash2 } from 'lucide-react'
import { FormModal, ErrorBox, useSave, toFormData, PageHeader, Badge, EmptyState, Loading, ConfirmDialog, label, StagiaireLink } from '../components/ui'

const Documents = () => {
  const { isStagiaire, isAdmin } = useAuth()
  const [typeFilter, setTypeFilter] = useState('')
  const queryClient = useQueryClient()
  const [removing, setRemoving] = useState(null)
  const [adding, setAdding] = useState(false)
  const upload = useSave((values) => documentAPI.create(toFormData(values)), ['documents', 'dashboard'], () => setAdding(false))

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', { type: typeFilter }],
    queryFn: () => documentAPI.getAll({ type: typeFilter, per_page: 200 }),
  })

  const deleteMutation = useMutation({
    mutationFn: documentAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })

  const [downloadError, setDownloadError] = useState(null)

  const handleDownload = async (id, nomOriginal) => {
    setDownloadError(null)
    try {
      const response = await documentAPI.download(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', nomOriginal)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      setDownloadError(error)
    }
  }

  if (isLoading && !typeFilter) return <Loading />

  return (
    <div>
      <PageHeader title="Documents">
        <select aria-label="Filtrer par type" className="input sm:!w-60" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">Tous les types</option>
          <option value="rapport_intermediaire">Rapport intermédiaire</option>
          <option value="rapport_final">Rapport final</option>
          <option value="autre">Autre</option>
        </select>
        {isStagiaire() && (
          <button className="btn btn-primary" onClick={() => { upload.reset(); setAdding(true) }}>
            <Upload className="h-4 w-4" />
            Déposer un document
          </button>
        )}
      </PageHeader>

      <ErrorBox error={deleteMutation.error || downloadError} />

      {adding && (
        <FormModal
          title="Déposer un document"
          mutation={upload}
          onSubmit={(values) => upload.mutate(values)}
          onClose={() => setAdding(false)}
          fields={[
            { name: 'titre', label: 'Titre', required: true },
            { name: 'type', label: 'Type', type: 'select', required: true, options: [
              { value: 'rapport_intermediaire', label: 'Rapport intermédiaire' },
              { value: 'rapport_final', label: 'Rapport final' },
              { value: 'autre', label: 'Autre' },
            ] },
            { name: 'fichier', label: 'Fichier (PDF, Word, Excel, PowerPoint, image, 10 Mo max)', type: 'file', required: true },
          ]}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Supprimer le document"
          message={`Supprimer « ${removing.titre} » ? Cette action est définitive.`}
          onConfirm={() => deleteMutation.mutate(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}

      <div className="card !p-0 overflow-hidden">
        {documents?.data?.data?.length === 0 ? (
          <EmptyState title="Aucun document">{isStagiaire() ? 'Déposez votre premier rapport avec le bouton ci-dessus.' : 'Les documents déposés par les stagiaires apparaîtront ici.'}</EmptyState>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Titre</th><th>Type</th><th>Stagiaire</th><th>Taille</th><th>Date</th><th className="!text-right">Actions</th></tr>
            </thead>
            <tbody>
              {documents?.data?.data?.map((doc) => (
                <tr key={doc.id}>
                  <td data-label="Titre">
                    <span>
                      <span className="block font-medium text-ink">{doc.titre}</span>
                      <span className="block text-slate-500 break-all">{doc.nom_original}</span>
                    </span>
                  </td>
                  <td data-label="Type"><Badge tone="teal">{label(doc.type)}</Badge></td>
                  <td data-label="Stagiaire"><StagiaireLink id={doc.stagiaire_id} name={doc.stagiaire?.nom_complet} /></td>
                  <td data-label="Taille">{doc.taille_formatee}</td>
                  <td data-label="Date">{new Date(doc.created_at).toLocaleDateString('fr-FR')}</td>
                  <td data-label="Actions">
                    <div className="flex flex-wrap justify-end gap-1">
                      <button className="btn-link" onClick={() => handleDownload(doc.id, doc.nom_original)}><Download className="h-4 w-4" />Télécharger</button>
                      {(isStagiaire() || isAdmin()) && (
                        <button className="btn-link btn-link-danger" onClick={() => setRemoving(doc)}><Trash2 className="h-4 w-4" />Supprimer</button>
                      )}
                    </div>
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

export default Documents
