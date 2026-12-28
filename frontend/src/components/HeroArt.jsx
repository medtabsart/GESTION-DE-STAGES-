// Illustration originale : des pistes de circuit convergent vers la réussite du stage
const traces = [
  'M34 40H150L194 84L241 129H470',
  'M30 57H184L222 95L270 134H470',
  'M0 74H106L139 107L187 140H470',
  'M14 91H156L183 118L228 145H470',
  'M53 108H210L231 129L275 151H470',
  'M40 125H211L226 140L261 156H470',
  'M9 142H149L159 152L209 162H470',
  'M0 159H189L193 163L250 167H470',
  'M48 176H106L107 174L127 173H470',
  'M49 193H100L107 185L136 178H470',
  'M38 210H158L171 197L211 184H470',
  'M50 227H189L208 208L263 189H470',
  'M51 244H191L215 219L271 195H470',
  'M56 261H203L233 230L251 200H470',
  'M8 278H114L150 241L162 205H470',
  'M43 295H145L187 253L213 211H470',
  'M32 312H167L215 264L251 216H470',
  'M37 329H179L232 275L276 222H470',
  'M43 346H149L208 286L239 227H470',
  'M42 363H161L226 298L274 233H470',
  'M55 380H131L202 309L256 238H470',
  'M36 397H228L304 320L350 244H470',
  'M53 414H144L226 331L276 249H470',
  'M7 431H158L246 343L274 255H470',
  'M30 448H213L307 354L357 260H470',
  'M26 465H178L277 365L291 266H470',
]
const nodes = [[34,40,2],[150,40,3],[30,57,4],[0,74,3],[14,91,2],[156,91,3],[53,108,4],[40,125,2],[9,142,4],[149,142,3],[0,159,4],[48,176,4],[49,193,2],[100,193,3],[38,210,4],[50,227,3],[51,244,4],[191,244,3],[56,261,3],[8,278,3],[43,295,3],[145,295,3],[32,312,3],[37,329,3],[43,346,2],[149,346,3],[42,363,4],[55,380,3],[36,397,2],[228,397,3],[53,414,4],[7,431,2],[30,448,2],[213,448,3],[26,465,2]]

const HeroArt = () => (
  <svg viewBox="0 0 700 520" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" className="hidden md:block absolute right-0 top-0 h-full w-[60%]">
    <defs>
      <linearGradient id="trace" x1="0" x2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" style={{ stopColor: 'rgb(var(--primary-600))' }} stopOpacity="0.2" />
        <stop offset="1" style={{ stopColor: 'rgb(var(--primary-500))' }} />
      </linearGradient>
      <radialGradient id="halo">
        <stop offset="0" style={{ stopColor: 'rgb(var(--primary-500))' }} stopOpacity="0.4" />
        <stop offset="1" style={{ stopColor: 'rgb(var(--primary-500))' }} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="520" cy="200" r="190" fill="url(#halo)" />
    <g fill="none" strokeWidth="1.6">
      {traces.map((d) => <path key={d} d={d} stroke="url(#trace)" />)}
      {traces.filter((_, i) => i % 3 === 0).map((d, i) => <path key={d} d={d} strokeWidth="3" strokeLinecap="round" className="trace-flow stroke-primary-400 dark:stroke-primary-800" style={{ animationDelay: `${i * -0.45}s` }} />)}
    </g>
    <g className="fill-primary-500 dark:fill-primary-700">
      {nodes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
    </g>
    <circle cx="525" cy="200" r="78" className="fill-surface stroke-primary-500" strokeWidth="3" />
    <circle cx="525" cy="200" r="100" fill="none" className="stroke-primary-500" strokeOpacity="0.45" strokeDasharray="4 10" />
    <g fill="none" className="stroke-ink" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M475 188l50-25 50 25-50 25Z" />
      <path d="M496 202v28c16 15 42 15 58 0v-28M575 190v34" />
    </g>
  </svg>
)

export default HeroArt
