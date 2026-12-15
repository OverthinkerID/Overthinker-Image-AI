<p align="center"><img src="assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

# OIA Design System

The interface uses a quiet workstation frame around active creative work. Product direction is local-first and cloud-ready; character is **tenang, presisi, editorial**. Richness belongs in canvases and previews, while navigation stays restrained. The signature is the grouped top navigation, keyboard search, and olive hairline framing.

## Tokens and type

| Token | Value | Use |
| --- | --- | --- |
| Primary olive | `#394F29` | Actions and selected states |
| Primary light | `#A7D487` | Dark theme emphasis |
| Dark background / surface / active | `#10120F` / `#191D17` / `#141812` | Dark theme layers |
| Primary / secondary text | `#F4F7F1` / `#A4AD9C` | Dark theme text |
| Accent | `#C5DD9E` | Limited highlight |
| Creative accents | `#F3E8D2`, `#D9824B`, `#E5C663`, `#6F97B2`, `#D46A5E` | Illustrations and previews only |

The interface uses the native system font stack (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, then available sans-serif fallbacks), so Apple platforms render in San Francisco without a remote font dependency. KPI values, dimensions, sizes, and pagination use monospace tabular numerals. Spacing follows 4px increments. Controls use 8–10px radii; cards use 12–16px. Keep weights near 400/500, using 600 for headings.

## Components

- `AppIcon` standardizes Lucide icons at 16/18px, 1.5 stroke, and current color.
- `TopNavigation` groups Explore, Create, Brand, Workspace, and System links, with search, notifications, and theme control.
- Mobile navigation has five destinations and safe-area padding; page content reserves bottom space.
- `CustomSelect`, `DataTable`, `ToastContext`, `NotificationCenter`, `EmptyState`, `LoadingSkeleton`, and `ConfirmDialog` provide shared interactions.
- Cards in a row should stretch equally; keep actions aligned at the bottom.

## Motion and accessibility

Use focused color, opacity, or transform transitions (150–200ms). Avoid glow, neon, gradient text, decorative blobs, and emoji in UI controls. Keep visible focus states, keyboard operation, clear labels, and touch targets of at least 44px. Dark/light contrast must be checked for each text/background pairing before release; no complete page-wide contrast audit is currently recorded.

## Design QC checklist

1. Quiet olive interface with no glow or gradient effects.
2. Consistent typography and tabular numerals for data.
3. 4px spacing rhythm.
4. Equal-height cards and nested radii.
5. Shared navigation on application routes.
6. Desktop, tablet, and mobile layouts with safe-area spacing.
7. Dark/light contrast verified for key states.
8. Search, menus, selects, dialogs, tables, and notifications work.
9. Local SVG assets render without broken links.
10. Keyboard focus, readable copy, and 44px mobile targets.
