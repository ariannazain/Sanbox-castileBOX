import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUp,
  Armchair,
  Bed,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Eye,
  Flame,
  Flashlight,
  Hand,
  Music,
  Package,
  RefreshCw,
  Shield,
  Shovel,
  Smile,
  Sparkles,
  Sun,
  ThumbsUp,
  Trophy,
  Waves,
  X,
} from 'lucide-react';
import {
  EXPLORER_ACTION_LABELS,
  EXPLORER_ITEM_LABELS,
  type ExplorerAction,
  type ExplorerItem,
} from '../game/explorer';
import type { TimeOfDay } from '../game/types';
import { getCoastalTheme } from '../game/uiTheme';

interface EmoteWheelProps {
  open: boolean;
  timeOfDay?: TimeOfDay;
  currentAction: ExplorerAction;
  currentItem: ExplorerItem;
  onClose: () => void;
  onSelectAction: (action: ExplorerAction) => void;
  onSelectItem: (item: ExplorerItem) => void;
}

interface WheelSlot {
  id: string;
  label: string;
  Icon: typeof Hand;
  active: boolean;
  onTrigger: () => void;
}

const ACTION_ICON: Record<string, typeof Hand> = {
  wave: Hand,
  clap: ThumbsUp,
  dance: Music,
  cheer: Trophy,
  stretch: Sun,
  look_around: Eye,
  salute: Shield,
  spin: RefreshCw,
  play_sand: Shovel,
  play_ball: Circle,
  pickup: Sparkles,
  sit: Armchair,
  lie: Bed,
  relax: Compass,
  crouch: ArrowDownToLine,
  dive: Waves,
  jump: ArrowUp,
};

const ITEM_ICON: Record<ExplorerItem, typeof Hand> = {
  none: X,
  flashlight: Flashlight,
  lantern: Flame,
  shovel: Shovel,
  shell: Sparkles,
  ball: Circle,
  surfboard: Waves,
};

const EMOTE_PAGES: ExplorerAction[][] = [
  ['wave', 'clap', 'dance', 'cheer', 'stretch', 'look_around', 'salute', 'spin'],
  ['play_sand', 'play_ball', 'pickup', 'sit', 'lie', 'relax', 'crouch', 'dive'],
];

const ITEM_SLOTS: Array<{ kind: 'item'; item: ExplorerItem } | { kind: 'action'; action: ExplorerAction }> = [
  { kind: 'item', item: 'flashlight' },
  { kind: 'item', item: 'lantern' },
  { kind: 'item', item: 'shovel' },
  { kind: 'item', item: 'shell' },
  { kind: 'item', item: 'ball' },
  { kind: 'item', item: 'surfboard' },
  { kind: 'item', item: 'none' },
  { kind: 'action', action: 'jump' },
];

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx: number, cy: number, rIn: number, rOut: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, rOut, startDeg);
  const [x2, y2] = polar(cx, cy, rOut, endDeg);
  const [x3, y3] = polar(cx, cy, rIn, endDeg);
  const [x4, y4] = polar(cx, cy, rIn, startDeg);
  return `M ${x1} ${y1} A ${rOut} ${rOut} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`;
}

export default function EmoteWheel({
  open,
  timeOfDay = 'noon',
  currentAction,
  currentItem,
  onClose,
  onSelectAction,
  onSelectItem,
}: EmoteWheelProps) {
  const [tab, setTab] = useState<'emote' | 'item'>('emote');
  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const theme = getCoastalTheme(timeOfDay);

  const slots: WheelSlot[] =
    tab === 'emote'
      ? EMOTE_PAGES[page].map((act) => ({
          id: act,
          label: EXPLORER_ACTION_LABELS[act],
          Icon: ACTION_ICON[act] ?? Sparkles,
          active: currentAction === act,
          onTrigger: () => {
            onSelectAction(act);
            onClose();
          },
        }))
      : ITEM_SLOTS.map((entry) =>
          entry.kind === 'item'
            ? {
                id: `item_${entry.item}`,
                label: EXPLORER_ITEM_LABELS[entry.item],
                Icon: ITEM_ICON[entry.item],
                active: currentItem === entry.item,
                onTrigger: () => {
                  onSelectItem(entry.item);
                  onClose();
                },
              }
            : {
                id: `act_${entry.action}`,
                label: EXPLORER_ACTION_LABELS[entry.action],
                Icon: ACTION_ICON[entry.action] ?? ArrowUp,
                active: currentAction === entry.action,
                onTrigger: () => {
                  onSelectAction(entry.action);
                  onClose();
                },
              },
        );

  const slotsRef = useRef<WheelSlot[]>(slots);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    slotsRef.current = slots;
  });

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        setHovered(null);
        setTab((t) => (t === 'emote' ? 'item' : 'emote'));
      } else if (e.key >= '1' && e.key <= '8') {
        const idx = Number(e.key) - 1;
        const slot = slotsRef.current[idx];
        if (slot) {
          e.preventDefault();
          e.stopPropagation();
          slot.onTrigger();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const size = 324;
  const cx = size / 2;
  const cy = size / 2;
  const rIn = 62;
  const rOut = 144;
  const gapDeg = 3.2;
  const segDeg = 360 / 8;
  const activeSlot = hovered !== null ? slots[hovered] : null;
  const ActiveIcon = activeSlot ? activeSlot.Icon : tab === 'emote' ? Smile : Package;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ekspresi & Item"
      className="pointer-events-auto fixed inset-0 z-40 flex flex-col items-center justify-center"
      style={{ backgroundColor: theme.isDark ? 'rgba(8, 12, 22, 0.42)' : 'rgba(38, 30, 22, 0.24)' }}
      onClick={onClose}
    >
      <div className="flex flex-col items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
        {/* Organic icon toggle */}
        <div
          className="flex items-center gap-1 rounded-full border p-1"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.surfaceBorder,
            boxShadow: theme.surfaceShadow,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setTab('emote');
              setHovered(null);
            }}
            aria-label="Ekspresi"
            title="Ekspresi"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={
              tab === 'emote'
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            <Smile className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('item');
              setHovered(null);
            }}
            aria-label="Item"
            title="Item"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={
              tab === 'item'
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            <Package className="h-4 w-4" />
          </button>
        </div>

        {/* Soft organic radial wheel */}
        <div className="relative flex h-[324px] w-[324px] items-center justify-center select-none">
          <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full drop-shadow-xl">
            {slots.map((slot, i) => {
              const start = i * segDeg - segDeg / 2 + gapDeg / 2;
              const end = (i + 1) * segDeg - segDeg / 2 - gapDeg / 2;
              const isHov = hovered === i;
              const fill = slot.active
                ? theme.wheelActiveBg
                : isHov
                  ? theme.wheelHoverBg
                  : theme.wheelBg;
              const stroke = slot.active || isHov ? theme.wheelActiveStroke : theme.wheelStroke;
              return (
                <path
                  key={slot.id}
                  d={wedgePath(cx, cy, rIn, rOut, start, end)}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isHov || slot.active ? 1.8 : 1.1}
                  className="transition-colors cursor-pointer"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={slot.onTrigger}
                />
              );
            })}
          </svg>

          {slots.map((slot, i) => {
            const [ix, iy] = polar(cx, cy, (rIn + rOut) / 2, i * segDeg);
            const Icon = slot.Icon;
            const fg = slot.active ? theme.accentText : theme.ink;
            return (
              <button
                key={`btn-${slot.id}`}
                type="button"
                title={`${slot.label} (${i + 1})`}
                aria-label={slot.label}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={slot.onTrigger}
                style={{ left: `${ix}px`, top: `${iy}px`, color: fg }}
                className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform cursor-pointer ${
                  hovered === i ? 'scale-115' : ''
                }`}
              >
                <Icon className="h-6 w-6" />
              </button>
            );
          })}

          {/* Center hub */}
          <div
            className="relative z-10 flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.surfaceBorder,
              boxShadow: theme.surfaceShadow,
              color: theme.ink,
            }}
          >
            <ActiveIcon className="h-5 w-5" style={{ color: theme.accentBg }} />
            <span className="mt-1 max-w-[78px] truncate text-center text-[10px] font-semibold">
              {activeSlot ? activeSlot.label : tab === 'emote' ? `${page + 1}/${EMOTE_PAGES.length}` : 'Item'}
            </span>
            {tab === 'emote' ? (
              <div className="mt-1 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setHovered(null);
                    setPage((p) => (p + EMOTE_PAGES.length - 1) % EMOTE_PAGES.length);
                  }}
                  aria-label="Halaman sebelumnya"
                  className="rounded-full p-0.5 cursor-pointer"
                  style={{ color: theme.inkMuted }}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHovered(null);
                    setPage((p) => (p + 1) % EMOTE_PAGES.length);
                  }}
                  aria-label="Halaman berikutnya"
                  className="rounded-full p-0.5 cursor-pointer"
                  style={{ color: theme.inkMuted }}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="mt-1 rounded-full p-1 cursor-pointer"
                style={{ backgroundColor: theme.chipIdleBg, color: theme.inkMuted }}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
