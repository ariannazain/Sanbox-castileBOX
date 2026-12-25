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
  RefreshCw,
  Shield,
  Shovel,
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

interface EmoteWheelProps {
  open: boolean;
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
  currentAction,
  currentItem,
  onClose,
  onSelectAction,
  onSelectItem,
}: EmoteWheelProps) {
  const [tab, setTab] = useState<'emote' | 'item'>('emote');
  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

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

  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const rIn = 64;
  const rOut = 152;
  const gapDeg = 2.6;
  const segDeg = 360 / 8;
  const activeSlot = hovered !== null ? slots[hovered] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Roda Emot & Item"
      className="pointer-events-auto fixed inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fortnite-style Top Tabs */}
        <div className="mb-3 flex items-center gap-1 rounded-xl border border-white/15 bg-[#12161c]/88 p-1 shadow-xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              setTab('emote');
              setHovered(null);
            }}
            className={`rounded-lg px-4 py-1 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
              tab === 'emote' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Emot
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('item');
              setHovered(null);
            }}
            className={`rounded-lg px-4 py-1 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
              tab === 'item' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Item
          </button>
        </div>

        {/* 8-Wedge Radial Wheel */}
        <div className="relative flex h-[340px] w-[340px] items-center justify-center select-none">
          <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full drop-shadow-2xl">
            {slots.map((slot, i) => {
              const start = i * segDeg - segDeg / 2 + gapDeg / 2;
              const end = (i + 1) * segDeg - segDeg / 2 - gapDeg / 2;
              const isHov = hovered === i;
              const fill = isHov
                ? 'rgba(255,255,255,0.28)'
                : slot.active
                  ? 'rgba(56,189,248,0.42)'
                  : 'rgba(18,22,28,0.82)';
              const stroke = isHov
                ? 'rgba(255,255,255,0.75)'
                : slot.active
                  ? 'rgba(125,211,252,0.85)'
                  : 'rgba(255,255,255,0.14)';
              return (
                <path
                  key={slot.id}
                  d={wedgePath(cx, cy, rIn, rOut, start, end)}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isHov ? 2 : 1.1}
                  className="transition-colors cursor-pointer"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={slot.onTrigger}
                />
              );
            })}
          </svg>

          {/* Wedge Icons */}
          {slots.map((slot, i) => {
            const [ix, iy] = polar(cx, cy, (rIn + rOut) / 2, i * segDeg);
            const Icon = slot.Icon;
            return (
              <button
                key={`btn-${slot.id}`}
                type="button"
                title={`${slot.label} (${i + 1})`}
                aria-label={slot.label}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={slot.onTrigger}
                style={{ left: `${ix}px`, top: `${iy}px` }}
                className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-white transition-transform cursor-pointer ${
                  hovered === i ? 'scale-110' : ''
                }`}
              >
                <Icon className="h-6 w-6 drop-shadow" />
                <span className="mt-0.5 text-[8px] font-bold opacity-75">{i + 1}</span>
              </button>
            );
          })}

          {/* Center Counter / Page Switcher */}
          <div className="relative z-10 flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border-2 border-white/25 bg-[#12161c]/90 text-white shadow-inner backdrop-blur-md">
            <span className="max-w-[82px] truncate text-center text-[10px] font-extrabold uppercase tracking-wide text-sky-200">
              {activeSlot ? activeSlot.label : tab === 'emote' ? 'Emot' : 'Item'}
            </span>
            {tab === 'emote' ? (
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setHovered(null);
                    setPage((p) => (p + EMOTE_PAGES.length - 1) % EMOTE_PAGES.length);
                  }}
                  aria-label="Halaman emot sebelumnya"
                  className="rounded-full p-0.5 hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-extrabold tabular-nums">
                  {page + 1}/{EMOTE_PAGES.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setHovered(null);
                    setPage((p) => (p + 1) % EMOTE_PAGES.length);
                  }}
                  aria-label="Halaman emot berikutnya"
                  className="rounded-full p-0.5 hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup roda"
                className="mt-1 rounded-full bg-white/10 p-1 hover:bg-white/25 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Minimal hint */}
        <div className="mt-2 flex items-center gap-2 rounded-full border border-white/10 bg-[#12161c]/75 px-3 py-1 text-[10px] font-semibold text-slate-200">
          <span>1–8 Pilih</span>
          <span>·</span>
          <span>Tab Ganti</span>
          <span>·</span>
          <span>Esc Tutup</span>
        </div>
      </div>
    </div>
  );
}
