import type { FoodId, ToyId } from '../types/game';

interface ItemSpriteProps {
  kind: FoodId | ToyId;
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
  }
}
