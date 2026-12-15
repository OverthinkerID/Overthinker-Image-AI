<p align="center"><img src="assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

# OIA Brand Asset Usage Guidelines

## 1. Clear Space & Sizing

- Maintain a minimum clear space equal to **1× the inner frame width** around all sides of the OIA symbol and lockups.
- Minimum digital display size:
  - Symbol / Favicon: `16×16 px` (`oia-favicon.svg`)
  - Horizontal Lockup: `100 px` width minimum
  - Vertical Lockup: `100 px` width minimum

## 2. Background & Contrast Rules

- **Dark Surfaces (`#10120F`, `#141812`, `#191D17`):** Use `oia-lockup-horizontal-dark.svg`, `oia-mark-dark.svg`, or `oia-mono-light.svg`.
- **Light Surfaces (`#F4F7F1`, `#FFFFFF`):** Use `oia-lockup-horizontal-light.svg`, `oia-mark-light.svg`, or `oia-mono-dark.svg`.
- **GitHub Markdown (`README.md` / Docs):** Always wrap SVG lockups with `<picture>` + `prefers-color-scheme` (`dark` -> `*-dark.svg`/`oia-mono-light.svg`, `light` -> `*-light.svg`/`oia-mono-dark.svg`) and use explicit hex fills (not `currentColor`, which GitHub strips/isolates inside `<img>`).

## 3. Do's and Don'ts

- **Do** use the exact vector SVG assets in `docs/assets/brand/` and `apps/web/public/`.
- **Do** keep aspect ratios locked via each SVG's `viewBox`.
- **Don't** alter, redraw, stretch, rotate, or recolor the Ribbon Ligature `O(I.A)` geometry outside the official monochrome dark/light variants.
- **Don't** place the dark monochrome logo on dark olive backgrounds or the white monochrome logo on light backgrounds.
