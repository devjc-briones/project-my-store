import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

/* ── Magic UI BorderBeam (theme-reactive border light tracer) ─────────────── */

interface FlagshipBorderBeamProps {
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom: string;
  colorTo: string;
  borderRadiusPx?: number;
  borderWidth?: number;
  reverse?: boolean;
}

export function FlagshipBorderBeam({
  size = 96,
  duration = 7,
  delay = 0,
  colorFrom,
  colorTo,
  borderRadiusPx = 16,
  borderWidth = 1.5,
  reverse = false,
}: FlagshipBorderBeamProps) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        borderWidth: `${borderWidth}px`,
        borderStyle: 'solid',
        borderColor: 'transparent',
        WebkitMask:
          'linear-gradient(transparent, transparent), linear-gradient(#000, #000)',
        mask: 'linear-gradient(transparent, transparent), linear-gradient(#000, #000)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'intersect',
        WebkitMaskClip: 'padding-box, border-box',
        maskClip: 'padding-box, border-box',
      }}
    >
      <div
        className={`flagship-border-beam absolute aspect-square ${
          reverse ? 'flagship-border-beam-reverse' : ''
        }`}
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${Math.max(0, borderRadiusPx)}px)`,
            background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
            '--beam-duration': `${duration}s`,
            '--beam-delay': `${delay}s`,
          } as React.CSSProperties
        }
      />
    </div>
  );
}

/* ── Magic UI MagicCard (zero-rerender cursor spotlight + machined bevel) ─── */

interface FlagshipMagicCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  spotlightColor: string;
  spotlightSize?: number;
  spotlightOpacity?: number;
  isDark?: boolean;
}

export function FlagshipMagicCard({
  children,
  className = '',
  style,
  spotlightColor,
  spotlightSize = 240,
  spotlightOpacity = 0.12,
  isDark = false,
}: FlagshipMagicCardProps) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-spotlightSize);
  const mouseY = useMotionValue(-spotlightSize);

  const resetPointer = useCallback(() => {
    mouseX.set(-spotlightSize);
    mouseY.set(-spotlightSize);
  }, [mouseX, mouseY, spotlightSize]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReduced) return;
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY, prefersReduced]
  );

  const spotlightBg = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className={`group relative overflow-hidden ${className}`}
      style={{
        ...style,
        boxShadow: isDark
          ? '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 0 0 1px rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(2,6,23,0.65)'
          : '0 1px 0 0 rgba(255,255,255,0.85) inset, 0 1px 2px rgba(15,23,42,0.04), 0 8px 20px -14px rgba(15,23,42,0.12)',
      }}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: spotlightBg,
            opacity: spotlightOpacity,
          }}
        />
      )}
      <div className="relative z-20 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}

/* ── Magic UI BlurFade (smooth blur + compositor slide reveal) ────────────── */

interface FlagshipBlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  offset?: number;
}

export function FlagshipBlurFade({
  children,
  className = '',
  delay = 0,
  duration = 0.42,
  offset = 8,
}: FlagshipBlurFadeProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-24px' });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: offset, filter: 'blur(5px)' }}
      animate={
        isInView
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y: offset, filter: 'blur(5px)' }
      }
      transition={{
        delay: 0.03 + delay,
        duration,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Magic UI NumberTicker (spring-interpolated tabular counter) ──────────── */

interface FlagshipNumberTickerProps {
  value: number;
  className?: string;
  style?: React.CSSProperties;
}

export function FlagshipNumberTicker({
  value,
  className = '',
  style,
}: FlagshipNumberTickerProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '0px' });
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 36,
    stiffness: 160,
  });

  useEffect(() => {
    if (prefersReduced) {
      if (ref.current) {
        ref.current.textContent = Intl.NumberFormat('en-US').format(value);
      }
      return;
    }
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, motionValue, prefersReduced, value]);

  useEffect(() => {
    if (prefersReduced) return;
    return springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = Intl.NumberFormat('en-US').format(Math.round(latest));
      }
    });
  }, [prefersReduced, springValue]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} style={style}>
      {Intl.NumberFormat('en-US').format(value)}
    </span>
  );
}

/* ── Magic UI ShimmerButton + Cult UI Tactile Press ───────────────────────── */

interface FlagshipShimmerCtaProps {
  href: string;
  label: string;
  backgroundColor: string;
  textColor: string;
  shimmerColor?: string;
  radiusClass: string;
  icon?: React.ReactNode;
}

export function FlagshipShimmerCta({
  href,
  label,
  backgroundColor,
  textColor,
  shimmerColor = 'rgba(255,255,255,0.65)',
  radiusClass,
  icon,
}: FlagshipShimmerCtaProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.a
      href={href}
      whileHover={prefersReduced ? undefined : { scale: 1.015, y: -1 }}
      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 420, damping: 16 }}
      style={
        {
          '--spread': '90deg',
          '--shimmer-color': shimmerColor,
          '--speed': '3.2s',
          '--cut': '1.5px',
          backgroundColor,
          color: textColor,
        } as React.CSSProperties
      }
      className={`group relative z-0 inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 overflow-hidden text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer border border-white/15 shadow-[inset_0_-2px_0_rgba(0,0,0,0.22),0_4px_14px_-4px_rgba(15,23,42,0.28)] ${radiusClass}`}
    >
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-30 blur-[2px] overflow-visible @container-[size]"
        >
          <span className="flagship-shimmer-slide absolute inset-0 aspect-square h-[100cqh] block">
            <span
              className="flagship-spin-around absolute -inset-full w-auto block"
              style={{
                background:
                  'conic-gradient(from calc(270deg - (var(--spread) * 0.5)), transparent 0, var(--shimmer-color) var(--spread), transparent var(--spread))',
              }}
            />
          </span>
        </span>
      )}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[1.5px] -z-20 ${radiusClass}`}
        style={{ backgroundColor }}
      />
      <span className="relative z-10">{label}</span>
      {icon && (
        <span className="relative z-10 transition-transform duration-200 group-hover:translate-x-0.5">
          {icon}
        </span>
      )}
    </motion.a>
  );
}

/* ── Magic UI AnimatedBeam (dynamic SVG node connector) ───────────────────── */

interface FlagshipAnimatedBeamProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  fromRef: React.RefObject<HTMLDivElement | null>;
  toRef: React.RefObject<HTMLDivElement | null>;
  pathColor: string;
  gradientStartColor: string;
  gradientStopColor: string;
  curvature?: number;
  duration?: number;
  delay?: number;
  reverse?: boolean;
}

export function FlagshipAnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  pathColor,
  gradientStartColor,
  gradientStopColor,
  curvature = -22,
  duration = 3.8,
  delay = 0,
  reverse = false,
}: FlagshipAnimatedBeamProps) {
  const prefersReduced = useReducedMotion();
  const id = useId();
  const [pathD, setPathD] = useState('');
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updatePath = () => {
      if (!containerRef.current || !fromRef.current || !toRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const rectA = fromRef.current.getBoundingClientRect();
      const rectB = toRef.current.getBoundingClientRect();

      setSvgDimensions({
        width: containerRect.width,
        height: containerRect.height,
      });

      const startX = rectA.left - containerRect.left + rectA.width / 2;
      const startY = rectA.top - containerRect.top + rectA.height / 2;
      const endX = rectB.left - containerRect.left + rectB.width / 2;
      const endY = rectB.top - containerRect.top + rectB.height / 2;
      const controlY = (startY + endY) / 2 + curvature;
      setPathD(`M ${startX},${startY} Q ${(startX + endX) / 2},${controlY} ${endX},${endY}`);
    };

    const observer = new ResizeObserver(updatePath);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    updatePath();
    return () => observer.disconnect();
  }, [containerRef, fromRef, toRef, curvature]);

  if (!pathD || svgDimensions.width === 0) return null;

  const span = svgDimensions.width;
  const x1Values = reverse ? `${span * 1.1};${-span * 0.25}` : `${-span * 0.15};${span * 1.2}`;
  const x2Values = reverse ? `${span * 1.25};${-span * 0.1}` : `${-span * 0.3};${span * 1.05}`;

  return (
    <svg
      aria-hidden="true"
      fill="none"
      width={svgDimensions.width}
      height={svgDimensions.height}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
      className="pointer-events-none absolute top-0 left-0 z-0"
    >
      <path
        d={pathD}
        stroke={pathColor}
        strokeWidth={1.5}
        strokeOpacity={0.32}
        strokeLinecap="round"
      />
      {!prefersReduced && (
        <>
          <path
            d={pathD}
            stroke={`url(#${id})`}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              x1={reverse ? span * 1.1 : -span * 0.15}
              x2={reverse ? span * 1.25 : -span * 0.3}
              y1={0}
              y2={0}
            >
              <animate
                attributeName="x1"
                values={x1Values}
                dur={`${duration}s`}
                begin={`${delay}s`}
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;1"
                keySplines="0.16 1 0.3 1"
              />
              <animate
                attributeName="x2"
                values={x2Values}
                dur={`${duration}s`}
                begin={`${delay}s`}
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;1"
                keySplines="0.16 1 0.3 1"
              />
              <stop stopColor={gradientStartColor} stopOpacity="0" />
              <stop stopColor={gradientStartColor} />
              <stop offset="40%" stopColor={gradientStopColor} />
              <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0" />
            </linearGradient>
          </defs>
        </>
      )}
    </svg>
  );
}

/* ── Magic UI Marquee (precision hardware capability strip) ───────────────── */

interface FlagshipSpecMarqueeProps {
  items: string[];
  textColor: string;
  accentColor: string;
  borderColor: string;
  backgroundColor: string;
}

export function FlagshipSpecMarquee({
  items,
  textColor,
  accentColor,
  borderColor,
  backgroundColor,
}: FlagshipSpecMarqueeProps) {
  return (
    <div
      className="flagship-marquee-group relative flex overflow-hidden border-y py-2.5 select-none"
      style={
        {
          '--duration': '32s',
          '--gap': '2rem',
          borderColor,
          backgroundColor,
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          maskImage:
            'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        } as React.CSSProperties
      }
    >
      {[0, 1, 2].map((trackIdx) => (
        <div
          key={trackIdx}
          aria-hidden={trackIdx > 0 ? true : undefined}
          className="flagship-marquee-track flex shrink-0 items-center gap-8 pr-8"
        >
          {items.map((label, itemIdx) => (
            <div key={`${trackIdx}-${itemIdx}`} className="flex items-center gap-8 whitespace-nowrap">
              <span
                className="font-mono text-[11px] font-medium tracking-wider uppercase"
                style={{ color: textColor }}
              >
                {label}
              </span>
              <span
                aria-hidden="true"
                className="text-xs font-bold"
                style={{ color: accentColor }}
              >
                &bull;
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

