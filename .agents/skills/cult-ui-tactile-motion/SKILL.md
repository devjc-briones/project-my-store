---
name: cult-ui-tactile-motion
description: >
  Tactile layered surface depth, physical neumorphic press mechanics, shared
  layoutId morphing (Dynamic Island, PopoverForm, FamilyButton), direction-aware
  tabs, and spring-physics animation patterns derived from nolly-studio/cult-ui.
  Use when crafting tactile cards, morphing popovers/drawers, interactive
  widgets, or physics-driven micro-interactions in React + Tailwind CSS + Motion.
---

# Cult UI Tactile Craft & Spring Physics

Tactile surface construction, layered hairline geometry, and `motion/react`
layout-morphing patterns extracted from `nolly-studio/cult-ui`. Combine with
`frontend-design` discipline: reserve deep physical bevels and morphing islands
for focal interactive surfaces rather than every container on screen.

---

## 1. Tactile Surface & Physical Depth Recipes

### A. `TextureCard` & `MinimalCard` (Concentric Multi-Ring Bevels)
Instead of a generic flat `border rounded-2xl shadow-lg`, Cult UI builds
material crispness using concentric hairline borders whose radius decrements
by `1px` per ring (`r_inner = r_outer - 1px`):

```tsx
// Concentric hairline bezel card (light + dark tuned)
<div className="rounded-[24px] border border-white/60 bg-gradient-to-b from-neutral-100 to-white/70 p-0 dark:border-stone-950/60 dark:from-neutral-800 dark:to-neutral-900">
  <div className="rounded-[23px] border border-black/10 dark:border-neutral-900/80">
    <div className="rounded-[22px] border border-white/50 dark:border-neutral-950">
      <div className="rounded-[21px] border border-neutral-950/20 dark:border-neutral-900/70">
        <div className="w-full rounded-[20px] border border-white/50 dark:border-neutral-700/50">
          {children}
        </div>
      </div>
    </div>
  </div>
</div>
```

- **Inset Divider (`TextureSeparator`)**: Use opposing 1px top/bottom hairlines
  for a subtle engraved groove:
  `border border-t-neutral-50 border-b-neutral-300/50 border-x-transparent dark:border-t-neutral-950 dark:border-b-neutral-700/50`
- **Photo Matte (`MinimalCardImage`)**: Frame media inside a crisp ring + 3px
  inner matte + outer hairline:
  `shadow-[0_0_0_1px_rgba(0,0,0,.07),0_0_0_3px_#fff,0_0_0_4px_rgba(0,0,0,.08)]`

### B. `NeumorphButton` (Physical Keycap Compression)
Simulates a real bottom lip (`inset 0 -2.1px 0`) that deepens slightly on hover
and compresses (`-1.5px`) on active press, paired with a snappy Motion spring:
- Hover: `whileHover={{ scale: 1.02 }}` + deeper bottom bevel (`-2.5px`)
- Press: `whileTap={{ scale: 0.98 }}` + compressed lip (`-1.5px`) + `active:transition-none`
- Spring: `{ type: "spring", stiffness: 400, damping: 10 }`

---

## 2. Shared-Element Morphing & Layout Physics

### A. `DynamicIsland` (Preset State Machine)
- **Pattern**: Map named states (`compact`, `compactLong`, `medium`, `tall`,
  `ultra`) to explicit `{ width, aspectRatio, borderRadius }` presets.
- **Physics**: `{ type: "spring", stiffness: 400, damping: 30 }` paired with
  `useWillChange()` so container resizing stays crisp.
- **Sub-view transitions**: Crossfade inner slots inside `<AnimatePresence>`
  only after container target bounds are set, preventing text clipping.

### B. `FamilyButton` (Morphing Action Dock)
- **Pattern**: Wrap the expandable shell with `motion.div layout layoutRoot`
  animating from `4rem x 4rem` (`borderRadius: 21`) to expanded panel
  (`borderRadius: 20`, `{ type: "spring", damping: 25, stiffness: 400, when: "beforeChildren" }`).
- **Shared Toggle**: The `+` / `X` trigger shares `layoutId="expand-toggle"` and
  rotates smoothly on state flip while expanded children fade in with a slight
  delay (`delay: 0.3`).

### C. `PopoverForm` (Trigger-to-Form Morph + Confirmation)
- **Pattern**:
  1. Collapsed button uses `layoutId={`${id}-wrapper`}` and its label uses
     `layoutId={`${id}-title`}`.
  2. When `open === true`, an `AnimatePresence`-wrapped floating panel mounts
     with the **exact same `layoutId`s** so Motion morphs the button directly
     into the form shell and floats the title into the header slot.
  3. Clicking outside (`useClickOutside`) or pressing `Escape` dismisses cleanly.
  4. Inside the panel, `<AnimatePresence mode="popLayout">` swaps the form body
     for a success view (`y: -32 -> 0`, `opacity: 0 -> 1`, `blur(4px) -> 0px`,
     `{ type: "spring", duration: 0.4, bounce: 0 }`).

### D. `DirectionAwareTabs` (Vector-Aware Slide + Auto-Height)
- **Mechanism**:
  1. Compute slide direction on tab change:
     `const direction = newTabId > activeTab ? 1 : -1`
  2. Active pill/highlight slides with `layoutId="bubble"` (`{ type: "spring", bounce: 0.19, duration: 0.4 }`).
  3. Outer height container measures active content via `useMeasure()` (`react-use-measure` or `ResizeObserver`) and animates `height: bounds.height` under `<MotionConfig transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}>`.
  4. `<AnimatePresence custom={direction} mode="popLayout">` drives directional variants:
     - `initial: (d) => ({ x: 300 * d, opacity: 0, filter: "blur(4px)" })`
     - `active: { x: 0, opacity: 1, filter: "blur(0px)" }`
     - `exit: (d) => ({ x: -300 * d, opacity: 0, filter: "blur(4px)" })`
  5. Lock rapid re-clicks with `isAnimating` until `onAnimationComplete` / `onExitComplete` fires.

### E. `ExpandableCard` & `ExpandableScreen`
- **`ExpandableCard`**: Uses `useMeasure` + `useMotionValue` + `useSpring` on
  `width` and `height` so cards expand smoothly to measured content dimensions
  without `height: auto` snapping glitches. Trigger uses `role="button"`,
  `tabIndex={0}`, and `Enter`/`Space` key handlers.
- **`ExpandableScreen`**: Morphs an inline CTA button (`triggerRadius: "100px"`)
  into a fullscreen modal (`contentRadius: "24px"`) via shared `layoutId`, with
  `document.body.style.overflow = "hidden"` scroll-locking while open.

### F. `ShiftCard` (Layered Drawer Reveal)
- On hover or tap (`whileHover={{ scale: 1.02 }}`), collapses center visual slot
  (`AnimatePresence`) while sliding up a bottom drawer (`ShiftCardContent`) and
  revealing secondary metadata in `ShiftCardHeader` (`ease: "circIn"`, `0.3s`).

---

## 3. Spring Presets & Engineering Rules

| Use Case | Spring Preset | Notes |
| --- | --- | --- |
| Tactile button press | `stiffness: 400, damping: 10` | Crisp bounce on tap/release |
| Morphing container (`DynamicIsland`, `FamilyButton`) | `stiffness: 400, damping: 25–30` | Fast settle without wobble |
| Tab / Popover content swap | `type: "spring", duration: 0.4, bounce: 0–0.2` | Clean horizontal/vertical slide |
| Indicator bubble (`layoutId`) | `type: "spring", bounce: 0.19, duration: 0.4` | Responsive tab tracking |

### Non-Negotiable Safeguards
1. **Prevent Text Stretching in `layout`**: Apply `layout="position"` on text
   elements inside morphing containers so labels translate without squashing.
2. **Scoped `layoutId`**: Always namespace `layoutId` with a unique component/row
   ID (`layoutId={`${id}-wrapper`}`) when multiple instances exist on a page.
3. **Reduced Motion**: Wrap with `<MotionConfig reducedMotion="user">`; replace
   large `x: ±300` slides and blur filters with instant/short opacity fades when
   reduced motion is enabled.
4. **Touch Compatibility**: Pair hover-reveal cards (`ShiftCard`) with tap
   toggles and explicit `Enter`/`Space` keyboard support so mobile and keyboard
   users aren't locked out.
