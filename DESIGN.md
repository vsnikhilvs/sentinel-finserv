---
name: Sentinel Institutional Framework
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464e'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#75777f'
  outline-variant: '#c5c6cf'
  surface-tint: '#4f5e81'
  primary: '#041534'
  on-primary: '#ffffff'
  primary-container: '#1b2a4a'
  on-primary-container: '#8392b7'
  inverse-primary: '#b7c6ee'
  secondary: '#3f5d9b'
  on-secondary: '#ffffff'
  secondary-container: '#9ebbff'
  on-secondary-container: '#2a4986'
  tertiary: '#211300'
  on-tertiary: '#ffffff'
  tertiary-container: '#3c2600'
  on-tertiary-container: '#ae8c5b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#b7c6ee'
  on-primary-fixed: '#0a1a3a'
  on-primary-fixed-variant: '#384668'
  secondary-fixed: '#d9e2ff'
  secondary-fixed-dim: '#afc6ff'
  on-secondary-fixed: '#001a43'
  on-secondary-fixed-variant: '#254582'
  tertiary-fixed: '#ffddb0'
  tertiary-fixed-dim: '#e7c08b'
  on-tertiary-fixed: '#281800'
  on-tertiary-fixed-variant: '#5c4218'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base_padding: 24px
  tap_target_min: 44px
  gutter: 16px
  container_max: 1024px
  stack_sm: 8px
  stack_md: 16px
  stack_lg: 32px
---

## Brand & Style
The design system is engineered for **Halcyon Capital Partners**, specifically for the SENTINEL onboarding experience. The brand personality is authoritative, precise, and uncompromisingly secure. It balances the gravitas of institutional finance with the efficiency of modern enterprise software.

The visual style follows a **Corporate/Modern** aesthetic with a heavy emphasis on **Information Density and Clarity**. The UI must evoke a sense of "Expert Oversight"—where every pixel serves a functional purpose in the risk assessment workflow. Expect high-quality typography, a systematic grid, and a sophisticated use of whitespace to manage complex data entry without cognitive overload.

## Colors
The palette is anchored by **Midnight Navy (#1B2A4A)**, providing a foundation of stability and trust. This primary color is used for navigation, primary actions, and structural headers to maintain a consistent institutional presence.

### Risk Tier Semantic Palette
A dedicated semantic system is employed for risk assessment, ensuring immediate cognitive recognition of compliance statuses:
- **LOW:** A calming sage/forest pairing for low-friction profiles.
- **MEDIUM:** A balanced amber for profiles requiring additional due diligence.
- **HIGH:** A high-visibility crimson for critical alerts and high-risk entities.

Neutral tones are pulled from a cool-grey spectrum to maintain the professional atmosphere and prevent the UI from feeling "warm" or casual.

## Typography
This design system utilizes **Inter** exclusively to leverage its exceptional legibility in data-heavy environments. The typographic scale is optimized for screen-based reading of financial documents and KYC data.

- **Headlines:** Use Bold and Semi-Bold weights with slight negative letter-spacing to create a compact, authoritative "Sentinel" look.
- **Body:** Standardized at 14px for density, with 16px reserved for long-form instructional content.
- **Labels:** Small caps or bold weights are used for form labels and metadata headers to distinguish them clearly from user-inputted data.

## Layout & Spacing
The layout is optimized for a **1024x768 resolution**, catering to analysts working on tablets or standard laptop displays. 

- **Grid:** A 12-column system with a fixed 1024px container.
- **Rhythm:** A 24px global padding is maintained at the edges of the primary container to ensure content never feels cramped against the bezel.
- **Touch & Precision:** Despite the professional density, all interactive elements (buttons, inputs, toggles) must adhere to a minimum **44px tap target** height to ensure accessibility and reduce input errors during high-velocity onboarding tasks.
- **Stacking:** Vertical spacing follows an 8px base unit (8/16/24/32) to maintain a consistent vertical rhythm.

## Elevation & Depth
The design system uses **Tonal Layers** rather than aggressive shadows to define hierarchy. 

1. **Surface (L0):** The primary background color (White or #F8FAFC).
2. **Container (L1):** Subtly defined by 1px borders (#E2E8F0) or very soft, large-spread shadows (0 4px 12px rgba(0,0,0,0.05)) to separate form sections.
3. **Floating (L2):** Modals and dropdowns use a more pronounced shadow (0 12px 24px rgba(0,0,0,0.1)) to draw focus.

The goal is to keep the interface feeling flat and "on-the-glass," reminiscent of high-end financial terminals.

## Shapes
The shape language is **Soft (0.25rem)**. This subtle rounding of corners communicates modernism without losing the "serious" edge required for a capital partners' tool. 

- **Inputs & Buttons:** 4px (0.25rem) radius.
- **Cards & Sections:** 8px (0.5rem) radius.
- **Risk Badges:** 4px radius or fully pill-shaped depending on the context (see Components).

## Components

### RiskBadge (Priority Component)
A specialized status indicator for entity risk assessment.
- **Structure:** 1px border, light background fill, and high-contrast text.
- **Accessibility:** Must include a leading icon (e.g., Check for Low, Warning for Medium, Shield/Alert for High) to ensure color-blind users can distinguish tiers.
- **Padding:** 4px vertical, 10px horizontal. Text is `label-md`.

### Input Fields
- **Height:** Exactly 44px to meet tap-target requirements.
- **State:** Default border is #CBD5E1. Focus state uses a 2px stroke of the Primary Midnight Navy.
- **Validation:** Error states use the Risk High color palette.

### Buttons
- **Primary:** Midnight Navy background with White text.
- **Secondary:** Transparent background with 1px Midnight Navy border.
- **Tertiary/Ghost:** No border, Navy text, used for "Cancel" or "Back" actions.

### Cards & Lists
Onboarding steps and entity lists should be housed in L1 containers. Lists utilize 1px dividers between items and a hover state of 50% opacity neutral-100 to indicate interactivity.