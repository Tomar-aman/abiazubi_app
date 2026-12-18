# Design tokens

All values are copied from `design/uniregional-app-screens.html` (`:root` and the CSS classes).
**The HTML is the source of truth.** If this file and the HTML disagree, follow the HTML.
Sizes are CSS px and map 1:1 to React Native dp. The frame is 390 × 844 (iPhone 14).

## Colours

| Token | Value | Use |
|---|---|---|
| violet | `#AE599E` | Primary buttons, logo box, active favourite heart, badges |
| violet-dark | `#8E3F8C` | Gradient end of primary buttons |
| violet-hover | `#9A4C8B` | Pressed state |
| teal | `#00ABC7` | Brand, links, active tab, icons, secondary buttons |
| teal-dark | `#00788C` | Gradient end of teal headers |
| teal-hover | `#0094AD` | Pressed state |
| teal-tint | `#E5F8FB` | Icon tiles, teal chips |
| n900 | `#1A202C` | Main text |
| n800 | `#2D3748` | Titles, values |
| n700 | `#4A5568` | Body text |
| n600 | `#5A6475` | Secondary text |
| n500 | `#718096` | Hints |
| n400 | `#A0AEC0` | Placeholder, inactive tab, small labels |
| n300 | `#CBD5E0` | Dashed borders |
| n200 | `#E2E8F0` | Input borders |
| n100 | `#EDF2F7` | Dividers, neutral chips, read-only inputs |
| n50 | `#F7FAFC` | Input background |
| bg | `#F5F7FA` | Screen background |
| white | `#FFFFFF` | Cards, tab bar |
| field label | `#7D3B70` | Uppercase labels in the employer forms |
| danger | `#E53E3E` on `#FFF5F5` | Delete dialog icon |
| overlay | `rgba(26,32,44,0.55)` | Behind sheets and dialogs |

## Shadows (approximate with iOS shadow / Android elevation)

| Token | CSS |
|---|---|
| shadow-card | `0 4px 16px rgba(0,0,0,0.06)` |
| shadow-float (search card, segmented control) | `0 10px 25px rgba(0,0,0,0.10)` |
| shadow-elev | `0 20px 40px -12px rgba(0,88,102,0.22)` |
| glow-violet (primary button) | `0 10px 22px -6px rgba(174,89,158,0.55)` |
| glow-teal (active segment) | `0 8px 18px -6px rgba(0,171,199,0.5)` |
| tab bar / action bar | `0 -2px 16px rgba(0,0,0,0.08)` / `0 -4px 20px rgba(0,0,0,0.08)` |
| dialog | `0 30px 60px -10px rgba(0,0,0,0.4)` |

## Typography

Font **Poppins** (400, 500, 600, 700, 800).

| Use | Size / weight |
|---|---|
| Logo | 22 / 800, letter-spacing −0.3 |
| Section title | 17 / 700, n800 |
| Button | 16 / 700, letter-spacing 0.5 (teal small button 14 / 600) |
| Menu item | 15 / 600, n800 |
| Body / prose | 14, line-height 1.7, n700 (h4 in prose 15, n800) |
| Input text | 14 |
| Meta rows | 13 / 500, n700 |
| Contact value / label | 13 / 600 n800 · 10 / 600 uppercase n400, letter-spacing 0.5 |
| Form label | 11 / 600 uppercase, letter-spacing 0.5, `#7D3B70` |
| Chip | 11 / 700 |
| Hint | 11, n500 |
| Tab label | 10 / 500 (active 700, teal) |

## Logo

"Uni" in teal + "Regional" in white on a violet box (radius 4, padding 3/7/3/5), 22 / 800.

## Components

| Component | Spec |
|---|---|
| Button (base) | radius 12, centered, gap 8 |
| Primary button | gradient 135° violet → violet-dark, height 56, white text, glow-violet |
| Outline button | white, teal text, 1.5 border teal, height 56 |
| Teal button | teal, white text, height 44, radius 8, 14 / 600 |
| Input | height 52, radius 12, bg n50, border 1 n200, padding 0 14, gap 10, leading icon teal |
| Form input (employer) | height 48, white bg; focus: border teal + ring `0 0 0 4px rgba(0,171,199,0.12)`; read-only: bg n100 |
| Textarea | border 1 n200, radius 12, padding 12/14, text 12.5, line-height 1.6 |
| Card | white, radius 16, shadow-card |
| Search card | white, radius 16, padding 14, gap 10, shadow-float, overlaps the teal header by −44 (side margin 16) |
| Teal header | gradient 135° teal → teal-dark, white text, blurred violet circle top right (220, `rgba(174,89,158,0.28)`, blur 50), inner padding 4/24/64 |
| Chip | radius 6, padding 4/9, 11 / 700; teal = teal-tint + teal, neutral = n100 + n700 |
| Letter keys | horizontal row, gap 8 |
| Sort button | white, border 1 n200, radius 8, padding 6/8/6/12, 12 / 600 n700 |
| Favourite heart | circle 34 (30 on company cards), white, shadow `0 2px 8px rgba(0,0,0,0.10)`, n400; active violet. On teal headers: glass `rgba(255,255,255,0.16)` + white |
| Contact row | tile 40×40 radius 8 teal-tint / teal (grey variant n50 / n700), gap 12, padding 9 0 |
| Menu item | padding 14/16, divider n100, tile 40 radius 10 teal-tint, chevron n400 |
| Segmented control | white, radius 16, padding 6, gap 6, shadow-float, overlaps −44; segment height 44 radius 12, 14 / 600 n600; active teal + white + glow-teal |
| Empty tip | dashed 1.5 n300, radius 16, padding 18, centered, text 13 n600 |
| Count badge | violet, white 11 / 700, height 22, radius 11 |
| Bottom tab bar | height 90, white, top radius 24, shadow up; tab width 72, icon in pill (padding 3/16, radius 999); active pill `rgba(0,171,199,0.12)` |
| Action bar (forms, previews) | white, height 112, padding 14/16/0, shadow up, buttons gap 10 |
| Bottom sheet (14, 18) | white, top radius 24, from top 96 to bottom, handle 40×5 n200, overlay behind |
| Dialog (21) | white, radius 24, padding 24/20/20, side margin 24, centered, icon circle 64 danger |
| Logo upload (13) | 84×84 radius 18, dashed 1.5 teal, bg `rgba(0,171,199,0.04)`, violet badge 28 |
| FAB (16) | 58×58, radius 18, gradient 135° violet → violet-dark, glow-violet, right 20, 108 above the bottom |
| Stat / dashboard tile (12) | white, radius 16, shadow-card, padding 14, icon 38 radius 10 |

The HTML also contains a `.tab-qr` CSS class; it is **not used** on any screen. Do not build a QR button.

## Icons

Inline SVG in the HTML (stroke icons). Copy the `<path d="…">` values into `react-native-svg` components
so the icons look the same. Do not swap in another icon set.

## States not drawn in the design

Skeletons, error and loading states use the same tokens: skeleton blocks n100 on white cards with the
card's radius; error text n700 with a teal button "Erneut versuchen".

## Motion

All animation helpers live in `src/components/motion.tsx` and run on the native driver.

| Element | Behaviour |
|---|---|
| Every tappable (`PressableScale`) | springs to scale 0.97 while pressed (tabs 0.92); full-screen backdrops do not scale |
| List rows (`FadeInView`) | fade + lift 14 px, 360 ms ease-out; the first 8 rows stagger by 55 ms |
| Sheets (`AnimatedModal variant="sheet"`) | backdrop fades, panel slides up 360 ms ease-out; exits in 220 ms |
| Dialogs (`AnimatedModal variant="dialog"`) | backdrop fades, card springs from scale 0.9 |
| Tab bar | active pill fades and widens in, icon bounces on selection |
| Segmented control | teal pill slides between segments (spring) |
| Favourite heart | pops when toggled |
| Skeletons | breathe between 100 % and 50 % opacity |
| Screens | stack pushes slide from the right (320 ms); splash → welcome / tabs cross-fade; tabs shift |
| Splash | logo card springs in, subtitle follows, the three dots pulse in turn |
