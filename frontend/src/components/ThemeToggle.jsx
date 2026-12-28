import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

// La classe « dark » est posée avant l'affichage par le script de index.html
const ThemeToggle = () => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const text = dark ? 'Passer en mode clair' : 'Passer en mode sombre'

  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark)
    setDark(!dark)
    try {
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    } catch {
      // stockage indisponible : le choix vaut pour cette visite
    }
  }

  return (
    <button type="button" onClick={toggle} aria-label={text} title={text} className="p-2 text-white rounded-full hover:bg-white/10">
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}

export default ThemeToggle
