export function DecorativeBackground() {
  return (
    <svg
      viewBox="0 0 600 700"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <g stroke="#a78bfa" strokeOpacity="0.15" strokeWidth="1">
        <line x1="40" y1="60" x2="120" y2="140" />
        <line x1="220" y1="90" x2="340" y2="180" />
        <line x1="340" y1="180" x2="420" y2="240" />
        <line x1="500" y1="120" x2="420" y2="240" />
        <line x1="90" y1="260" x2="260" y2="320" />
        <line x1="260" y1="320" x2="320" y2="440" />
        <line x1="320" y1="440" x2="460" y2="380" />
        <line x1="460" y1="380" x2="540" y2="460" />
        <line x1="60" y1="420" x2="180" y2="480" />
        <line x1="180" y1="480" x2="320" y2="440" />
        <line x1="100" y1="580" x2="260" y2="620" />
        <line x1="260" y1="620" x2="420" y2="560" />
        <line x1="420" y1="560" x2="520" y2="620" />
      </g>

      <g fill="#a78bfa" fillOpacity="0.5">
        <circle cx="40" cy="60" r="2" />
        <circle cx="120" cy="140" r="1.5" />
        <circle cx="220" cy="90" r="2" />
        <circle cx="340" cy="180" r="1.5" />
        <circle cx="90" cy="260" r="2.5" />
        <circle cx="260" cy="320" r="1.5" />
        <circle cx="420" cy="240" r="2" />
        <circle cx="60" cy="420" r="2" />
        <circle cx="180" cy="480" r="1.5" />
        <circle cx="320" cy="440" r="2.5" />
        <circle cx="460" cy="380" r="1.5" />
        <circle cx="100" cy="580" r="1.5" />
        <circle cx="260" cy="620" r="2" />
        <circle cx="420" cy="560" r="1.5" />
      </g>

      <circle cx="500" cy="120" r="3" fill="#38bdf8" fillOpacity="0.7" />
      <circle cx="540" cy="460" r="3" fill="#fb7185" fillOpacity="0.7" />
      <circle cx="520" cy="620" r="2.5" fill="#38bdf8" fillOpacity="0.6" />
    </svg>
  )
}