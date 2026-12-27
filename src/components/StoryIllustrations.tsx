interface IllustrationProps {
  className?: string;
}

export function NeonDinerSignSVG({ className = 'w-20 h-20' }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="22" width="76" height="44" rx="10" stroke="#C8232C" strokeWidth="3.5" />
      <rect x="16" y="28" width="64" height="32" rx="6" stroke="#E45E1B" strokeWidth="1.8" strokeDasharray="4 4" />
      <path d="M28 49L34 36L40 49M30 45H38" stroke="#22140F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 36V49M48 36H56C58.2 36 60 37.5 60 39.5C60 41.5 58.2 43 56 43H48" stroke="#22140F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M67 36V49M63 40H71" stroke="#22140F" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M48 66V80M36 80H60" stroke="#22140F" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function FlatTopGrillSVG({ className = 'w-20 h-20' }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <path d="M16 58H80V66C80 69.3 77.3 72 74 72H22C18.7 72 16 69.3 16 66V58Z" stroke="#22140F" strokeWidth="3" fill="#E45E1B" fillOpacity="0.14" />
      <rect x="26" y="48" width="44" height="10" rx="5" stroke="#22140F" strokeWidth="3" />
      <path d="M22 44C22 30 34 22 48 22C62 22 74 30 74 44" stroke="#C8232C" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 30C33 24 37 20 35 15M48 27C46 21 50 17 48 12M61 30C59 24 63 20 61 15" stroke="#E45E1B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="30" cy="65" r="2.5" fill="#22140F" />
      <circle cx="66" cy="65" r="2.5" fill="#22140F" />
    </svg>
  );
}

export function JukeboxVinylSVG({ className = 'w-20 h-20' }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <circle cx="48" cy="48" r="32" stroke="#22140F" strokeWidth="3.2" fill="#22140F" fillOpacity="0.06" />
      <circle cx="48" cy="48" r="23" stroke="#E45E1B" strokeWidth="1.6" strokeDasharray="8 6" />
      <circle cx="48" cy="48" r="14" stroke="#C8232C" strokeWidth="3" fill="#C8232C" fillOpacity="0.18" />
      <circle cx="48" cy="48" r="4" fill="#22140F" />
      <path d="M72 22L58 43" stroke="#22140F" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SodaFountainSVG({ className = 'w-20 h-20' }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <path d="M30 34H66L59 80H37L30 34Z" stroke="#22140F" strokeWidth="3" strokeLinejoin="round" fill="#C8232C" fillOpacity="0.12" />
      <path d="M32 34C32 25 40 20 48 20C56 20 64 25 64 34" stroke="#22140F" strokeWidth="3" strokeLinecap="round" />
      <path d="M56 22L66 10" stroke="#C8232C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="18" r="4.5" fill="#C8232C" stroke="#22140F" strokeWidth="2" />
      <path d="M38 50H58M40 62H56" stroke="#E45E1B" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
