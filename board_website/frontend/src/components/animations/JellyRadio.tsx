import React, { useState, useId } from 'react';
import { motion } from 'motion/react';

export interface JellyRadioItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  disabled?: boolean;
}

export interface JellyRadioProps {
  items: JellyRadioItem[] | 'levels';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, index: number) => void;
  chipColor?: string;
  activeColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: 'sm' | 'md' | 'lg';
  gap?: number;
  radius?: number;
  swell?: number;
  barge?: number;
  shrink?: number;
  jelly?: number;
  bounce?: number;
  stagger?: number;
  stiffness?: number;
  disabled?: boolean;
  className?: string;
}

const LEVEL_ITEMS: JellyRadioItem[] = [
  { value: 'Easy', label: 'Easy' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Hard', label: 'Hard' },
];

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-2.5 py-1 text-[11px]',
  md: 'px-3.5 py-1.5 text-xs',
  lg: 'px-4 py-2 text-sm',
};

export const JellyRadio: React.FC<JellyRadioProps> = ({
  items,
  value,
  defaultValue,
  onChange,
  chipColor,
  activeColor,
  textColor,
  activeTextColor,
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  className = '',
}) => {
  const resolvedItems = items === 'levels' ? LEVEL_ITEMS : items;
  const [internalVal, setInternalVal] = useState<string>(
    defaultValue ?? resolvedItems[0]?.value ?? ''
  );
  const selectedValue = value !== undefined ? value : internalVal;
  const groupId = useId();
  const activeIdx = resolvedItems.findIndex((i) => i.value === selectedValue);

  const damping = Math.max(10, Math.round(32 * (1 - Math.min(0.85, bounce))));

  const handleSelect = (item: JellyRadioItem, idx: number) => {
    if (disabled || item.disabled) return;
    if (value === undefined) setInternalVal(item.value);
    onChange?.(item.value, idx);
  };

  return (
    <div
      role="radiogroup"
      className={`inline-flex flex-wrap items-center ${className}`}
      style={{ gap }}
    >
      {resolvedItems.map((item, idx) => {
        const isActive = item.value === selectedValue;
        const isDisabled = disabled || Boolean(item.disabled);
        const dist = activeIdx >= 0 ? idx - activeIdx : 0;
        const nudgeX =
          !isActive && activeIdx >= 0 && Math.abs(dist) === 1
            ? Math.sign(dist) * (barge * 0.35)
            : 0;

        return (
          <motion.button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={isDisabled}
            onClick={() => handleSelect(item, idx)}
            initial={false}
            animate={{
              x: nudgeX,
              scale: isActive ? 1 + swell * 0.14 : 1,
            }}
            whileHover={
              isDisabled
                ? undefined
                : {
                    scale: isActive ? 1 + swell * 0.16 : 1 + swell * 0.08,
                  }
            }
            whileTap={
              isDisabled
                ? undefined
                : {
                    scaleX: 1 + shrink * jelly * 0.8,
                    scaleY: 1 - shrink * jelly * 1.1,
                  }
            }
            transition={{
              type: 'spring',
              stiffness,
              damping,
              delay: Math.abs(dist) * (stagger / 1000),
            }}
            className={`relative inline-flex items-center justify-center gap-1.5 font-semibold select-none transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${
              !chipColor && !isActive
                ? 'bg-slate-100 hover:bg-slate-200/80 dark:bg-white/5 dark:hover:bg-white/10'
                : ''
            } ${
              !textColor && !isActive
                ? 'text-slate-600 dark:text-slate-300'
                : ''
            } ${
              !activeTextColor && isActive
                ? 'text-white dark:text-slate-950'
                : ''
            }`}
            style={{
              borderRadius: radius,
              backgroundColor: isActive ? undefined : chipColor,
              color: isActive ? activeTextColor : textColor,
            }}
          >
            {isActive && (
              <motion.span
                layoutId={`jelly-pill-${groupId}`}
                transition={{
                  type: 'spring',
                  stiffness,
                  damping,
                }}
                className={`absolute inset-0 z-0 shadow-sm ${
                  !activeColor
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-sky-400 dark:to-indigo-400'
                    : ''
                }`}
                style={{
                  borderRadius: radius,
                  backgroundColor: activeColor,
                }}
              />
            )}

            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-current'
                      : 'bg-slate-200/80 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default JellyRadio;
