import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUp, Eye, Smile } from 'lucide-react';
import type { ExplorerCameraView } from '../game/explorer';

interface MobileExplorerControlsProps {
  cameraView: ExplorerCameraView;
  onMove: (ix: number, iz: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onJump: () => void;
  onCrouchOrDive: () => void;
  onOpenWheel: () => void;
  onCyclePov: () => void;
}

export default function MobileExplorerControls({
  cameraView,
  onMove,
  onLookDelta,
  onJump,
  onCrouchOrDive,
  onOpenWheel,
  onCyclePov,
}: MobileExplorerControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const lookPtrRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const joyPtrRef = useRef<number | null>(null);
  const onMoveRef = useRef(onMove);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxR = 34;

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    return () => {
      joyPtrRef.current = null;
      lookPtrRef.current = null;
      onMoveRef.current(0, 0);
    };
  }, []);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, -dy / maxR);
  };

  const resetStick = () => {
    joyPtrRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 md:hidden">
      {/* Right-side invisible touch-look area for FPP / TPP */}
      {cameraView !== 'orbit' && (
        <div
          aria-hidden="true"
          className="pointer-events-auto absolute top-[84px] right-0 bottom-[132px] left-1/2 touch-none"
          onPointerDown={(e) => {
            if (lookPtrRef.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            lookPtrRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!lookPtrRef.current || lookPtrRef.current.id !== e.pointerId) return;
            const dx = e.clientX - lookPtrRef.current.x;
            const dy = e.clientY - lookPtrRef.current.y;
            lookPtrRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            onLookDelta(dx * 1.4, dy * 1.4);
          }}
          onPointerUp={() => {
            lookPtrRef.current = null;
          }}
          onPointerCancel={() => {
            lookPtrRef.current = null;
          }}
        />
      )}

      {/* Virtual Joystick (bottom-left above icon rail) */}
      <div
        ref={padRef}
        aria-label="Joystick Gerak"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          joyPtrRef.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (joyPtrRef.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        className="pointer-events-auto absolute bottom-[76px] left-4 flex h-[96px] w-[96px] touch-none items-center justify-center rounded-full border border-white/25 bg-slate-950/45 shadow-lg backdrop-blur-sm"
      >
        <div
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          className="h-10 w-10 rounded-full border border-white/40 bg-white/30 shadow-md backdrop-blur-sm"
        />
      </div>

      {/* Touch Action Buttons (bottom-right above utility rail) */}
      <div className="pointer-events-auto absolute right-4 bottom-[76px] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCyclePov}
          title="Ganti Kamera POV"
          aria-label="Ganti POV"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/55 text-white shadow-lg backdrop-blur-sm active:scale-95"
        >
          <Eye className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onOpenWheel}
          title="Buka Roda Emot & Item"
          aria-label="Roda Emot"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-300/40 bg-sky-600/75 text-white shadow-lg backdrop-blur-sm active:scale-95"
        >
          <Smile className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onCrouchOrDive}
          title="Jongkok / Menyelam"
          aria-label="Jongkok atau Selam"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/55 text-white shadow-lg backdrop-blur-sm active:scale-95"
        >
          <ArrowDownToLine className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onJump}
          title="Lompat"
          aria-label="Lompat"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/70 text-white shadow-lg backdrop-blur-sm active:scale-95"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
