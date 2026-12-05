import React, { useState, useEffect, useRef } from 'react';
import Matter from 'matter-js';

export interface FolderFloatItem {
  label: string;
  value?: string;
  icon?: React.ReactNode;
}

export interface FolderFloatProps {
  items: (string | FolderFloatItem)[];
  label: string;
  sublabel?: string;
  trigger?: 'hover' | 'click';
  closeOnSelect?: boolean;
  physics?: boolean;
  drift?: number;
  onSelect?: (value: string, index: number) => void;
  folderColor?: string;
  frontColor?: string;
  paperColor?: string;
  itemColor?: string;
  itemTextColor?: string;
  labelColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  spread?: number;
  lift?: number;
  tilt?: number;
  flapAngle?: number;
  restAngle?: number;
  openDuration?: number;
  stagger?: number;
  bounce?: number;
  className?: string;
}

export const FolderFloat: React.FC<FolderFloatProps> = ({
  items,
  label,
  sublabel,
  trigger = 'hover',
  closeOnSelect = true,
  physics = true,
  drift = 0.5,
  onSelect,
  folderColor = '#1E293B',
  frontColor = '#334155',
  paperColor = '#F8FAFC',
  itemColor = '#F8FAFC',
  itemTextColor = '#0F172A',
  labelColor = '#F8FAFC',
  width = 200,
  height = 148,
  radius = 14,
  spread = 180,
  lift = 26,
  tilt = 8,
  flapAngle = 34,
  restAngle = 16,
  openDuration = 520,
  stagger = 45,
  bounce = 0.3,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [offsets, setOffsets] = useState<{ x: number; y: number; angle: number }[]>(
    () => items.map(() => ({ x: 0, y: 0, angle: 0 }))
  );

  const normalizedItems: FolderFloatItem[] = items.map((it) =>
    typeof it === 'string' ? { label: it, value: it } : it
  );

  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<Matter.Body[]>([]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!physics || prefersReducedMotion) return;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 0, scale: 0 },
    });
    engineRef.current = engine;

    const bodies = normalizedItems.map((_, idx) =>
      Matter.Bodies.rectangle(0, 0, 120, 32, {
        frictionAir: 0.08,
        restitution: Math.min(0.9, Math.max(0.1, bounce)),
        label: `card-${idx}`,
      })
    );
    bodiesRef.current = bodies;
    Matter.World.add(engine.world, bodies);

    let rafId = 0;
    let tick = 0;
    const step = () => {
      tick += 0.035;
      Matter.Engine.update(engine, 1000 / 60);

      bodies.forEach((b, idx) => {
        const phase = idx * 1.45;
        const fx = Math.sin(tick + phase) * 0.00018 * drift;
        const fy = Math.cos(tick * 0.85 + phase) * 0.00022 * drift;
        Matter.Body.applyForce(b, b.position, { x: fx, y: fy });
        // Soft spring back toward origin
        Matter.Body.applyForce(b, b.position, {
          x: -b.position.x * 0.0006,
          y: -b.position.y * 0.0006,
        });
      });

      setOffsets(
        bodies.map((b) => ({
          x: Math.max(-6, Math.min(6, b.position.x)),
          y: Math.max(-6, Math.min(6, b.position.y)),
          angle: Math.max(-4, Math.min(4, b.angle * (180 / Math.PI))),
        }))
      );
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engineRef.current = null;
      bodiesRef.current = [];
    };
  }, [physics, drift, bounce, items.length]);

  const handleCardClick = (item: FolderFloatItem, idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(item.value ?? item.label, idx);
    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  const count = normalizedItems.length;
  const maxPop = Math.max(100, spread);

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${className}`}
      style={{ width, paddingTop: isOpen ? lift + 42 : 24 }}
      onMouseEnter={trigger === 'hover' ? () => setIsOpen(true) : undefined}
      onMouseLeave={trigger === 'hover' ? () => setIsOpen(false) : undefined}
      onClick={trigger === 'click' ? () => setIsOpen((v) => !v) : undefined}
    >
      {/* Folder Body */}
      <div
        className="relative cursor-pointer"
        style={{
          width,
          height,
          perspective: 900,
        }}
      >
        {/* Back Folder Tab */}
        <div
          style={{
            position: 'absolute',
            top: -12,
            left: 12,
            width: Math.round(width * 0.42),
            height: 22,
            backgroundColor: folderColor,
            borderTopLeftRadius: Math.max(6, radius - 4),
            borderTopRightRadius: Math.max(8, radius - 2),
          }}
        />

        {/* Back Folder Plate */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: folderColor,
            borderRadius: radius,
            boxShadow: '0 14px 32px rgba(2, 6, 23, 0.25)',
          }}
        />

        {/* Inner Paper Sheet */}
        <div
          style={{
            position: 'absolute',
            left: 10,
            right: 10,
            top: 8,
            bottom: 14,
            backgroundColor: paperColor,
            borderRadius: Math.max(6, radius - 4),
            opacity: 0.9,
            transform: isOpen ? 'translateY(-8px)' : 'translateY(0px)',
            transition: `transform ${openDuration}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
          }}
        />

        {/* Floating Interactive Document Items */}
        {normalizedItems.map((item, idx) => {
          const centerRatio = count > 1 ? idx / (count - 1) - 0.5 : 0;
          const xPop = centerRatio * maxPop * 0.55;
          const yPop = -(lift + 28 + (1 - Math.abs(centerRatio) * 1.3) * 18);
          const rotPop = centerRatio * tilt * 2.1;
          const phys = offsets[idx] || { x: 0, y: 0, angle: 0 };

          return (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onClick={(e) => handleCardClick(item, idx, e)}
              className="absolute left-1/2 top-4 flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold shadow-lg border border-slate-200/80 whitespace-nowrap cursor-pointer hover:scale-105"
              style={{
                backgroundColor: itemColor,
                color: itemTextColor,
                borderRadius: Math.max(8, radius - 4),
                zIndex: isOpen ? 30 + idx : 5 + idx,
                opacity: isOpen ? 1 : 0,
                pointerEvents: isOpen ? 'auto' : 'none',
                transform: isOpen
                  ? `translate(calc(-50% + ${xPop + phys.x}px), ${yPop + phys.y}px) rotate(${rotPop + phys.angle}deg) scale(1)`
                  : 'translate(-50%, 6px) rotate(0deg) scale(0.82)',
                transition: `transform ${openDuration}ms cubic-bezier(0.34, ${1 + bounce}, 0.64, 1) ${idx * stagger}ms, opacity 220ms ease ${idx * stagger}ms`,
              }}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span className="truncate max-w-[130px]">{item.label}</span>
            </button>
          );
        })}

        {/* Front Folder Flap */}
        <div
          className="absolute inset-0 flex flex-col justify-end p-4 border border-white/10"
          style={{
            backgroundColor: frontColor,
            borderRadius: radius,
            transformOrigin: 'bottom center',
            transform: `rotateX(${isOpen ? flapAngle : restAngle}deg)`,
            transition: `transform ${openDuration}ms cubic-bezier(0.34, ${1 + bounce}, 0.64, 1)`,
            zIndex: 20,
            boxShadow: isOpen
              ? '0 20px 35px rgba(2, 6, 23, 0.35)'
              : '0 8px 20px rgba(2, 6, 23, 0.2)',
          }}
        >
          <div className="text-left">
            <div
              className="text-sm font-bold leading-tight truncate"
              style={{ color: labelColor }}
            >
              {label}
            </div>
            {sublabel && (
              <div
                className="text-[11px] opacity-75 mt-0.5 truncate"
                style={{ color: labelColor }}
              >
                {sublabel}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FolderFloat;
