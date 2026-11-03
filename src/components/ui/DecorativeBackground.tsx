type Side = 'left' | 'right' | 'top' | 'bottom'

interface Node {
  cx: number
  cy: number
  r: number
  from: Side
  delay: number
  driftDuration: string
}

// Posições espalhadas de propósito (sem alinhar em faixas/grade), cada nó entra
// de um lado diferente e num instante diferente — nada de cadeia em zigue-zague.
const nodes: Node[] = [
  { cx: 55, cy: 95, r: 4, from: 'left', delay: 0, driftDuration: '7.2s' },
  { cx: 340, cy: 130, r: 7, from: 'top', delay: 180, driftDuration: '8.6s' },
  { cx: 480, cy: 60, r: 3, from: 'bottom', delay: 360, driftDuration: '6.4s' },
  { cx: 130, cy: 230, r: 5, from: 'right', delay: 90, driftDuration: '9.1s' },
  { cx: 210, cy: 40, r: 3, from: 'right', delay: 470, driftDuration: '7.8s' },
  { cx: 30, cy: 350, r: 3, from: 'top', delay: 300, driftDuration: '6.9s' },
  { cx: 250, cy: 310, r: 8, from: 'left', delay: 540, driftDuration: '8.1s' },
  { cx: 410, cy: 260, r: 4, from: 'bottom', delay: 120, driftDuration: '7.5s' },
  { cx: 540, cy: 380, r: 5, from: 'right', delay: 260, driftDuration: '9.6s' },
  { cx: 90, cy: 480, r: 6, from: 'left', delay: 420, driftDuration: '6.7s' },
  { cx: 300, cy: 520, r: 3, from: 'top', delay: 60, driftDuration: '8.3s' },
  { cx: 460, cy: 540, r: 7, from: 'right', delay: 600, driftDuration: '7.1s' },
  { cx: 180, cy: 620, r: 4, from: 'bottom', delay: 240, driftDuration: '9.3s' },
  { cx: 390, cy: 650, r: 5, from: 'left', delay: 390, driftDuration: '6.6s' },
  { cx: 520, cy: 610, r: 3, from: 'top', delay: 510, driftDuration: '8.8s' },
]

// Só alguns pares próximos ganham um traço — nem toda estrela precisa estar ligada.
const connections: [number, number, number, number][] = [
  [55, 95, 130, 230],
  [210, 40, 340, 130],
  [340, 130, 410, 260],
  [30, 350, 90, 480],
  [540, 380, 460, 540],
  [300, 520, 180, 620],
  [460, 540, 390, 650],
  [390, 650, 520, 610],
]

const slideClass: Record<Side, string> = {
  left: 'motion-safe:slide-in-from-left-[220px]',
  right: 'motion-safe:slide-in-from-right-[220px]',
  top: 'motion-safe:slide-in-from-top-[160px]',
  bottom: 'motion-safe:slide-in-from-bottom-[160px]',
}

export function DecorativeBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Orbs de gradiente flutuando lentamente, dão profundidade ao painel */}
      <div className="motion-safe:animate-orb-drift-a absolute -left-10 top-10 size-72 rounded-full bg-nect-violet/25 blur-3xl" />
      <div className="motion-safe:animate-orb-drift-b absolute -right-16 bottom-16 size-80 rounded-full bg-nect-coral/20 blur-3xl" />

      {/* Rede de nós: cada um entra sozinho, de um lado e instante diferentes, e continua à deriva */}
      <svg viewBox="0 0 600 700" className="h-full w-full">
        <defs>
          <linearGradient id="nect-conn-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-nect-violet)" />
            <stop offset="100%" stopColor="var(--color-nect-coral)" />
          </linearGradient>
          <radialGradient id="nect-node-grad">
            <stop offset="0%" stopColor="var(--color-nect-lilac)" />
            <stop offset="100%" stopColor="var(--color-nect-coral)" />
          </radialGradient>
          <filter id="nect-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>

        {/* Conexões: camada própria, só um fade suave depois que os nós chegam — sem direção/forma fixa */}
        <g
          className="motion-safe:fill-mode-both motion-safe:animate-in motion-safe:fade-in duration-1000"
          style={{ animationDelay: '650ms' }}
          stroke="url(#nect-conn-grad)"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          fill="none"
        >
          {connections.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>

        {nodes.map((node, i) => (
          <g
            key={i}
            className={`motion-safe:fill-mode-both [animation-timing-function:cubic-bezier(0.16,1,0.3,1)] motion-safe:animate-in motion-safe:fade-in duration-1000 ${slideClass[node.from]}`}
            style={{ animationDelay: `${node.delay}ms` }}
          >
            <g
              className="motion-safe:animate-constellation-drift"
              style={{ animationDuration: node.driftDuration, animationDelay: `${node.delay}ms` }}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r={node.r * 2.2}
                fill="url(#nect-node-grad)"
                fillOpacity="0.35"
                filter="url(#nect-glow)"
              />
              <circle cx={node.cx} cy={node.cy} r={node.r} fill="url(#nect-node-grad)" />
            </g>
          </g>
        ))}

        {/* Elemento "pulso": cápsula com glow, ecoa o movimento/vida da identidade visual */}
        <g className="motion-safe:animate-pulse-glow" style={{ transformOrigin: '558px 420px' }}>
          <rect x="534" y="412" width="48" height="18" rx="9" fill="url(#nect-conn-grad)" fillOpacity="0.55" />
          <circle cx="542" cy="442" r="4" fill="var(--color-nect-coral)" fillOpacity="0.6" />
        </g>
      </svg>
    </div>
  )
}
