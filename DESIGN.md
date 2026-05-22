---
name: Aura
colors:
  surface: '#fbf9f4'
  surface-dim: '#dbdad5'
  surface-bright: '#fbf9f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3ee'
  surface-container: '#f0eee9'
  surface-container-high: '#eae8e3'
  surface-container-highest: '#e4e2dd'
  on-surface: '#1b1c19'
  on-surface-variant: '#434843'
  inverse-surface: '#30312e'
  inverse-on-surface: '#f2f1ec'
  outline: '#737973'
  outline-variant: '#c3c8c1'
  surface-tint: '#4d6453'
  primary: '#061b0e'
  on-primary: '#ffffff'
  primary-container: '#1b3022'
  on-primary-container: '#819986'
  inverse-primary: '#b4cdb8'
  secondary: '#56642b'
  on-secondary: '#ffffff'
  secondary-container: '#d6e7a1'
  on-secondary-container: '#5a682f'
  tertiary: '#1e1603'
  on-tertiary: '#ffffff'
  tertiary-container: '#342a14'
  on-tertiary-container: '#a09174'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d0e9d4'
  primary-fixed-dim: '#b4cdb8'
  on-primary-fixed: '#0b2013'
  on-primary-fixed-variant: '#364c3c'
  secondary-fixed: '#d9eaa3'
  secondary-fixed-dim: '#bdce89'
  on-secondary-fixed: '#161f00'
  on-secondary-fixed-variant: '#3e4c16'
  tertiary-fixed: '#f3e0c0'
  tertiary-fixed-dim: '#d6c4a5'
  on-tertiary-fixed: '#231a06'
  on-tertiary-fixed-variant: '#51452d'
  background: '#fbf9f4'
  on-background: '#1b1c19'
  surface-variant: '#e4e2dd'
typography:
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Libre Caslon Text
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Libre Caslon Text
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
  headline-sm:
    fontFamily: Libre Caslon Text
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-caps:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 64px
---

## Brand & Style

The design system is built for the intersection of rigorous biotechnology and holistic wellness. It targets biomedical entrepreneurs who value precision as much as restoration. The brand personality is "Scientifically Organic"—a synthesis of clinical expertise and natural vitality.

The visual style is a **Sophisticated Minimalist** approach with **Tactile** influences. It avoids the coldness of traditional lab environments in favor of a "Biological Premium" aesthetic. Expect generous whitespace, high-end editorial typography, and soft, organic layering that mimics the quiet confidence of a high-end spa or a state-of-the-art research retreat. The emotional response should be one of grounded ambition: calm, focused, and deeply professional.

## Colors

The palette is derived from deep botanical life and mineral foundations. 

- **Primary (Deep Forest):** Used for core branding, primary buttons, and high-level headings to establish authority and depth.
- **Secondary (Sage/Moss):** Used for accents, success states, and secondary interactive elements, providing a bridge between science and nature.
- **Tertiary (Warm Sand):** A soft gold-beige used for subtle highlights, background containers, and decorative elements.
- **Neutral (Cream/Paper):** The primary surface color, replacing harsh whites to provide a softer, more premium reading experience.
- **Functional Accents:** Utilize a muted terracotta for warnings and a deep slate for disabled states, maintaining the earthy harmony.

## Typography

This design system employs a sophisticated pairing of a literary serif and a technical sans-serif.

- **Headlines (Libre Caslon Text):** Expresses the "editorial" side of the brand. It should be used for all major titles and storytelling elements. Use "Display" sizes for landing pages to emphasize the high-contrast elegance of the letterforms.
- **Body & UI (Manrope):** Chosen for its modern, geometric clarity. It ensures that complex biomedical data and instructional text remain legible and professional. 
- **Labels:** Always use Manrope. Small labels or categories should be set in Uppercase with slight letter spacing to create a rhythmic, architectural feel.

## Layout & Spacing

The layout philosophy follows a **Fixed Grid** on desktop and a **Fluid Grid** on mobile devices. 

- **Grid:** A 12-column system on desktop with generous 64px outer margins to evoke a sense of luxury and "breathing room."
- **Rhythm:** Spacing is strictly based on 8px increments. Use larger gaps (64px, 80px, 96px) between sections to maintain the minimalist aesthetic.
- **Density:** UI density should be "Comfortable." Avoid crowding elements; prioritize clarity and "focus areas" over information density.

## Elevation & Depth

Depth is conveyed through **Tonal Layers** and **Soft Ambient Shadows**. This design system avoids harsh blacks and heavy blurs.

- **Surfaces:** Use subtle shifts in background color (Cream to Light Sage) to define hierarchy rather than shadows.
- **Shadows:** When necessary (e.g., for elevated cards or modals), use a very soft, diffused shadow tinted with the Primary Forest Green color at 5-8% opacity. This creates a more natural, "grounded" depth.
- **Glassmorphism:** Use sparingly for navigation bars or overlays. A light frost effect (Backdrop Blur: 12px) with a semi-transparent Cream background maintains the premium feel without looking overly "techy."

## Shapes

The shape language is **Soft and Precise**. 

We use a "Soft" roundedness (4px - 12px) to reflect organic forms found in nature, while maintaining the structural integrity of a scientific institution. 
- Standard buttons and inputs: 4px radius.
- Featured cards and containers: 12px radius.
- Imagery: Use subtle rounding or organic mask shapes (like smooth pebbles) for hero graphics to reinforce the wellness narrative.

## Components

- **Buttons:** Primary buttons use the Forest Green background with Cream text. Secondary buttons are outlined in Sage with a transparent background. Interaction states should be a subtle shift in tone, never a jarring color change.
- **Input Fields:** Use a "Minimal Underline" or "Soft Fill" style. The background should be a slightly darker cream than the page surface, with a 1px Sage border on focus.
- **Cards:** Cards should have no border; use a slight tonal shift (Tertiary Sand or a lighter Sage) to differentiate from the background. 
- **Chips:** Small, pill-shaped tags used for "Biotechnology," "Wellness," or "Investment." Use low-saturation Sage or Sand backgrounds with dark text.
- **Data Visualization:** For biomedical charts, use a palette of greens, ochre, and slate. Avoid standard "bright" chart colors to keep the earthy aesthetic consistent.
- **Progress Indicators:** Use smooth, organic transitions. A thin, slow-moving Sage line for loading states reinforces the "calm" brand pillar.