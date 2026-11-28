/**
 * Le kit : les pièces dont tous les écrans sont faits, et rien d'autre.
 *
 * Elles vivaient dans les écrans qui les avaient eues en premier — la
 * pastille dans l'accueil, l'anneau dans la séance guidée, la bulle en huit
 * copies — et le coach, à son tour, les aurait réécrites. Une pièce du kit
 * n'importe aucune fonctionnalité : elle ne sait pas ce qu'est un coach, une
 * séance ou un programme, et c'est ce qui lui permet de servir partout.
 */
export { ActionButton, type ActionButtonProps } from './ActionButton';
export { AutoResizeTextarea } from './AutoResizeTextarea';
export { BackLink } from './BackLink';
export { Banner } from './Banner';
export { Bubble } from './Bubble';
export { Card, HeroCard } from './Card';
export { Chip, type ChipTone } from './Chip';
export { Composition } from './Composition';
export { Curve } from './Curve';
export { countLabel } from './count';
export { CopyField } from './CopyField';
export { DateInput } from './DateInput';
export { Dots, type DotMark } from './Dots';
export { EffortPill } from './EffortPill';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { ErrorState } from './ErrorState';
export { Eyebrow } from './Eyebrow';
export { FullScreenState } from './FullScreenState';
export { hitArea, touchGap, touchHitArea, touchRow, TOUCH } from './hitArea';
export { LegacyMetrics } from './LegacyMetrics';
export { LinkButton } from './LinkButton';
export { LoadingShapes } from './LoadingShapes';
export { LoadFailure } from './LoadFailure';
export { Mascot, type MascotMood } from './Mascot';
export { MonthCalendar, type DayMark } from './MonthCalendar';
export { PillButton, type PillButtonProps } from './PillButton';
export { NavRail, TabBar, type NavEntry } from './Navigation';
export { LANDSCAPE, WIDE } from './media';
export { Ring } from './Ring';
export { SearchField } from './SearchField';
export { SlowNotice, SLOW_AFTER } from './SlowNotice';
export { Segments } from './Segments';
export { Sheet } from './Sheet';
export { SortMenu } from './SortMenu';
export { Strokes, type StrokeShape } from './Strokes';
export { ToggleRow } from './ToggleRow';
export { ZoneFailure } from './ZoneFailure';
export { DrawnCheck } from './DrawnCheck';
export { useStickyTop } from './useStickyTop';
export {
  MOTION,
  STAGGER_MS,
  staggered,
  useJustDone,
  useReplay,
} from './motion';
