export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        {/* palmeira estilizada formada por linhas que se ramificam */}
        <path d="M24 44 L24 22" stroke="#22E4FF" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 22 L12 10 M24 22 L24 6 M24 22 L36 10" stroke="#FF2E88" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 30 L15 22 M24 30 L33 22" stroke="#FF8A3D" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 38 L17 32 M24 38 L31 32" stroke="#FFD23F" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="10" r="2.4" fill="#FF2E88" />
        <circle cx="24" cy="6" r="2.4" fill="#FF2E88" />
        <circle cx="36" cy="10" r="2.4" fill="#FF2E88" />
        <circle cx="24" cy="44" r="2" fill="#2EE59D" />
      </svg>
      <span className="font-title text-lg leading-none">
        LEONIDA <span className="font-script normal-case text-neon-pink neon-text-pink">Paths</span>
      </span>
    </span>
  );
}
