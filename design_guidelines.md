# Manifestation Coach - Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from Calm, Headspace (wellness/meditation apps) and Linear (clean modern UI). The app requires a calming, focused experience that guides users through mindful practice with minimal cognitive load.

**Core Principles**:
- Single-focus screens (one step at a time)
- Generous breathing room
- Soft, rounded aesthetics
- Clear visual hierarchy for guidance
- Subtle motion that soothes rather than distracts

---

## Typography System

**Font Family**: Google Fonts - "Inter" (primary), "Crimson Text" (accent for manifestation text)

**Hierarchy**:
- Session step titles: text-2xl font-medium
- Prompts/instructions: text-base font-normal leading-relaxed
- User input manifestations: text-lg font-light (Crimson Text) 
- Buttons/CTAs: text-sm font-semibold uppercase tracking-wide
- Body text: text-sm
- Stats/numbers: text-4xl font-bold

---

## Layout System

**Spacing Primitives**: Tailwind units of 3, 4, 6, 8, 12, 16
- Consistent padding: p-6 for mobile cards, p-8 for containers
- Vertical rhythm: space-y-6 between sections, space-y-3 for related items
- Screen margins: px-4 mobile, px-6 desktop

**Container Strategy**:
- Full-width sessions with max-w-md mx-auto (centered, mobile-optimized)
- Cards: rounded-2xl with generous padding
- Bottom-anchored CTAs: sticky bottom navigation pattern

---

## Core Components

### Session Flow (6 Steps)
**Progressive Disclosure Pattern**:
- Each step fills viewport (min-h-screen flex flex-col)
- Top: Step indicator (1/6, 2/6...) with progress dots
- Middle: Content area with prompt + input (flex-1)
- Bottom: Primary CTA button (sticky bottom-0)
- Back button: Ghost style, top-left

### Home Screen
**Layout**:
- Hero area: Large "Start Daily Session" card with streak display (h-48)
- Below: 2-column grid for quick stats (grid-cols-2 gap-4)
- Recent manifestations list: Vertical cards with left accent bar

### Input Components
- **Text fields**: Single-line rounded-xl, large touch targets (h-14)
- **Textarea**: rounded-xl, min-h-32 for scene descriptions
- **Toggle switches**: Large, rounded-full with smooth transitions
- **Emotion tags**: Pill-shaped chips (rounded-full px-4 py-2), multi-select with subtle checkmark
- **Time horizon selector**: Segmented control pattern, rounded-lg container

### Timer Component (Step 5)
- Centered circular progress ring (w-48 h-48)
- Time remaining in center (text-4xl)
- Instruction text below ring
- Start/Pause button beneath

### Phrase Repeater (Step 4)
- Manifestation phrase: Large centered text (text-3xl font-light, Crimson Text)
- Repeat counter displayed prominently
- Tap-to-repeat with subtle scale animation (scale-105)
- Ripple effect on tap

### Library & Detail Views
- **List cards**: Left-to-right layout: status indicator (w-1 rounded-l-lg) | content | chevron
- **Detail page**: Header with title/category, tabs for (Details | History | Analytics)
- **Timeline**: Vertical line with session dots, expand for details

---

## Navigation

**Bottom Tab Bar** (mobile):
- 4 tabs: Home | Library | Analytics | Settings
- Icons from Heroicons (outline style)
- Active state: filled icon variant
- Fixed bottom with backdrop blur

**Within Session**:
- Top: Minimal header with step count and X to exit
- Floating back arrow (top-left) for previous step
- Primary action always bottom-sticky

---

## Special Modes

**Morning Mode**:
- Standard contrast and spacing
- Brisk transition timing (150ms)

**Bedtime Mode**:
- Reduced contrast text
- Slower transitions (300ms)
- Larger touch targets (increase by 0.25rem)

---

## Interactions

**Animations** (minimal, purposeful):
- Step transitions: Slide right/left (transform translateX)
- Timer: Smooth circular progress stroke animation
- Phrase repeat: Gentle scale pulse (1-2 pulses)
- Success states: Subtle checkmark fade-in
- Modal entry/exit: Fade + slight scale

**Audio Cues**:
- Soft chime at timer start/end (use Web Audio API with sine wave)
- Optional voice: Browser SpeechSynthesis for phrase repetition

---

## Data Visualization

**Analytics Screen**:
- Large stat cards: 2-column grid (grid-cols-2 gap-4)
- Each card: Number (text-3xl font-bold) + label (text-sm)
- Simple bar chart for monthly practice (CSS height-based bars, no chart library)
- Emotion tag frequency: Horizontal bars with percentage

---

## Empty States

- Centered icon + message + CTA pattern
- Icon: w-16 h-16 from Heroicons
- Message: text-lg font-medium
- Helpful subtext: text-sm
- Primary action button below

---

## Accessibility

- All interactive elements: min h-12 touch targets
- Form inputs: Large, clear labels above inputs
- Progress indicators: Both visual and text-based
- Timer: Visual ring + numeric countdown

---

## Images

No hero images needed. This is a practice-focused app where each screen serves a functional purpose. Focus remains on clean typography, generous spacing, and the user's own manifestation text as the visual centerpiece.