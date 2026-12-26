// Illustration originale : un stagiaire, son encadrant et le suivi du stage
const HeroArt = () => (
  <svg viewBox="0 0 700 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="hidden md:block absolute right-0 top-0 h-full w-[58%]">
    <path d="M0 330C180 340 260 470 700 505V0H170C150 120 90 230 0 330Z" fill="#eef4fb" />
    <g fill="#dbe7f5">
      <rect x="220" y="90" width="80" height="330" rx="4" />
      <rect x="560" y="60" width="100" height="380" rx="4" />
    </g>
    <rect x="300" y="110" width="250" height="170" rx="14" fill="#fff" stroke="#cbd9ea" strokeWidth="3" />
    <g fill="#00a3a6">
      <rect x="325" y="140" width="120" height="12" rx="6" />
      <circle cx="335" cy="185" r="9" /><circle cx="335" cy="220" r="9" />
    </g>
    <circle cx="335" cy="255" r="9" fill="#e58e26" />
    <g fill="#cbd9ea">
      <rect x="355" y="180" width="160" height="10" rx="5" /><rect x="355" y="215" width="130" height="10" rx="5" /><rect x="355" y="250" width="145" height="10" rx="5" />
    </g>
    {/* encadrant */}
    <circle cx="265" cy="235" r="34" fill="#f2c4a0" />
    <path d="M231 232a34 34 0 0 1 68-4c-20 0-40-8-46-18-5 12-13 19-22 22Z" fill="#3b2f2f" />
    <path d="M215 450V325c0-34 22-52 50-52s50 18 50 52v125Z" fill="#152f5f" />
    {/* stagiaire */}
    <circle cx="525" cy="265" r="34" fill="#e8b28c" />
    <path d="M489 300c-12-50 8-74 36-74s50 26 36 74c-4-24-8-36-10-44-16 2-34-4-44-14-4 20-10 40-18 58Z" fill="#5a2d22" />
    <path d="M475 462V355c0-34 22-52 50-52s50 18 50 52v107Z" fill="#00a3a6" />
    <rect x="430" y="355" width="90" height="62" rx="8" fill="#94a9c4" />
    <circle cx="475" cy="386" r="7" fill="#fff" />
  </svg>
)

export default HeroArt
