import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUp, Eye, Smile } from 'lucide-react';
import type { ExplorerCameraView } from '../game/explorer';
import type { TimeOfDay } from '../game/types';
import { getCoastalTheme } from '../game/uiTheme';

interface MobileExplorerControlsProps {
  cameraView: ExplorerCameraView;
  timeOfDay?: TimeOfDay;
  onMove: (ix: number, iz: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onJump: () => void;
  onCrouchOrDive: () => void;
  onOpenWheel: () => void;
  onCyclePov: () => void;
}

export default function MobileExplorerControls({
  cameraView,
  timeOfDay = 'noon',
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
  const maxR = 32;
  const theme = getCoastalTheme(timeOfDay);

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

  const btnStyle = {
    backgroundColor: theme.surfaceBg,
    borderColor: theme.surfaceBorder,
    boxShadow: theme.surfaceShadow,
    color: theme.ink,
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 md:hidden">
      {cameraView !== 'orbit' && (
        <div
          aria-hidden="true"
          className="pointer-events-auto absolute top-[64px] right-0 bottom-[132px] left-1/2 touch-none"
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

      {/* Virtual Joystick */}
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
        className="pointer-events-auto absolute bottom-[120px] left-4 flex h-[88px] w-[88px] touch-none items-center justify-center rounded-full border"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.surfaceBorder,
          boxShadow: theme.surfaceShadow,
        }}
      >
        <div
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
            backgroundColor: theme.accentBg,
            opacity: 0.85,
          }}
          className="h-9 w-9 rounded-full shadow-sm"
        />
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto absolute right-4 bottom-[120px] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCyclePov}
          title="Ganti POV"
          aria-label="Ganti POV"
          className="flex h-11 w-11 items-center justify-center rounded-full border active:scale-95"
          style={btnStyle}
        >
          <Eye className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onOpenWheel}
          title="Ekspresi"
          aria-label="Ekspresi"
          className="flex h-11 w-11 items-center justify-center rounded-full border active:scale-95"
          style={{
            backgroundColor: theme.accentBg,
            borderColor: theme.surfaceBorder,
            boxShadow: theme.surfaceShadow,
            color: theme.accentText,
          }}
        >
          <Smile className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onCrouchOrDive}
          title="Jongkok / Selam"
          aria-label="Jongkok atau Selam"
          className="flex h-11 w-11 items-center justify-center rounded-full border active:scale-95"
          style={btnStyle}
        >
          <ArrowDownToLine className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={onJump}
          title="Lompat"
          aria-label="Lompat"
          className="flex h-11 w-11 items-center justify-center rounded-full border active:scale-95"
          style={btnStyle}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
