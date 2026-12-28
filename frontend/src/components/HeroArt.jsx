import { Briefcase, FileCheck, GraduationCap, Lightbulb, UserCheck } from 'lucide-react'

// Le parcours d'un stage, tel que la plateforme le suit
const steps = [
  { icon: UserCheck, title: 'Affectation', text: 'Un encadrant est désigné selon la filière' },
  { icon: Lightbulb, title: 'Sujet PFE', text: 'Le stagiaire décrit son projet' },
  { icon: Briefcase, title: 'Suivi du stage', text: 'Étapes, livrables et messages' },
  { icon: FileCheck, title: 'Rapport', text: "Dépôt et validation par l'encadrant" },
  { icon: GraduationCap, title: 'Soutenance', text: "L'aboutissement du stage" },
]

const HeroArt = () => (
  <div className="relative">
    <div aria-hidden="true" className="absolute -inset-8 rounded-full bg-primary-500/20 blur-3xl" />
    <div className="relative card !p-6 border-b-4 border-b-primary-500">
      <h2 className="font-semibold mb-5">Le parcours d'un stage</h2>
      <ol>
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 pb-5 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-5 top-10 bottom-0 w-px bg-gradient-to-b from-primary-500 to-primary-500/20" />}
            <span className="relative h-10 w-10 shrink-0 rounded-full border-2 border-primary-500 bg-surface text-primary-500 flex items-center justify-center shadow-glow">
              <s.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-ink leading-5">{s.title}</span>
              <span className="block text-sm text-slate-600">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  </div>
)

export default HeroArt
