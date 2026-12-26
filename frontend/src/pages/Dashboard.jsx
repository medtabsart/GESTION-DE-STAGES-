import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Users, Calendar, FileText, AlertTriangle, MessageSquare, ArrowRight } from 'lucide-react'
import { PageHeader, Loading, ErrorBox, EmptyState, Badge, label } from '../components/ui'

const date = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—')

const Dashboard = () => {
  const { user, isAdmin, isEncadrant, isStagiaire } = useAuth()

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await dashboardAPI.get()).data,
  })

  if (isLoading) return <Loading />

  return (
    <div>
      <PageHeader title={`Bonjour ${user?.prenom}`} subtitle="Voici votre tableau de bord." />
      <ErrorBox error={error} />
      {data && isAdmin() && <AdminView data={data} />}
      {data && isEncadrant() && <SupervisorView data={data} />}
      {data && isStagiaire() && <InternView data={data} />}
    </div>
  )
}

const Grid = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>

const StatCard = ({ title, value, icon: Icon, to, action, alert }) => (
  <div className={`card border-b-4 ${alert && value > 0 ? 'border-b-accent' : 'border-b-primary-500'}`}>
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-600">{title}</p>
      <Icon className={`h-6 w-6 ${alert && value > 0 ? 'text-accent' : 'text-primary-500'}`} aria-hidden="true" />
    </div>
    <p className="text-3xl font-bold text-ink mt-1">{value}</p>
    <Link to={to} className="btn-link -ml-2 mt-1">{action}<ArrowRight className="h-4 w-4" /></Link>
  </div>
)

const AdminView = ({ data }) => {
  const total = Object.values(data.stages_par_statut).reduce((a, b) => a + b, 0)
  return (
    <div className="space-y-5">
      <Grid>
        <StatCard title="Stagiaires actifs" value={data.total_stagiaires} icon={Users} to="/users" action="Voir les utilisateurs" />
        <StatCard title="Encadrants actifs" value={data.total_encadrants} icon={Users} to="/users" action="Voir les utilisateurs" />
        <StatCard title="Stages en cours" value={data.stages_par_statut.en_cours} icon={Calendar} to="/stages" action="Voir les stages" />
        <StatCard title="Stagiaires sans encadrant" value={data.stagiaires_sans_encadrant} icon={AlertTriangle} to="/assignments" action="Affecter un encadrant" alert />
        <StatCard title="Stages finissant sous 30 jours" value={data.stages_se_terminant_sous_30_jours} icon={AlertTriangle} to="/stages" action="Vérifier" alert />
        <StatCard title="Stages terminés" value={data.stages_par_statut.termine} icon={Calendar} to="/stages" action="Voir les stages" />
      </Grid>
      <section className="card">
        <h2 className="font-semibold mb-4">Répartition des stages</h2>
        {total === 0 ? <EmptyState title="Aucun stage enregistré"><Link to="/stages" className="btn-link">Créer un stage</Link></EmptyState> : (
          <ul className="space-y-3">
            {Object.entries(data.stages_par_statut).map(([statut, n]) => (
              <li key={statut} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-sm">
                <span>{label(statut)}</span>
                <Bar value={(n / total) * 100} />
                <span className="text-right font-semibold">{n}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

const Bar = ({ value }) => (
  <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
    <div className="h-full rounded-full bg-primary-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
)

const SupervisorView = ({ data }) => {
  const documents = data.derniers_documents || []
  // l'API peut renvoyer un objet après filtrage
  const watch = Object.values(data.stages_a_surveiller || {})
  return (
    <div className="space-y-5">
      <Grid>
        <StatCard title="Mes stagiaires" value={data.nombre_stagiaires} icon={Users} to="/stages" action="Voir leurs stages" />
        <StatCard title="Messages non lus" value={data.messages_non_lus} icon={MessageSquare} to="/messages" action="Ouvrir la messagerie" alert />
        <StatCard title="Stages à surveiller" value={watch.length} icon={AlertTriangle} to="/stages" action="Voir les stages" alert />
      </Grid>
      <section className="card">
        <h2 className="font-semibold mb-3">Derniers documents déposés</h2>
        {documents.length === 0 ? <EmptyState title="Aucun document pour le moment">Les dépôts de vos stagiaires apparaîtront ici.</EmptyState> : (
          <ul className="divide-y divide-slate-200">
            {documents.map((d) => (
              <li key={d.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                <span><span className="font-medium">{d.titre}</span> · {d.stagiaire?.prenom} {d.stagiaire?.nom}</span>
                <span className="text-slate-500">{date(d.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/documents" className="btn-link -ml-2 mt-2">Tous les documents<ArrowRight className="h-4 w-4" /></Link>
      </section>
    </div>
  )
}

const InternView = ({ data }) => {
  const { stage, encadrant } = data
  return (
    <div className="space-y-5">
      <section className="card">
        {!stage ? <EmptyState title="Aucun stage enregistré">L'administration ajoutera votre stage ici.</EmptyState> : (
          <>
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="text-sm text-slate-600">Mon stage</p>
                <h2 className="text-lg font-semibold">{stage.intitule}</h2>
                <p className="text-sm text-slate-600">{stage.organisme} · {date(stage.date_debut)} – {date(stage.date_fin)}</p>
              </div>
              <div><Badge value={stage.statut} /></div>
            </div>
            <div className="flex items-center gap-3 mt-4">
              <div className="flex-1"><Bar value={stage.pourcentage_temps_ecoule} /></div>
              <span className="text-sm font-semibold">{stage.pourcentage_temps_ecoule} % du temps écoulé</span>
            </div>
          </>
        )}
      </section>
      <Grid>
        <div className="card border-b-4 border-b-primary-500">
          <p className="text-sm text-slate-600">Mon encadrant</p>
          <p className="text-xl font-bold text-ink mt-1">{encadrant ? `${encadrant.prenom} ${encadrant.nom}` : 'Pas encore affecté'}</p>
          {encadrant && <Link to="/messages" className="btn-link -ml-2 mt-1">Envoyer un message<ArrowRight className="h-4 w-4" /></Link>}
        </div>
        <StatCard title="Messages non lus" value={data.messages_non_lus} icon={MessageSquare} to="/messages" action="Ouvrir la messagerie" alert />
        <StatCard title="Documents déposés" value={data.documents_deposes} icon={FileText} to="/documents" action="Gérer mes documents" />
      </Grid>
      <Link to="/pfe" className="btn btn-primary">Suivre mon projet PFE<ArrowRight className="h-4 w-4" /></Link>
    </div>
  )
}

export default Dashboard
