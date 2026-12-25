import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Plus, Megaphone } from 'lucide-react'
import { conversationAPI, assignmentAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { FormModal, ErrorBox, useSave } from '../components/ui'

const Messages = () => {
  const { user, isEncadrant, isStagiaire } = useAuth()
  const allowed = isEncadrant() || isStagiaire()
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState(null)
  const [text, setText] = useState('')
  const [modal, setModal] = useState(null) // 'conversation' | 'announcement'

  // New messages are picked up by polling
  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => (await conversationAPI.getAll()).data,
    enabled: allowed,
    refetchInterval: 5000,
  })

  const { data: messages } = useQuery({
    queryKey: ['messages', selected],
    queryFn: async () => {
      // the API returns the oldest page first, so follow it to the last one
      let { data } = await conversationAPI.getMessages(selected)
      if (data.last_page > 1) data = (await conversationAPI.getMessages(selected, { page: data.last_page })).data
      return data.data
    },
    enabled: allowed && !!selected,
    refetchInterval: 3000,
  })

  const { data: interns } = useQuery({
    queryKey: ['my-interns'],
    queryFn: async () => (await assignmentAPI.myInterns()).data,
    enabled: isEncadrant(),
  })

  useEffect(() => {
    const unread = (messages || []).filter(
      (m) => m.expediteur_id !== user.id && !m.reads?.some((r) => r.user_id === user.id),
    )
    if (unread.length) {
      Promise.all(unread.map((m) => conversationAPI.markAsRead(m.id))).then(() => {
        queryClient.invalidateQueries({ queryKey: ['messages', selected] })
        queryClient.invalidateQueries({ queryKey: ['conversations'] })
      })
    }
  }, [messages])

  const send = useSave((contenu) => conversationAPI.sendMessage(selected, { contenu }), ['messages', 'conversations'], () => setText(''))
  const create = useSave((values) => conversationAPI.create(values.stagiaire_id), ['conversations'], ({ data }) => {
    setSelected(data.id)
    setModal(null)
  })
  const announce = useSave(conversationAPI.createAnnouncement, ['conversations'], ({ data }) => {
    setSelected(data.id)
    setModal(null)
  })

  if (!allowed) return <div>Accès non autorisé</div>
  if (isLoading) return <div>Chargement...</div>

  const current = conversations?.find((c) => c.id === selected)
  const canReply = current && (current.type === 'privee' || current.cree_par === user.id)
  const title = (c) =>
    `${c.type === 'annonce' ? 'Annonce : ' : ''}${c.participants?.filter((p) => p.id !== user.id).map((p) => p.nom_complet).join(', ')}`

  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messagerie</h1>
        {isEncadrant() && (
          <div className="flex gap-2">
            <button className="btn btn-secondary flex items-center" onClick={() => { announce.reset(); setModal('announcement') }}>
              <Megaphone className="h-4 w-4 mr-2" />
              Annonce
            </button>
            <button className="btn btn-primary flex items-center" onClick={() => { create.reset(); setModal('conversation') }}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle conversation
            </button>
          </div>
        )}
      </div>

      {modal === 'conversation' && (
        <FormModal
          title="Nouvelle conversation"
          mutation={create}
          onSubmit={(values) => create.mutate(values)}
          onClose={() => setModal(null)}
          fields={[{ name: 'stagiaire_id', label: 'Stagiaire', type: 'select', required: true, options: (interns || []).map((i) => ({ value: i.id, label: i.nom_complet })) }]}
        />
      )}
      {modal === 'announcement' && (
        <FormModal
          title="Annonce à tous mes stagiaires"
          mutation={announce}
          onSubmit={(values) => announce.mutate(values)}
          onClose={() => setModal(null)}
          fields={[{ name: 'contenu', label: 'Message', type: 'textarea', required: true }]}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Conversations</h2>
          <div className="space-y-2">
            {conversations?.map((conv) => (
              <button
                key={conv.id}
                onClick={() => { setSelected(conv.id); send.reset() }}
                className={`w-full text-left p-3 rounded-lg flex justify-between items-start ${selected === conv.id ? 'bg-primary-50' : 'hover:bg-gray-50'}`}
              >
                <span>
                  <span className="block font-medium text-gray-900">{title(conv)}</span>
                  <span className="block text-sm text-gray-500 truncate max-w-[14rem]">{conv.last_message?.contenu}</span>
                </span>
                {conv.non_lus_count > 0 && <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">{conv.non_lus_count}</span>}
              </button>
            ))}
            {conversations?.length === 0 && <p className="text-gray-500 text-sm">Aucune conversation</p>}
          </div>
        </div>

        <div className="lg:col-span-2 card h-[28rem] flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-2 flex flex-col-reverse">
            <div className="space-y-2">
              {!selected && <p className="text-gray-500 text-center">Sélectionnez une conversation</p>}
              {selected && messages?.map((m) => (
                <div key={m.id} className={`flex ${m.expediteur_id === user.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`rounded-lg px-3 py-2 max-w-[80%] ${m.expediteur_id === user.id ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>
                    <p className="whitespace-pre-wrap break-words">{m.contenu}</p>
                    <p className="text-xs opacity-70">{new Date(m.envoye_le).toLocaleString('fr-FR')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <ErrorBox error={send.error} />
          <form
            className="border-t pt-4 flex space-x-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (text.trim()) send.mutate(text.trim())
            }}
          >
            <input type="text" placeholder="Écrivez votre message..." className="input flex-1" value={text} disabled={!canReply} onChange={(e) => setText(e.target.value)} />
            <button className="btn btn-primary" disabled={!canReply || send.isPending} aria-label="Envoyer">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Messages
