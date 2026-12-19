import type { LuckRank } from '../data/kaku81';

interface HankoBadgeProps {
  rank: LuckRank;
  size?: 'sm' | 'md' | 'lg';
  solid?: boolean;
  label?: string;
}

const RANK_CLASS: Record<LuckRank, string> = {
  大吉: 'hanko-badge--daikichi',
  中吉: 'hanko-badge--chukichi',
  吉: 'hanko-badge--kichi',
  半吉: 'hanko-badge--hankichi',
  凶: 'hanko-badge--kyo',
  大凶: 'hanko-badge--daikyo',
};

export function HankoBadge({ rank, size = 'sm', solid = false, label }: HankoBadgeProps) {
  return (
    <span
      className={`hanko-badge hanko-badge--${size} ${RANK_CLASS[rank]} ${
        solid ? 'hanko-badge--solid' : ''
      }`}
    >
      {label ?? rank}
    </span>
  );
}
