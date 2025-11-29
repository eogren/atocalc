# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a client-side web calculator for Aeon: Trespass Odyssey, a tabletop RPG. The app calculates probabilities for various dice rolls and combat mechanics.

## Development Commands

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build production bundle
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

## Architecture

**Tech Stack:**
- Vite + React 19
- Tailwind CSS v4 (uses new `@tailwindcss/postcss` package)
- Pure client-side application (no backend)

**Project Structure:**
- `src/App.jsx` - Main app shell with dark theme layout
- `src/components/` - Calculator components
- `src/index.css` - Tailwind imports (uses v4 syntax: `@import "tailwindcss"`)

**Key Implementation Details:**

1. **Tailwind CSS v4 Configuration:**
   - Uses `@tailwindcss/postcss` plugin (not `tailwindcss` directly)
   - CSS file must use `@import "tailwindcss"` instead of `@tailwind` directives
   - PostCSS config at `postcss.config.js` references `@tailwindcss/postcss`

2. **Calculator Pattern:**
   - All calculators track input state and results separately
   - Implement "stale results" warning when inputs change after calculation
   - Use two-column grid layout (inputs left, results right) for better UX
   - Results panel shows placeholder when no calculation has been run

3. **Probability Calculations:**
   - Game uses d10 dice with modifiers
   - Binomial distribution for multi-dice probabilities
   - Single die hit probability calculated as: `(10 - effectiveTarget + 1) / 10`
   - Effective target = target number - modifier

## Adding New Calculators

When adding new game mechanic calculators:
1. Create component in `src/components/`
2. Use the existing Calculator component as a template
3. Maintain the two-column layout pattern
4. Include stale results warning system
5. Use color coding: red (bad), yellow (neutral), green (good)
