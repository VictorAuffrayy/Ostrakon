import { PullResult } from '../game/logic';
import { Tab } from '../ui/TabBar';

export type Overlay =
  | { kind: 'summon'; results: PullResult[] }
  | { kind: 'chapter'; chapter: number }
  | { kind: 'prep'; level: number }
  | { kind: 'fight'; level: number }
  | { kind: 'hero'; id: string }
  | { kind: 'rates' }
  | { kind: 'guild' }
  | { kind: 'events' }
  | { kind: 'inventory' }
  | { kind: 'quests' }
  | { kind: 'settings' }
  | null;

export type ScreenProps = {
  go: (tab: Tab) => void;
  open: (overlay: Overlay) => void;
  topInset: number;
};
