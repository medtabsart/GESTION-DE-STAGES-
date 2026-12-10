import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { documentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Upload, Download, Trash2 } from 'lucide-react'

const Documents = () => {
  const { isStagiaire } = useAuth()
  const [typeFilter, setTypeFilter] = useState('')
  const queryClient = useQueryClient()

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', { type: typeFilter }],
    queryFn: () => documentAPI.getAll({ type: typeFilter }),
  })

  const deleteMutation = useMutation({
    mutationFn: documentAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['documents'])
    },
  })

  const handleDownload = async (id, nomOriginal) => {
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
      console.error('Download error:', error)
    }
  }

  if (isLoading) return <div>Chargement...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
        {isStagiaire() && (
          <button className="btn btn-primary flex items-center">
            <Upload className="h-4 w-4 mr-2" />
            Déposer un document
          </button>
        )}
      </div>

      <div className="card mb-6">
        <select
          className="input w-48"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">Tous les types</option>
          <option value="rapport_intermediaire">Rapport intermédiaire</option>
          <option value="rapport_final">Rapport final</option>
          <option value="autre">Autre</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Titre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stagiaire
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Taille
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {documents?.data?.map((doc) => (
              <tr key={doc.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{doc.titre}</div>
                  <div className="text-sm text-gray-500">{doc.nom_original}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {doc.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {doc.stagiaire?.prenom} {doc.stagiaire?.nom}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {doc.taille_formatee}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleDownload(doc.id, doc.nom_original)}
                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  {(isStagiaire() || doc.stagiaire_id === doc.stagiaire?.id) && (
                    <button
                      onClick={() => deleteMutation.mutate(doc.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {documents?.data?.length === 0 && (
          <div className="text-center py-8 text-gray-500">Aucun document</div>
        )}
      </div>
    </div>
  )
}

export default Documents
