---
name: magicui-motion
description: >
  UI motion primitives, Tailwind CSS v4 @theme keyframes, SVG connection beams,
  cursor spotlights, marquees, and kinetic typography patterns derived from
  magicuidesign/magicui. Use when building high-impact hero sections, feature
  showcases, integration diagrams, animated metrics, or micro-celebrations in
  React + Tailwind CSS v4 + Motion.
---

# Magic UI Motion & Visual Primitives

Reusable component architectures, CSS `@theme` keyframe recipes, and Motion
patterns extracted from `magicuidesign/magicui`. Pair with `frontend-design`
restraint: limit to 1–2 focal motion moments per viewport and always honor
`prefers-reduced-motion`.

---

## 1. Tailwind CSS v4 `@theme` Keyframes & Animation Tokens

In Tailwind CSS v4 (`@import "tailwindcss";`), declare custom animation tokens
and `@keyframes` inside `@theme inline` in the global stylesheet (`src/index.css`
or `app/globals.css`). Never rely on legacy `tailwind.config.js` plugins.

```css
@theme inline {
  --animate-marquee: marquee var(--duration, 40s) infinite linear;
  --animate-marquee-vertical: marquee-vertical var(--duration, 40s) infinite linear;
  --animate-shimmer-slide: shimmer-slide var(--speed, 3s) ease-in-out infinite alternate;
  --animate-spin-around: spin-around calc(var(--speed, 3s) * 2) infinite linear;
  --animate-orbit: orbit calc(var(--duration, 20) * 1s) linear infinite;
  --animate-shiny-text: shiny-text 8s infinite;
  --animate-shine: shine var(--duration, 14s) infinite linear;
  --animate-aurora: aurora 8s ease-in-out infinite alternate;
  --animate-gradient: gradient 8s linear infinite;
  --animate-ripple: ripple var(--duration, 2s) ease calc(var(--i, 0) * 0.2s) infinite;
  --animate-pulse-ripple: pulse-ripple var(--duration, 1.5s) cubic-bezier(0.16, 1, 0.3, 1) infinite;
  --animate-blink-cursor: blink-cursor 1.2s step-end infinite;

  @keyframes marquee {
    from { transform: translateX(0); }
    to { transform: translateX(calc(-100% - var(--gap))); }
  }

  @keyframes marquee-vertical {
    from { transform: translateY(0); }
    to { transform: translateY(calc(-100% - var(--gap))); }
  }

  @keyframes shimmer-slide {
    to { transform: translate(calc(100cqw - 100%), 0); }
  }

  @keyframes spin-around {
    0% { transform: translateZ(0) rotate(0); }
    15%, 35% { transform: translateZ(0) rotate(90deg); }
    65%, 85% { transform: translateZ(0) rotate(270deg); }
    100% { transform: translateZ(0) rotate(360deg); }
  }

  @keyframes orbit {
    0% {
      transform: rotate(calc(var(--angle) * 1deg))
        translateY(calc(var(--radius) * 1px))
        rotate(calc(var(--angle) * -1deg));
    }
    100% {
      transform: rotate(calc(var(--angle) * 1deg + 360deg))
        translateY(calc(var(--radius) * 1px))
        rotate(calc((var(--angle) * -1deg) - 360deg));
    }
  }

  @keyframes shiny-text {
    0%, 90%, 100% { background-position: calc(-100% - var(--shiny-width)) 0; }
    30%, 60% { background-position: calc(100% + var(--shiny-width)) 0; }
  }

  @keyframes shine {
    0% { background-position: 0% 0%; }
    50% { background-position: 100% 100%; }
    to { background-position: 0% 0%; }
  }
}
```

---

## 2. Core Component Blueprints

### A. `BorderBeam` (CSS `offset-path` Light Tracer)
- **Use case**: Highlighting one primary pricing card, active payment/checkout panel, or hero preview frame without heavy box-shadows.
- **Mechanism**:
  1. Wrapper uses `pointer-events-none absolute inset-0 rounded-[inherit]` with `border-transparent` and CSS mask compositing (`mask-intersect [mask-clip:padding-box,border-box]`) so only the border track is visible.
  2. Inner `motion.div` sets `offsetPath: \`rect(0 auto auto 0 round \${size}px)\`` and animates `offsetDistance` linearly from `${initialOffset}%` to `${100 + initialOffset}%` (or reversed).
  3. Gradient background: `bg-linear-to-l from-(--color-from) via-(--color-to) to-transparent`.
- **Rule**: Reserve for at most ONE focal element per view; avoid putting beams on every card in a grid.

### B. `AnimatedBeam` (Dynamic SVG Node-to-Node Flows)
- **Use case**: Integration diagrams, payment flow visualizers, architecture graphs connecting DOM nodes (`containerRef`, `fromRef`, `toRef`).
- **Mechanism**:
  1. `ResizeObserver` on `containerRef` measures `containerRect`, `rectA`, `rectB` via `getBoundingClientRect()`.
  2. Computes quadratic Bézier curve:
     `M ${startX},${startY} Q ${(startX + endX) / 2},${startY - curvature} ${endX},${endY}`
  3. Renders two SVG `<path>` layers: a subtle static track (`pathOpacity = 0.2`) and an animated stroke referencing `<motion.linearGradient id={useId()} gradientUnits="userSpaceOnUse">`.
  4. Gradient coordinates sweep (`x1: ["10%", "110%"]`, `x2: ["0%", "100%"]`) with easeOutExpo `[0.16, 1, 0.3, 1]`.

### C. `MagicCard` (Cursor Spotlight & Damped Orb)
- **Two modes**:
  - `"gradient"`: Tracks `mouseX`/`mouseY` via `useMotionValue(-gradientSize)` and renders `useMotionTemplate\`radial-gradient(\${gradientSize}px circle at \${mouseX}px \${mouseY}px, ...)\`` on both border highlight and inner surface. Reset to `-gradientSize` on pointer leave.
  - `"orb"`: Feeds `mouseX`/`mouseY` through `useSpring(..., { stiffness: 250, damping: 30, mass: 0.6 })` and animates a GPU-composited blurred orb (`translateX: "-50%"`, `translateY: "-50%"`, `willChange: "transform, opacity"`).
- **Important**: Ensure card text remains legible (`relative z-40`) and spotlight opacity never washes out contrast.

### D. `Marquee` (Seamless Infinite Track)
- **Mechanism**: Outer container sets `--duration: 40s` and `--gap: 1rem` (`flex overflow-hidden`); renders `repeat` (default `4`) identical `shrink-0` flex tracks running `animate-marquee` (or `animate-marquee-vertical`).
- **Enhancements**:
  - Support `pauseOnHover` via `group-hover:[animation-play-state:paused]`.
  - Support `reverse` via `[animation-direction:reverse]`.
  - Apply edge fade masks (`mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent)`) so items dissolve smoothly instead of hard-clipping.

### E. `ShimmerButton` (Container-Query Conic Sweep)
- **Mechanism**:
  1. Button establishes `@container-[size]` context (`overflow-hidden`, `[border-radius:var(--radius)]`).
  2. Spark layer spins a `conic-gradient` (`animate-spin-around`) inside a sliding track (`animate-shimmer-slide` over `100cqh` / `100cqw`).
  3. Inner backdrop (`absolute inset-(--cut) -z-20`) masks the center so only the perimeter ring glows, paired with subtle inset top/bottom highlight shadows on hover/active.

### F. `BlurFade` & `TextAnimate` (Viewport Typography & Section Reveals)
- **`BlurFade`**: Uses `useInView(ref, { once: true, margin: "-50px" })`; transitions `opacity: 0 -> 1`, directional `x`/`y` offset (`6px`), and `filter: blur(6px) -> blur(0px)` over `0.4s easeOut`.
- **`TextAnimate`**: Splits prose by `"word"` (`split(/(\s+)/)`), `"character"`, `"line"`, or `"text"`. Preserves screen-reader semantics with `aria-label={children}` + `<span className="sr-only">{children}</span>` and `aria-hidden="true"` on animated segments! Uses `staggerChildren: duration / segments.length`.
- **Rule**: Keep `once: true` on content reveals so users scrolling back up aren't forced through replay delays.

### G. `NumberTicker` (Spring-Interpolated Tabular KPI)
- **Mechanism**: `useMotionValue(startValue)` -> `useSpring(motionValue, { damping: 60, stiffness: 100 })` triggered by `useInView`. Updates `ref.current.textContent` directly in `springValue.on("change")` using `Intl.NumberFormat("en-US", { minimumFractionDigits, maximumFractionDigits })`—avoiding React re-renders on every animation frame. Always pair with `tabular-nums`.

### H. `Dock` & `DockIcon` (Proximity Magnification)
- **Mechanism**: Parent `Dock` updates a single `mouseX = useMotionValue(Infinity)` (`e.pageX` on move, `Infinity` on leave). Each `DockIcon` computes `distance = val - bounds.x - bounds.width / 2` via `useTransform`, maps `[-distance, 0, distance] -> [size, magnification, size]`, and smooths with `useSpring(..., { mass: 0.1, stiffness: 150, damping: 12 })`.

### I. `BentoGrid` & `OrbitingCircles`
- **`BentoGrid`**: Responsive `grid auto-rows-[22rem] grid-cols-3 gap-4`; `BentoCard` pairs a layered background visual slot with hover-revealed CTA (`lg:group-hover:-translate-y-10` on content, CTA sliding up from `translate-y-10 opacity-0`).
- **`OrbitingCircles`**: Distributes children evenly (`angle = (360 / count) * index`), optionally draws an `<svg><circle r={radius} /></svg>` orbital path, and rotates purely on GPU via `--angle` + `--radius` transform math.

---

## 3. Performance & Accessibility Checklist

1. **Reduced Motion**: Wrap app root in `<MotionConfig reducedMotion="user">` or disable continuous CSS loops (`marquee`, `orbit`, `border-beam`, `shimmer-slide`) inside `@media (prefers-reduced-motion: reduce)`.
2. **Zero React-State Mouse Loops**: Always track pointer coordinates (`MagicCard`, `Dock`) via `useMotionValue` + `useMotionTemplate` / `useTransform`—never `useState` on `mousemove`.
3. **Zero Re-Render Counters**: Update `NumberTicker` DOM `textContent` imperatively inside `springValue.on("change")`.
4. **Screen-Reader Safe Text Split**: When splitting strings into `<span>` nodes (`TextAnimate`), always include `sr-only` full text and `aria-hidden="true"` on visual fragments.
5. **Restraint**: Never stack `BorderBeam` + `ShimmerButton` + `BlurFade` + `Particles` all on the same viewport; pick one hero focal effect and let whitespace do the rest.
