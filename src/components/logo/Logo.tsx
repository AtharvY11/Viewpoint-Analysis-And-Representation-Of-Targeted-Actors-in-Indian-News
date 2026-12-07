import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface LogoProps {
  variant?: 'mark' | 'full' | 'mono';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animate?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  size = 'md',
  className = '',
  animate = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const enableAnimation = animate && !shouldReduceMotion;

  // Scale map
  const dimensions = {
    sm: { mark: { w: 32, h: 32 }, full: { w: 160, h: 40 }, mono: { w: 160, h: 40 } },
    md: { mark: { w: 48, h: 48 }, full: { w: 220, h: 55 }, mono: { w: 220, h: 55 } },
    lg: { mark: { w: 72, h: 72 }, full: { w: 300, h: 75 }, mono: { w: 300, h: 75 } },
  }[size][variant];

  const strokeTransition = enableAnimation
    ? { duration: 1.2, ease: "easeOut" as const }
    : { duration: 0 };

  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 120 120"
        width={dimensions.w}
        height={dimensions.h}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`inline-block select-none ${className}`}
        role="img"
        aria-label="VARTA Logo Mark"
      >
        <defs>
          <clipPath id="markBubbleClip">
            <path d="M 26 18 H 94 A 18 18 0 0 1 112 36 V 76 A 18 18 0 0 1 94 94 H 52 L 32 108 V 94 H 26 A 18 18 0 0 1 8 76 V 36 A 18 18 0 0 1 26 18 Z" />
          </clipPath>
        </defs>

        {/* Polarity split fills: Left Sage, Right Paper */}
        <g clipPath="url(#markBubbleClip)">
          <rect x="0" y="0" width="60" height="120" fill="#A9B887" />
          <rect x="60" y="0" width="60" height="120" fill="#E8E9DF" />
        </g>

        {/* Bubble outline */}
        <motion.path
          d="M 26 18 H 94 A 18 18 0 0 1 112 36 V 76 A 18 18 0 0 1 94 94 H 52 L 32 108 V 94 H 26 A 18 18 0 0 1 8 76 V 36 A 18 18 0 0 1 26 18 Z"
          stroke="#2E3D28"
          strokeWidth="4.5"
          strokeLinejoin="round"
          initial={enableAnimation ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={strokeTransition}
        />

        {/* Devanagari letter 'व' */}
        <rect x="42" y="36" width="38" height="5.5" rx="2" fill="#2E3D28" />
        <rect x="72" y="36" width="6" height="40" rx="2" fill="#2E3D28" />
        <motion.path
          d="M 73 57 C 73 47, 46 47, 46 57 C 46 67, 73 67, 73 57 Z"
          stroke="#2E3D28"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
          initial={enableAnimation ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ ...strokeTransition, delay: enableAnimation ? 0.2 : 0 }}
        />

        {/* 5-tuple nodes headline rule */}
        <line x1="38" y1="84" x2="82" y2="84" stroke="#2E3D28" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="38" cy="84" r="3" fill="#2E3D28" />
        <circle cx="49" cy="84" r="3" fill="#2E3D28" />
        <circle cx="60" cy="84" r="3" fill="#2E3D28" />
        <circle cx="71" cy="84" r="3" fill="#2E3D28" />
        <circle cx="82" cy="84" r="3" fill="#2E3D28" />
      </svg>
    );
  }

  if (variant === 'mono') {
    return (
      <svg
        viewBox="0 0 320 80"
        width={dimensions.w}
        height={dimensions.h}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`inline-block select-none ${className}`}
        role="img"
        aria-label="VARTA Logo Monochrome"
      >
        <motion.path
          d="M 17 12 H 58 A 12 12 0 0 1 70 24 V 50 A 12 12 0 0 1 58 62 H 34 L 21 71 V 62 H 17 A 12 12 0 0 1 5 50 V 24 A 12 12 0 0 1 17 12 Z"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          initial={enableAnimation ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={strokeTransition}
        />
        <rect x="26" y="24" width="24" height="3.5" rx="1.5" fill="currentColor" />
        <rect x="45" y="24" width="3.8" height="25" rx="1.5" fill="currentColor" />
        <path
          d="M 45 37 C 45 30, 28 30, 28 37 C 28 44, 45 44, 45 37 Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <line x1="24" y1="55" x2="52" y2="55" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="24" cy="55" r="2" fill="currentColor" />
        <circle cx="31" cy="55" r="2" fill="currentColor" />
        <circle cx="38" cy="55" r="2" fill="currentColor" />
        <circle cx="45" cy="55" r="2" fill="currentColor" />
        <circle cx="52" cy="55" r="2" fill="currentColor" />

        <text x="86" y="44" fontFamily="'Fraunces', Georgia, serif" fontSize="34" fontWeight="800" fill="currentColor" letterSpacing="1.5">
          VARTA
        </text>
        <text x="88" y="63" fontFamily="'Noto Sans Devanagari', sans-serif" fontSize="14" fontWeight="600" fill="currentColor" opacity="0.85" letterSpacing="3.5">
          वार्ता
        </text>
      </svg>
    );
  }

  // Variant === 'full' (Default)
  return (
    <svg
      viewBox="0 0 320 80"
      width={dimensions.w}
      height={dimensions.h}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block select-none ${className}`}
      role="img"
      aria-label="VARTA | वार्ता Full Logo"
    >
      <defs>
        <clipPath id="fullLogoClip">
          <path d="M 17 12 H 58 A 12 12 0 0 1 70 24 V 50 A 12 12 0 0 1 58 62 H 34 L 21 71 V 62 H 17 A 12 12 0 0 1 5 50 V 24 A 12 12 0 0 1 17 12 Z" />
        </clipPath>
      </defs>

      {/* Mark with Sage & Paper fill */}
      <g clipPath="url(#fullLogoClip)">
        <rect x="0" y="0" width="38" height="80" fill="#A9B887" />
        <rect x="38" y="0" width="38" height="80" fill="#E8E9DF" />
      </g>

      <motion.path
        d="M 17 12 H 58 A 12 12 0 0 1 70 24 V 50 A 12 12 0 0 1 58 62 H 34 L 21 71 V 62 H 17 A 12 12 0 0 1 5 50 V 24 A 12 12 0 0 1 17 12 Z"
        stroke="#2E3D28"
        strokeWidth="3"
        strokeLinejoin="round"
        initial={enableAnimation ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={strokeTransition}
      />

      <rect x="26" y="24" width="24" height="3.5" rx="1.5" fill="#2E3D28" />
      <rect x="45" y="24" width="3.8" height="25" rx="1.5" fill="#2E3D28" />
      <motion.path
        d="M 45 37 C 45 30, 28 30, 28 37 C 28 44, 45 44, 45 37 Z"
        stroke="#2E3D28"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        initial={enableAnimation ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ ...strokeTransition, delay: enableAnimation ? 0.2 : 0 }}
      />

      <line x1="24" y1="55" x2="52" y2="55" stroke="#2E3D28" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="24" cy="55" r="2" fill="#2E3D28" />
      <circle cx="31" cy="55" r="2" fill="#2E3D28" />
      <circle cx="38" cy="55" r="2" fill="#2E3D28" />
      <circle cx="45" cy="55" r="2" fill="#2E3D28" />
      <circle cx="52" cy="55" r="2" fill="#2E3D28" />

      {/* Wordmark */}
      <text x="86" y="44" fontFamily="'Fraunces', Georgia, serif" fontSize="34" fontWeight="800" fill="#2E3D28" letterSpacing="1.5">
        VARTA
      </text>
      <text x="88" y="63" fontFamily="'Noto Sans Devanagari', sans-serif" fontSize="14" fontWeight="600" fill="#2E3D28" opacity="0.85" letterSpacing="3.5">
        वार्ता
      </text>
    </svg>
  );
};
