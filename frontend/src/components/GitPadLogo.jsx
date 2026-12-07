export default function GitPadLogo({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GitPad Logo"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="#161B22"
        stroke="#30363D"
        strokeWidth="2.5"
      />
      {/* Main vertical/top branch (green) */}
      <path
        d="M28 44C28 36 30 30 30 22M20 22H30"
        stroke="#3FB950"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Feature branch curve (blue) */}
      <path
        d="M28 44C28 34 42 36 42 22"
        stroke="#2F81F7"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Nodes */}
      <circle cx="28" cy="46" r="5.5" fill="#161B22" stroke="#3FB950" strokeWidth="4" />
      <circle cx="19" cy="22" r="5" fill="#161B22" stroke="#3FB950" strokeWidth="4" />
      <circle cx="31" cy="22" r="5" fill="#161B22" stroke="#3FB950" strokeWidth="4" />
      <circle cx="42" cy="22" r="5" fill="#161B22" stroke="#2F81F7" strokeWidth="4" />
    </svg>
  )
}
