---
name: preline-tailwind-ui
description: >
  Enterprise Tailwind CSS v4 component patterns, OKLCH semantic color tokens,
  WCAG AA contrast rules, custom state variants, and accessible keyboard/focus
  management derived from htmlstreamofficial/preline. Use when designing admin
  dashboards, data tables, multi-step forms, modals, drawers, comboboxes, or
  theming systems in Tailwind CSS v4 and React.
---

# Preline Enterprise UI & Token Architecture

Design-system tokens, OKLCH palette engineering, state variants, and accessible
interaction contracts distilled from `htmlstreamofficial/preline`. Designed to
work cleanly in **React + TypeScript + Tailwind CSS v4** (native React state) as
well as Tailwind-v4 CSS-first setups.

---

## 1. Tailwind CSS v4 CSS-First Architecture & State Variants

Preline replaces `tailwind.config.js` plugins with native CSS `@custom-variant`
declarations and `@source` scanning:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

/* Example Preline-style semantic state variants */
@custom-variant hs-overlay-open {
  &.open { @slot; }
  .open & { @slot; }
}
@custom-variant hs-accordion-active {
  &.hs-accordion.active { @slot; }
  .hs-accordion.active > & { @slot; }
  .hs-accordion.active > .hs-accordion-toggle & { @slot; }
}
@custom-variant hs-dropdown-open {
  &.hs-dropdown-menu.open { @slot; }
  .hs-dropdown.open > & { @slot; }
}
@custom-variant hs-selected {
  &.selected { @slot; }
  .selected & { @slot; }
}
@custom-variant hs-stepper-active {
  &.active { @slot; }
  .active & { @slot; }
}
@custom-variant hs-stepper-completed {
  &.completed { @slot; }
  .completed & { @slot; }
}
@custom-variant hs-stepper-error {
  &.error { @slot; }
  .error & { @slot; }
}
```

In **React SPAs**, prefer driving these states via `data-state="open|closed"` or
explicit conditional classes/ARIA (`aria-expanded`, `aria-selected`,
`aria-current="step"`) rather than mounting Preline's vanilla imperative DOM
plugins on React-owned elements (which can cause DOM reconciliation conflicts).

---

## 2. Semantic Token System & OKLCH Palette Engineering

### A. Layered Surface & Border Hierarchy
Instead of hardcoding random grays (`bg-gray-50`, `border-gray-200`), Preline
separates surfaces and borders into semantic depth tiers:
- **Canvas & Surfaces**: `--background` (main canvas), `--background-1` (subtle
  tinted section/toolbar), `--background-2` (deeper inset), `--background-plain`
  (pure card/modal white or dark surface), `--layer` (elevated interactive
  controls sitting inside panels, e.g. white button inside a tinted card).
- **Component Scopes**: Dedicated tokens for `--navbar-*`, `--sidebar-*`,
  `--card-*`, `--dropdown-*`, `--select-*`, `--overlay-*`, `--popover-*`,
  `--tooltip-*`, `--table-line`.
- **Border Ramp**: `--border-line-1` (lightest hairline) through
  `--border-line-8` (highest-emphasis border) + `--border-line-inverse`.

### B. OKLCH Bell-Curve Neutral Chroma Pattern
When creating brand-tinted neutrals (warm, cool, sage, rose), use **bell-curve
chroma**: nearly achromatic at `50` and `800–950`, peaking gently at `500` so
light and dark surfaces never look muddy:

```css
/* Example harmonious neutral ramp (bell-curve chroma around hue H) */
--neutral-50:  oklch(98%   0.002 H);  /* Crisp canvas */
--neutral-100: oklch(95.5% 0.004 H);
--neutral-200: oklch(89.7% 0.008 H);  /* Hairline borders */
--neutral-300: oklch(82.7% 0.012 H);
--neutral-400: oklch(73%   0.018 H);
--neutral-500: oklch(62.5% 0.020 H);  /* Peak midtone tint */
--neutral-600: oklch(52.8% 0.016 H);
--neutral-700: oklch(41.4% 0.012 H);
--neutral-800: oklch(34.6% 0.008 H);  /* Subtle dark card tint */
--neutral-900: oklch(30.6% 0.005 H);
--neutral-950: oklch(20.1% 0.003 H);  /* Nearly pure dark canvas */
```

- **Vibrant vs. Soft Brand Chroma**: Default brand palettes use `0.10–0.20`
  chroma; muted/editorial brands use `0.02–0.05`.
- **WCAG 2.1 AA OKLCH Checks**:
  - Body text vs background: contrast `>= 4.5:1` (`|L_text - L_bg| >= 50%`).
  - Large text (18pt+) & UI borders/controls: `>= 3:1` (`|L_ui - L_bg| >= 40%`).
  - **Worst-Case Primary Button Text Check**: Validate `--primary-foreground`
    against `primary-600` & `primary-700` (light mode) and `primary-400` &
    `primary-500` (dark mode). Keep `--foreground-inverse` white when dark
    buttons or saturated status surfaces are used.

---

## 3. Enterprise Accessibility & Overlay Contract

Studied from Preline's `HSAccessibilityObserver` and `HSOverlay`:

1. **Nested `Escape` Resolution**:
   - Track active/opened overlays in a stack. Pressing `Escape` must close **only
     the innermost open component** (`stopPropagation()`), or bubble to the
     closest open parent if the active inner control is already closed.
2. **Activation Keys (`Enter` & `Space`)**:
   - Never hijack `Enter` or `Space` when focus is inside `<input>`,
     `<textarea>`, `<select>`, or `[contenteditable]`.
   - On custom buttons/triggers (`role="button"`), handle both `Enter` and `Space`
     (`preventDefault()` on `Space` to stop page scroll).
3. **Roving Keyboard Navigation**:
   - Lists, menus, select options, tabs, and accordions should support
     `ArrowUp`/`ArrowDown` (or `ArrowLeft`/`ArrowRight`), `Home`, `End`, and
     optional **first-letter typeahead** (`^[a-zA-Z]$`) on listboxes/menus.
4. **Modal & Drawer Focus Lifecycle (`HSOverlay`)**:
   - Store `lastFocusedToggle` before opening; **restore focus** to it on close.
   - Move focus into the dialog (`autofocus` target or dialog container) on open.
   - Lock `document.body` scroll while compensating for scrollbar width
     (`emulateScrollbarSpace`) so the layout doesn't jump horizontally.
   - Support `backdrop` click dismissal (configurable) and dynamic `z-index`
     stacking when nested overlays open.

---

## 4. Enterprise Component Patterns

### A. DataTable & Admin Listing Ergonomics
- **Toolbar**: Left-aligned search input (`tabular-nums` result count) + filter
  dropdowns + column visibility toggle; right-aligned bulk actions or export.
- **Sortable Column Headers**: Clear directional sort indicator (`asc`/`desc`),
  `aria-sort="ascending|descending|none"`, clickable entire `<th>` button.
- **Row Selection**: Header master checkbox with `indeterminate` state + row
  checkboxes + contextual bulk-action bar appearing cleanly when `selected > 0`.
- **Pagination Footer**: Showing `X–Y of Z` in `tabular-nums`, page-size
  selector, and compact prev/page/next controls.

### B. Multi-Step Wizard (`Stepper`)
- Each step tracks explicit state (`upcoming`, `active`, `completed`, `error`,
  `skipped`) with both color AND icon/number/label (never color alone).
- Step header shows concise 1-line labels (`whitespace-nowrap`); back/next/finish
  buttons disable cleanly or validate current step before advancing.

### C. Combobox / Advanced Select & Accordion
- **Combobox**: Searchable input + `role="listbox"` popover + keyboard highlight
  index + empty-filter state + clear button + multi-select chips (interactive
  removable buttons, distinct from static metadata).
- **Accordion**: `aria-expanded` + `aria-controls` on toggle button; smooth
  collapse via CSS Grid (`grid-template-rows: 0fr -> 1fr`) or `transition-[height]`
  without jarring layout jumps.
