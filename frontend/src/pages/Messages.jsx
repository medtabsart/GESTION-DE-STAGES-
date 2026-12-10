import { useQuery } from '@tanstack/react-query'
import { conversationAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Send, Plus } from 'lucide-react'

const Messages = () => {
  const { isEncadrant, isStagiaire } = useAuth()

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: conversationAPI.getAll,
    enabled: isEncadrant() || isStagiaire(),
  })

  if (!isEncadrant() && !isStagiaire()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading) return <div>Chargement...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messagerie</h1>
        {isEncadrant() && (
          <button className="btn btn-primary flex items-center">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle conversation
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Conversations</h2>
            <div className="space-y-2">
              {conversations?.map((conv) => (
                <div
                  key={conv.id}
                  className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">
                        {conv.type === 'annonce' ? 'Annonce' : 'Conversation privée'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {conv.participants?.map((p) => p.nom_complet).join(', ')}
                      </p>
                    </div>
                    {conv.non_lus_count > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                        {conv.non_lus_count}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {conversations?.length === 0 && (
                <p className="text-gray-500 text-sm">Aucune conversation</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card h-96 flex flex-col">
            <div className="flex-1 overflow-y-auto p-4">
              <p className="text-gray-500 text-center">Sélectionnez une conversation</p>
            </div>
            <div className="border-t p-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Écrivez votre message..."
                  className="input flex-1"
                  disabled
                />
                <button className="btn btn-primary" disabled>
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Messages
