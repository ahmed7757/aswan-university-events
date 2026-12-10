---
name: Nilotic Editorial
colors:
  surface: '#f0fbff'
  surface-dim: '#ccdde2'
  surface-bright: '#f0fbff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#e6f7fc'
  surface-container: '#e0f1f6'
  surface-container-high: '#daebf0'
  surface-container-highest: '#d5e5ea'
  on-surface: '#0f1e22'
  on-surface-variant: '#3e4949'
  inverse-surface: '#243337'
  inverse-on-surface: '#e3f4f9'
  outline: '#6e7979'
  outline-variant: '#bdc9c9'
  surface-tint: '#00696c'
  primary: '#006467'
  on-primary: '#ffffff'
  primary-container: '#087f82'
  on-primary-container: '#e0ffff'
  inverse-primary: '#79d5d8'
  secondary: '#26638c'
  on-secondary: '#ffffff'
  secondary-container: '#98cffd'
  on-secondary-container: '#185981'
  tertiary: '#765300'
  on-tertiary: '#ffffff'
  tertiary-container: '#956a00'
  on-tertiary-container: '#fff7f0'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#95f2f5'
  primary-fixed-dim: '#79d5d8'
  on-primary-fixed: '#002021'
  on-primary-fixed-variant: '#004f51'
  secondary-fixed: '#cbe6ff'
  secondary-fixed-dim: '#95ccfa'
  on-secondary-fixed: '#001e30'
  on-secondary-fixed-variant: '#004b71'
  tertiary-fixed: '#ffdea8'
  tertiary-fixed-dim: '#fabc41'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5e4200'
  background: '#f0fbff'
  on-background: '#0f1e22'
  surface-variant: '#d5e5ea'
  brand-primary-hover: '#066D70'
  brand-deep-teal: '#07565B'
  surface-page: '#FAF9F6'
  surface-card: '#FFFFFF'
  surface-subtle: '#F1F4F2'
  text-secondary: '#657477'
  border-default: '#E1E8E5'
  border-subtle: '#EEF2F0'
  state-success: '#247A55'
  state-warning: '#9A6400'
  state-error: '#B42318'
typography:
  display-hero:
    fontFamily: IBM Plex Sans
    fontSize: 52px
    fontWeight: '700'
    lineHeight: 65px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: IBM Plex Sans
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg:
    fontFamily: IBM Plex Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: IBM Plex Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 34px
  headline-sm:
    fontFamily: IBM Plex Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  body-lg:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 30px
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-sm:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  gutter-lg: 2rem
  margin: 1rem
  margin-md: 2rem
  margin-lg: 4rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

# Aswan University Events Platform --- Design System

> **Purpose:** Visual and UX guidance for Google Stitch when generating the public website and admin dashboard for a university-wide events discovery platform.
>
> **Product direction:** University Editorial + Modern Digital Platform  
> **Primary language:** Arabic (RTL)  
> **Audience:** Students, faculty members, and visitors  
> **Status:** Initial design specification

---

## 1. Product Overview
A centralized public platform where students, faculty members, and visitors can discover university events, workshops, conferences, student activities, competitions, and cultural events across all university faculties of Aswan University, Egypt.

### Product Principles
- **Discovery First:** Clear, immediate access to upcoming university events.
- **Editorial & Photography-Led:** Generous whitespace, authentic imagery, clean cards, and rich hierarchy.
- **Official yet Welcoming:** Proud academic identity without bureaucratic visual clutter.
- **Arabic Native (RTL):** Natural Arabic typography with Cairo and IBM Plex Sans Arabic, proper directional flows.

---

## 2. Color Palette & Tokens

- **Brand Primary:** `#087F82` (Teal for primary CTAs, active states, key tags)
- **Brand Primary Hover:** `#066D70`
- **Brand Deep Teal:** `#07565B` (Hero accents, deep headers, footer backgrounds)
- **Brand Water Blue:** `#72A9D5` (Subtle secondary badges, event category accents)
- **Brand Gold Accent:** `#F5B83D` (Small highlight badges, featured event indicators)
- **Surface Page:** `#FAF9F6` (Warm off-white background)
- **Surface Card:** `#FFFFFF` (Clean white for event cards, search boxes, modals)
- **Surface Subtle:** `#F1F4F2` (Secondary backgrounds, faculty tiles)
- **Text Primary:** `#253438` (Charcoal primary headings and titles)
- **Text Secondary:** `#657477` (Muted metadata, dates, venues, categories)
- **Border Default:** `#E1E8E5` (Delicate structural dividers and card borders)
- **Border Subtle:** `#EEF2F0`
- **State Success:** `#247A55`
- **State Warning:** `#9A6400`
- **State Error:** `#B42318`

---

## 3. Typography (RTL First)
- **Font Family:** `Cairo`, `IBM Plex Sans Arabic`, system-ui, sans-serif
- **Scale:**
  - Hero Display: 48–56px, Bold (700), Line Height: 1.25
  - Section Heading: 26–32px, SemiBold (650–700)
  - Card Title: 18–22px, Bold (700)
  - Body Text: 16px, Regular (400), Line Height: 1.6
  - Metadata / Badges: 13–14px, Medium (500)

---

## 4. Components & Elevation
- **Corner Radii:** Controls (8–10px), Cards (14–16px), Chips/Badges (9999px pill or 8px soft radius).
- **Shadows:** Soft subtle elevation (`0 1px 3px rgba(0,0,0,0.05)`, `0 4px 20px -2px rgba(8,127,130,0.08)` on hover).
- **Event Cards:** 16:9 aspect ratio cover imagery with category badge overlay, faculty tag, date with icon, title, location, and clear detail affordance.
