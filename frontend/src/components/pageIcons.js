import { Briefcase, FileText, GraduationCap, LayoutDashboard, Link2, MessageCircle, UserRound, Users, UserCheck } from 'lucide-react'

// Une icône par rubrique, partagée entre le menu et les titres de page
export const pageIcons = {
  '/dashboard': LayoutDashboard,
  '/users': Users,
  '/my-interns': UserCheck,
  '/stages': Briefcase,
  '/assignments': Link2,
  '/messages': MessageCircle,
  '/documents': FileText,
  '/pfe': GraduationCap,
  '/profile': UserRound,
}
