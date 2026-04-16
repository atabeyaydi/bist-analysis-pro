# UI Diagnostics

## Preview findings after initial BIST landing-page implementation

The preview confirms that the page compiles, but the layout polish is incomplete. The most visible issues are:

1. The sticky navigation links render with default browser-like blue styling rather than the intended muted amber-on-dark treatment.
2. The language toggle area appears as a plain light rectangle instead of a refined premium control.
3. The hero section hierarchy is readable, but spacing between chips, navigation, and KPI blocks still feels under-composed relative to the intended premium financial aesthetic.
4. KPI cards and header structure are present, yet the visual system is not fully expressing the expected glassmorphism, spacing, and tonal layering.

## Likely next-step focus

The next iteration should prioritize replacing any component styles that are fighting the global theme, tightening header composition, and using simpler bespoke markup for navigation and the language switcher if shared component defaults continue to conflict with the desired design.

## Clean preview confirmation

The clean screenshot confirms that the page is functional but still visually flatter than intended. The header text, navigation, and language toggle remain materially less styled than expected, and several card surfaces are not yet reading as premium glass or elevated panels in the viewport. The issue is not annotation overlay; it is genuine under-expression of the intended design system in the current render.

This suggests the next iteration should simplify the layout primitives further and explicitly strengthen visible panel backgrounds, borders, padding, and hierarchy rather than relying on subtle token-based styling alone.

## HMR verification after WebSocket fix

After updating the middleware-mode Vite HMR settings in `server/_core/vite.ts`, the affected preview URL with `?from_webdev=1` loaded successfully and the browser console returned no output during verification. This indicates the prior Vite fallback WebSocket error is no longer reproducing in the checked preview state.
