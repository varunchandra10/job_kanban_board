import React from 'react';
import { motion } from 'motion/react';

interface AlarmClockCheckIconProps {
  size?: number;
  className?: string;
}

export const AlarmClockCheckIcon: React.FC<AlarmClockCheckIconProps> = ({
  size = 16,
  className = '',
}) => {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      initial={{ rotate: 0, scale: 0.9 }}
      animate={{
        rotate: [0, -12, 12, -9, 9, -4, 4, 0],
        scale: [0.9, 1.08, 1],
      }}
      transition={{
        duration: 0.75,
        ease: 'easeInOut',
        repeat: 2,
        repeatDelay: 0.8,
      }}
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M5 3 2 6" />
      <path d="m22 6-3-3" />
      <path d="M6.38 18.7 4 21" />
      <path d="M17.64 18.67 20 21" />
      <motion.path
        d="m9 13 2 2 4-4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.15, ease: 'easeOut' }}
      />
    </motion.svg>
  );
};
