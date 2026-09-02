# Design System: Monthly Design Reports — Editorial Studio Manager

## 1. Visual Theme & Atmosphere
A restrained, editorial-studio interface with gallery-airy density (Density 4) and confident asymmetric calm (Variance 5, Motion 5). The atmosphere is that of a well-lit architecture studio at 10am — warm paper whites, soft ink, precise 8pt rhythm, and weighty spring motion. Not a neon dashboard, not a marketing landing — a daily craft tool that feels expensive through restraint, not decoration. Every surface is matte paper, every interaction has mass.

## 2. Color Palette & Roles
- **Canvas Paper** (#F8F7F3) — Primary app background, warm zinc-50 with 2% paper grain
- **Pure Surface** (#FFFFFF) — Card and dialog fill, 100% white for hierarchy against canvas
- **Ink Charcoal** (#18181B) — Primary text, Zinc-950, never pure black
- **Muted Steel** (#71717A) — Secondary text, metadata, descriptions, Zinc-500
- **Whisper Border** (rgba(228,228,231,0.8)) — 1px structural lines, Zinc-200 at 80%
- **Glass Veil** (rgba(255,255,255,0.62)) — Glass panel fill with blur(20px), border rgba(255,255,255,0.75)
- **Studio Indigo** (#5046B5) — **Single accent**, s 58% — CTAs, active states, focus rings, selected. Desaturated indigo, no neon glow
- **Ledger Emerald** (#1A9E7D) — Semantic: honorarios, cobrado, positive revenue
- **Caution Amber** (#B87A1F) — Semantic: pendiente, por cobrar, warning
- BANNED: pure black #000000, neon purple glows, oversaturated accents >80%, gradient text

## 3. Typography Rules
- **Display / Headings:** `Satoshi` (700/600) — Track -0.02em to -0.03em, controlled scale via clamp(). Page-heading 28px/32px, section 16px/20px. Weight-driven hierarchy, never just size.
- **Body / UI:** `Geist` (400/500) — Leading 1.5, 14px base, max 65ch. Neutral secondary color for body.
- **Mono / Numbers:** `Geist Mono` / `JetBrains Mono` (500) — All money, dates, counts, metrics. Tabular-nums enabled.
- **Banned:** `Inter` for premium contexts, generic serifs (Times, Georgia, Garamond), pure `system-ui` without Geist/Satoshi. Serif banned in dashboards — sans only.
- **Scale:** 11px label / 12px caption / 14px body / 16px card-title / 24-28px page-heading — clamp() responsive, never jump.

## 4. Component Stylings
* **Buttons:** Flat, no outer glow. Primary: Studio Indigo fill, white text, 0.5px white/20 border, hover darken 4%, active translate -1px scale 0.97 with spring (stiffness 320). Secondary: white 75% + blur + 0.5px zinc border, hover zinc-50. Ghost: transparent, hover white 40%. All min 32px height, 44px touch target on mobile.
* **Cards:** 16px radius (1rem), diffused shadow `0 1px 3px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.06)` tinted to canvas hue. Used only when elevation communicates hierarchy. High-density: replace with border-top dividers + negative space. Hover: translateY -2px + shadow-lg with 200ms ease.
* **Inputs:** Label 11px uppercase tracking 0.06em above input, 8px gap. Input: 36px height, 12px radius, white 75% + blur, 0.5px zinc border. Focus: indigo 50% border + 3px indigo 10% ring. Error below in 11px red. No floating labels.
* **Segmented Control:** Pill container p-1, 12px radius, white 35% veil. Active pill white 85% + shadow-sm. Inactive muted steel.
* **Dialog:** Overlay rgba(0,0,0,0.28) + blur 6px. Panel glass-card, 16px radius, max-w-lg, shadow 25px 60px rgba(0,0,0,0.14). Enter: scale 0.96 → 1 + fade, 260ms spring.
* **Loaders:** Skeletal shimmer matching exact layout dimensions (bar 120x12, card 280x160), gradient 90deg zinc-100, no circular spinners except inline 16px.
* **Empty States:** Composed illustration (dashed border + icon in indigo-50) + headline 14px semibold + 13px muted description + primary CTA. Never just "No data".

## 5. Layout Principles
Grid-first, 8pt system (4/8/16/24/32). Max-width 1280px centered, 24px page padding (16px mobile). Sections spaced clamp(1.5rem, 3vw, 2.5rem) vertically. Two-column asymmetric splits for hero/stats (ratio 1:1.2), never 3 equal cards horizontally — use 2-col or 2+1 masonry. No overlapping elements — every element owns its spatial zone. No calc() percentage hacks — CSS Grid with `grid-cols-12`. Full-height uses `min-h-[100dvh]`. Mobile <768px collapses all multi-col to single column, no horizontal overflow.

## 6. Motion & Interaction
Spring physics default `stiffness: 100, damping: 20` for weighty premium feel. Page-enter: fadeUp 220ms ease-out. Cards: stagger 40ms cascade on mount. Buttons: press -1px + scale 0.97, 120ms. Hover: translateY -2px, 200ms. Perpetual micro-loops: subtle shimmer on skeletons, pulse on active revenue number (scale 1.02 infinite 2s). Animate only `transform` and `opacity` — never top/left/width/height. Grain/noise on fixed pseudo-element only, isolated to container.

## 7. Anti-Patterns (Banned)
No emojis anywhere. No Inter. No generic serif. No pure black #000000. No neon/outer glow shadows. No oversaturated accents >80%. No gradient text on headers. No custom mouse cursors. No overlapping elements. No 3 equal cards horizontally. No generic placeholder names (John Doe/Acme/Nexus). No fake round numbers (99.99%). No AI copy clichés (Elevate, Seamless, Unleash, Next-Gen, Unlock). No filler text ("Scroll to explore", chevrons). No broken Unsplash — use picsum.photos or local assets. No centered Hero when variance >4 — use asymmetric left-aligned.
