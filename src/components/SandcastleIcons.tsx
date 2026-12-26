/**
 * Hand-drawn cozy ink-outlined SVG icons crafted directly in the visual grammar
 * of warm coastal diorama games (crisp dark ink outlines + cheerful storybook fills).
 */

interface IconProps {
  className?: string;
}

const INK = '#1c1812';

/** Vivid coral-orange starfish counter icon (signature top-left currency mark). */
export function IconStarfish({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path
        d="M16 3.5l3.2 7.5 8.1.9-6 5.6 1.7 8-7-4-7 4 1.7-8-6-5.6 8.1-.9L16 3.5z"
        fill="#ef5b35"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="14" r="1.2" fill="#ffe29a" />
      <circle cx="16" cy="9.5" r="0.9" fill="#ffe29a" />
      <circle cx="21" cy="14.2" r="0.9" fill="#ffe29a" />
      <circle cx="11" cy="14.2" r="0.9" fill="#ffe29a" />
      <circle cx="19" cy="19.5" r="0.9" fill="#ffe29a" />
      <circle cx="13" cy="19.5" r="0.9" fill="#ffe29a" />
    </svg>
  );
}

/** Red shovel scooping golden sand (Terrain dock button). */
export function IconDockTerrain({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M5 29c4-6 11-7 16-3 3 2.3 7 2 10 3v2H5v-2z" fill="#eccb74" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M12.5 23.5l10.5-10.5" stroke="#8f5c34" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M12.5 23.5l10.5-10.5" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.25" />
      <path d="M21 9.5l5.5 5.5 2.3-2.3a2.2 2.2 0 0 0-3.1-3.1L24 11.3l-1.7-1.7" fill="#d94436" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 21l6 6-4.2 2.6a3 3 0 0 1-3.8-.6l-.4-.4a3 3 0 0 1-.2-3.8L9 21z" fill="#e04636" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M9.6 22.8l3.5 3.5" stroke="#fbd5c9" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/** Grab / Move arrows over a little sand block. */
export function IconDockMove({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <rect x="11" y="11" width="14" height="14" rx="3" fill="#e9c878" stroke={INK} strokeWidth="1.9" />
      <path d="M18 4.5v5M18 26.5v5M4.5 18h5M26.5 18h5" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M14.5 7.5L18 4l3.5 3.5M14.5 28.5L18 32l3.5-3.5M7.5 14.5L4 18l3.5 3.5M28.5 14.5L32 18l-3.5 3.5" stroke="#1b82d1" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="18" r="2.2" fill="#1b82d1" stroke={INK} strokeWidth="1.3" />
    </svg>
  );
}

/** Classic golden sandcastle tower with waving crimson pennant (Kastil tab). */
export function IconDockKastil({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M18 5v6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M18 5.5l7.5 2.4L18 10.5V5.5z" fill="#e5483a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 29V15h4v2.5h3V11h8v6.5h3V15h4v14H7z" fill="#ebd089" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M10.5 15h3v2.5M22.5 15h3v2.5" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14.5 29v-5.5a3.5 3.5 0 0 1 7 0V29h-7z" fill="#7a5436" stroke={INK} strokeWidth="1.7" />
      <path d="M5 29.5h26" stroke="#c89e4b" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Red-and-blue coastal buoy floating on ripples (Pesisir tab). */
export function IconDockPesisir({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M5 27c3-2 6-2 9 0s6 2 9 0 6-2 8 0v4H5v-4z" fill="#3da2df" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M15.5 10h5l2 14h-9l2-14z" fill="#f7f2e3" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M14.5 16h7M13.8 21h8.4" stroke="#df4336" strokeWidth="2.8" />
      <circle cx="18" cy="8.5" r="2.6" fill="#f7c948" stroke={INK} strokeWidth="1.7" />
      <path d="M11 25h14l-1 3H12l-1-3z" fill="#df4336" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

/** Leafy green sprouts & tiny wildflower (Alam tab). */
export function IconDockAlam({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M7 29h22" stroke="#c99f54" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 29c-1-7-5-13-11-16 6 0 11 4 12 10" fill="#5da649" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M18 29c1-9 5-15 11-18-6 1-11 6-12 12" fill="#4b8d3c" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M18 29V11" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="9.5" r="4" fill="#f2d25b" stroke={INK} strokeWidth="1.6" />
      <path d="M18 5.5v8M14 9.5h8" stroke="#df7f2d" strokeWidth="1.2" opacity="0.7" />
      <circle cx="24" cy="24.5" r="2.5" fill="#e87996" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/** Red-and-cream striped beach umbrella (Pantai tab). */
export function IconDockPantai({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M7 29.5h22" stroke="#dfb560" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 16.5l-2 13" stroke="#8d5b34" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M6.5 19c1.2-7.5 6.4-12 13-11.2 6.6.8 10.6 6.4 9.8 14L6.5 19z" fill="#fbf5e6" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M12.5 19.7c.7-6.2 3.2-10.3 7-11.9 1.6 3.5 1.8 7.8.8 12.8l-7.8-.9z" fill="#e5483a" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M23.6 21c1.1-4.8.4-9.3-2.4-12.5" stroke={INK} strokeWidth="1.6" />
      <circle cx="19.8" cy="6.6" r="1.6" fill="#e5483a" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

/** Colorful beach ball & playful little toy car feel (Mainan tab). */
export function IconDockMainan({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="11.5" fill="#fbf5e6" stroke={INK} strokeWidth="2" />
      <path d="M18 6.5a11.5 11.5 0 0 1 11.5 11.5L18 18V6.5z" fill="#e54b3c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 29.5A11.5 11.5 0 0 1 6.5 18L18 18v11.5z" fill="#2388d8" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 18l8.1 8.1A11.5 11.5 0 0 1 18 29.5V18z" fill="#f2c444" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M6.5 18A11.5 11.5 0 0 1 18 6.5V18H6.5z" fill="#59aa4b" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="18" cy="18" r="3" fill="#fbf5e6" stroke={INK} strokeWidth="1.7" />
    </svg>
  );
}

/** Cheerful orange reef fish with soft wave (Satwa tab). */
export function IconDockSatwa({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M6 27c3-1.6 6-1.6 9 0s6 1.6 9 0 5-1.6 6 0" stroke="#2c92d6" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M24 16l6.5-5v10L24 16z" fill="#ef6d35" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M6 16c3.5-6 12-7 18.5 0C18 23 9.5 22 6 16z" fill="#f58b3a" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M16.5 11.5v9M20 13v6" stroke="#fbf5e6" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="11.2" cy="15" r="1.6" fill={INK} />
      <circle cx="10.7" cy="14.5" r="0.55" fill="#fff" />
    </svg>
  );
}

/** Repair trowel & sand patch. */
export function IconDockRepair({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M8 26l8.5-8.5" stroke="#8f5c34" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M15 16l12-8.5-4.5 14-7.5-5.5z" fill="#d9d6cf" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M17.5 16.5l6.5-4.8" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M7 28h14" stroke="#459d56" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/** Cozy rubber eraser sweeping crumbs away. */
export function IconDockErase({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path d="M6 26.5h24" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.25" />
      <path d="M10.5 23l9.5-11 7.5 6.5-9.5 11-7.5-6.5z" fill="#ef7e78" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M10.5 23l4.2-4.9 7.5 6.5-4.2 4.9H13l-2.5-2.2V23z" fill="#faf5e6" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M24 12l2.5-2.5" stroke="#e55a4a" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="8" cy="24" r="1.2" fill="#e58c78" />
      <circle cx="28" cy="25" r="1.2" fill="#d9b46c" />
    </svg>
  );
}

/** Illustrated Terrain Tool: Digging Red Shovel. */
export function IconToolDig({ className = 'h-9 w-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path d="M6 31c5-5 19-6 28 0v3H6v-3z" fill="#ecc972" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <ellipse cx="20" cy="30" rx="8" ry="2.8" fill="#c9a150" stroke={INK} strokeWidth="1.4" />
      <path d="M15 24l12-12" stroke="#8f5c34" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M25.5 9l5.5 5.5 2.5-2.5a2.4 2.4 0 0 0-3.4-3.4L28 10.7" fill="#e04636" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M12.5 21.5l6.5 6.5-5 3a2.8 2.8 0 0 1-3.6-.5l-.4-.4a2.8 2.8 0 0 1-.2-3.6l2.7-5z" fill="#e04636" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    </svg>
  );
}

/** Illustrated Terrain Tool: Sand Pile / Mound Raise. */
export function IconToolRaise({ className = 'h-9 w-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path d="M5 31c5-10 10-16 15-16s10 6 15 16H5z" fill="#f0cf78" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 24c2.5-4.5 5-7 8-7s5.5 2.5 8 7" stroke="#c99d49" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 4.5v8M16.5 8L20 4.5 23.5 8" stroke="#1b82d1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="15" cy="27" r="1" fill="#a87c32" />
      <circle cx="24" cy="26" r="1" fill="#a87c32" />
    </svg>
  );
}

/** Illustrated Terrain Tool: Sand Roller / Flatten Strip. */
export function IconToolFlatten({ className = 'h-9 w-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path d="M6 30h28v4H6v-4z" fill="#ecd07d" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M20 19l8-11" stroke="#8f5c34" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="9" y="18" width="22" height="10" rx="4" fill="#d9d5cc" stroke={INK} strokeWidth="2" />
      <path d="M12 21.5h16" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 23H6M31 23h3" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Illustrated Terrain Tool: Curved Rake / Smooth Slope. */
export function IconToolSmooth({ className = 'h-9 w-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path d="M5 29c5-4 10-4 15 0s10 4 15 0v4H5v-4z" fill="#eccb74" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M24 9l-8 12" stroke="#8f5c34" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M10 19l12 6" stroke="#d9553c" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 19.5l-1.5 5M14.5 21.2l-1.5 5M18 23l-1.5 5M21 24.5l-1.5 5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Little Sandcastle Crest SVG lockup for the title screen. */
export function SandcastleCrest({ className = 'h-14 w-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#fbf6e9" stroke="#141311" strokeWidth="3" />
      <path d="M10 43c6-3 12-3 18 0s12 3 18 0c4-2 7-2 8-1a26 26 0 0 1-44 1z" fill="#2c9ce0" />
      <path d="M32 10v10" stroke="#141311" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M32 10.5l13 4-13 4.5v-8.5z" fill="#e5483a" stroke="#141311" strokeWidth="2" strokeLinejoin="round" />
      <path d="M15 44V25h6v4h5V19h12v10h5v-4h6v19H15z" fill="#ebd089" stroke="#141311" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M27 44v-8a5 5 0 0 1 10 0v8H27z" fill="#7c5434" stroke="#141311" strokeWidth="2.2" />
      <path d="M12 45.5c13-2 27-2 40 0" stroke="#c99f54" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
