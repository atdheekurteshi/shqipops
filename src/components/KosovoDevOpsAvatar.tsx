interface KosovoDevOpsAvatarProps {
  name?: string;
  role?: string;
  className?: string;
}

export function KosovoDevOpsAvatar({ name = 'Atdhe Kurteshi', role = 'DevOps engineer, Kosovo', className = '' }: KosovoDevOpsAvatarProps) {
  return (
    <svg role="img" aria-label={`${name} - ${role}`} viewBox="0 0 100 100" fill="none" className={`shrink-0 rounded-lg ${className}`}>
      <rect width="100" height="100" fill="#272d29" />
      <path d="M16 100C16 74 30 65 50 65C70 65 84 74 84 100H16Z" fill="#4d8c62" />
      <rect x="43" y="48" width="14" height="19" fill="#8c5836" rx="3" />
      <ellipse cx="50" cy="38" rx="17" ry="20" fill="#9c6644" />
      <path d="M33 32C33 22 40 16 50 16C60 16 67 22 67 32C67 25 58 20 50 20C42 20 33 25 33 32Z" fill="#1c1917" />
      <path d="M35 38C35 48 42 56 50 56C58 56 65 48 65 38C65 46 58 52 50 52C42 52 35 46 35 38Z" fill="#1c1917" />
      <circle cx="43" cy="36" r="1.6" fill="#18181b" />
      <circle cx="57" cy="36" r="1.6" fill="#18181b" />
      <path d="M44 45C47 47 53 47 56 45" stroke="#fafafa" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
