import type { CollectibleToyId, FoodId, RareSnackId } from '../types/game';

interface ItemSpriteProps {
  kind: FoodId | CollectibleToyId | RareSnackId;
  size?: number;
}

/**
 * Hand-crafted cozy pixel-inspired SVG item illustrations for food & toy trays.
 */
export function ItemSprite({ kind, size = 32 }: ItemSpriteProps) {
  switch (kind) {
    case 'fish':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M5 16C8 10 17 9 23 14L28 10V22L23 18C17 23 8 22 5 16Z" fill="#7DA7C9" stroke="#38221A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M9 14C12 12 17 12 20 15" stroke="#CFE4F5" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="10.5" cy="15.5" r="1.6" fill="#38221A" />
          <path d="M16 12.5V19.5M19 13.5V18.5" stroke="#4D7394" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'milk':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M12 6H20V10L23 14V25C23 26.2 22 27 20.8 27H11.2C10 27 9 26.2 9 25V14L12 10V6Z" fill="#FFFDF7" stroke="#38221A" strokeWidth="2" strokeLinejoin="round" />
          <rect x="10" y="17" width="12" height="8" rx="1" fill="#F2EAD9" />
          <rect x="11" y="4.5" width="10" height="3" rx="1" fill="#E06D53" stroke="#38221A" strokeWidth="1.8" />
          <path d="M11 19H21" stroke="#6E95B8" strokeWidth="2.5" />
          <circle cx="16" cy="22" r="1.5" fill="#6E95B8" />
        </svg>
      );
    case 'can':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <rect x="6" y="12" width="20" height="14" rx="2.5" fill="#DC7659" stroke="#38221A" strokeWidth="2" />
          <ellipse cx="16" cy="12" rx="10" ry="3.6" fill="#C9CFD6" stroke="#38221A" strokeWidth="2" />
          <ellipse cx="16" cy="12" rx="7" ry="1.8" fill="#8B5A3C" />
          <rect x="8" y="16.5" width="16" height="6" fill="#FFF6EA" />
          <path d="M12 19.5C13.8 17.5 17 17.5 19.5 19.5C17 21.5 13.8 21.5 12 19.5Z" fill="#DC7659" />
          <circle cx="14" cy="19.5" r="0.8" fill="#38221A" />
        </svg>
      );
    case 'cake':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M6 17L16 12L26 17V25C26 26 25.2 26.8 24.2 26.8H7.8C6.8 26.8 6 26 6 25V17Z" fill="#F8DEC0" stroke="#38221A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 18.5C9 21 12 18 16 20C20 22 23 18 26 19.5" stroke="#FFFDF7" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M6 22.5H26" stroke="#E57A93" strokeWidth="2.5" />
          <circle cx="16" cy="11" r="4" fill="#DC4C5B" stroke="#38221A" strokeWidth="1.8" />
          <path d="M16 7C17 4.5 19.5 4.5 20.5 6" stroke="#5C8F6A" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'wand':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M24 6L12 20" stroke="#B88450" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 6L12 20" stroke="#38221A" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M12 20Q8 22 7 25" stroke="#FFFDF7" strokeWidth="1.8" fill="none" />
          <ellipse cx="9" cy="24" rx="4.5" ry="3" transform="rotate(-35 9 24)" fill="#F2C14E" stroke="#38221A" strokeWidth="1.6" />
          <ellipse cx="14" cy="24" rx="4.5" ry="3" transform="rotate(20 14 24)" fill="#E06D53" stroke="#38221A" strokeWidth="1.6" />
          <circle cx="11.5" cy="20.5" r="2.6" fill="#F5CB5C" stroke="#38221A" strokeWidth="1.6" />
        </svg>
      );
    case 'yarn':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M20 23C24 26 27 20 29 24" stroke="#DC5F4D" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="14.5" cy="16" r="9.5" fill="#DC5F4D" stroke="#38221A" strokeWidth="2" />
          <path d="M7.5 13C11 16 16 10 21.5 13" stroke="#F6B49B" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M8.5 19.5C12.5 15 17 21 22 18" stroke="#F6B49B" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M12 8C10 13 13 19 16 24" stroke="#9E382B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'laser':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <circle cx="22" cy="10" r="6" fill="rgba(235,64,52,0.28)" />
          <circle cx="22" cy="10" r="3" fill="#EC4034" stroke="#38221A" strokeWidth="1.2" />
          <path d="M18 14L20 12" stroke="#EC4034" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 2" />
          <rect x="6" y="18" width="13" height="6" rx="2" transform="rotate(-40 12.5 21)" fill="#6E7C8C" stroke="#38221A" strokeWidth="1.8" />
          <circle cx="11.5" cy="21.5" r="1.4" fill="#F2C14E" />
        </svg>
      );
    case 'bellball':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <circle cx="16" cy="16" r="10.5" fill="#F5CB5C" stroke="#38221A" strokeWidth="2" />
          <path d="M6.5 16H25.5" stroke="#D49B2A" strokeWidth="2.5" />
          <circle cx="16" cy="16" r="4" fill="#FFF8E2" stroke="#38221A" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="1.6" fill="#38221A" />
          <path d="M10.5 10C12.5 8 15 7.5 17 8" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'mouse':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M23 20C27 21 29 17 27 14" stroke="#E59FA3" strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="15" cy="19" rx="9" ry="6.5" fill="#9AA8B8" stroke="#38221A" strokeWidth="2" />
          <circle cx="12" cy="12.5" r="3.4" fill="#9AA8B8" stroke="#38221A" strokeWidth="1.8" />
          <circle cx="12" cy="12.5" r="1.6" fill="#E59FA3" />
          <circle cx="9.5" cy="18" r="1.4" fill="#38221A" />
          <circle cx="6.2" cy="19.5" r="1.5" fill="#E07C8E" />
          <path d="M18 11V13M16 9.5C16 8.5 18 8.5 18 9.5C18 8.5 20 8.5 20 9.5" stroke="#E6A23C" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'box':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <path d="M6 13L16 9L26 13V24L16 28L6 24V13Z" fill="#D4A676" stroke="#38221A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 13L16 17L26 13" stroke="#38221A" strokeWidth="1.8" fill="none" />
          <path d="M16 17V28" stroke="#38221A" strokeWidth="1.8" />
          <path d="M6 13L2 10L11 6L16 9" fill="#E6BE91" stroke="#38221A" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M26 13L30 10L21 6L16 9" fill="#E6BE91" stroke="#38221A" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10.5 20.5H12.5M19.5 21.5H21.5" stroke="#8C5D32" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <ellipse cx="10.5" cy="13" rx="6" ry="5.5" transform="rotate(-18 10.5 13)" fill="#F7A8C4" stroke="#38221A" strokeWidth="1.8" />
          <ellipse cx="21.5" cy="13" rx="6" ry="5.5" transform="rotate(18 21.5 13)" fill="#8EC8E8" stroke="#38221A" strokeWidth="1.8" />
          <ellipse cx="11.5" cy="21" rx="4.5" ry="4" transform="rotate(15 11.5 21)" fill="#F6D58E" stroke="#38221A" strokeWidth="1.8" />
          <ellipse cx="20.5" cy="21" rx="4.5" ry="4" transform="rotate(-15 20.5 21)" fill="#C5A8E8" stroke="#38221A" strokeWidth="1.8" />
          <rect x="14.5" y="10" width="3" height="14" rx="1.5" fill="#38221A" />
          <path d="M15 10L12.5 6.5M17 10L19.5 6.5" stroke="#38221A" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'castle':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <rect x="5" y="25" width="22" height="3.5" rx="1.5" fill="#C9A27C" stroke="#38221A" strokeWidth="1.8" />
          <rect x="9" y="15" width="14" height="10" rx="1.5" fill="#F8E7D2" stroke="#38221A" strokeWidth="1.8" />
          <path d="M13.5 25V20.5C13.5 19.1 18.5 19.1 18.5 20.5V25" fill="#4A3525" />
          <rect x="7" y="12" width="18" height="3.5" rx="1.5" fill="#E397A8" stroke="#38221A" strokeWidth="1.8" />
          <rect x="14" y="7" width="4" height="5.5" fill="#D4B07A" stroke="#38221A" strokeWidth="1.6" />
          <ellipse cx="16" cy="6" rx="7" ry="2.6" fill="#FFFDF7" stroke="#38221A" strokeWidth="1.8" />
        </svg>
      );
    case 'salmon':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <rect x="6" y="10" width="20" height="14" rx="3" fill="#F08B6C" stroke="#38221A" strokeWidth="2" />
          <path d="M9 11L13 23M15 11L19 23M21 11L24 20" stroke="#FCD4C4" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="8" y="8" width="16" height="3.5" rx="1.5" fill="#F8A88D" stroke="#38221A" strokeWidth="1.4" />
        </svg>
      );
    case 'pudding':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <ellipse cx="16" cy="25" rx="11" ry="3.2" fill="#FFFDF7" stroke="#38221A" strokeWidth="1.8" />
          <path d="M8.5 23L11 12.5C11.5 11 13.5 10 16 10C18.5 10 20.5 11 21 12.5L23.5 23H8.5Z" fill="#F6D078" stroke="#38221A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10.5 14C12 16 14 14 16 15.5C18 17 20 14.5 21.5 14L20.8 11.8C19.5 10.5 17.5 10 16 10C14.5 10 12.5 10.5 11.2 11.8L10.5 14Z" fill="#A65E38" stroke="#38221A" strokeWidth="1.5" />
          <circle cx="16" cy="8.5" r="2.6" fill="#E05B6A" stroke="#38221A" strokeWidth="1.5" />
        </svg>
      );
    case 'feast':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <ellipse cx="16" cy="23" rx="12.5" ry="4.5" fill="#F2C14E" stroke="#38221A" strokeWidth="2" />
          <ellipse cx="16" cy="21.5" rx="10" ry="3.2" fill="#FFF7DF" />
          <path d="M8 20C10 13 18 12 24 18C20 22 12 23 8 20Z" fill="#E06D53" stroke="#38221A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 16C14.5 15 17 15 19.5 17" stroke="#FCD4C4" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M12 9L13 11.5L15.5 12L13 12.5L12 15L11 12.5L8.5 12L11 11.5Z" fill="#FFE28A" stroke="#38221A" strokeWidth="1" />
          <path d="M22 7L22.8 9L25 9.5L22.8 10L22 12L21.2 10L19 9.5L21.2 9Z" fill="#FFE28A" stroke="#38221A" strokeWidth="0.9" />
        </svg>
      );
  }
}
