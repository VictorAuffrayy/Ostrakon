import { FightResult, PullResult } from '../game/logic';
import { Tab } from '../ui/TabBar';

export type Overlay =
  | { kind: 'summon'; results: PullResult[] }
  | { kind: 'fight'; result: FightResult }
  | { kind: 'hero'; id: string }
  | { kind: 'rates' }
  | null;

export type ScreenProps = {
  go: (tab: Tab) => void;
  open: (overlay: Overlay) => void;
  topInset: number;
};
