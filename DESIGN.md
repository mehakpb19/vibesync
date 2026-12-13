# VibeSync UI system

## Color tokens

Colors are centralized in `app/globals.css`. Contrast ratios below use WCAG 2.x relative luminance calculations with the listed foreground and background colors. Accent-soft and danger-soft ratios use their rgba values composited over each listed surface.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#09090B` | App canvas |
| `--surface-1` | `#111315` | Cards, panels, elevated controls |
| `--surface-2` | `#181B1E` | Inputs, recessed tracks, hover fills |
| `--border` | `rgba(255,255,255,0.08)` | Subtle component boundaries |
| `--border-strong` | `rgba(255,255,255,0.16)` | Input and stronger control boundaries |
| `--text-primary` | `#F5F5F4` | Headings, values, active labels |
| `--text-secondary` | `#A1A1AA` | Body text, labels, placeholders |
| `--text-muted` | `#8A8F98` | Decorative metadata only |
| `--accent` | `#34D399` | Primary action, focus, live state |
| `--accent-hover` | `#6EE7B7` | Primary-action hover |
| `--accent-fg` | `#04130D` | Text on accent fills |
| `--accent-soft` | `rgba(52,211,153,0.12)` | Live and selected states |
| `--danger` | `#F87171` | Destructive hover affordance |
| `--danger-soft` | `rgba(248,113,113,0.10)` | Destructive hover fill |

### Text contrast checks

| Text / background pair | Contrast |
|---|---:|
| Primary / app canvas | 18.24:1 |
| Primary / surface 1 | 17.07:1 |
| Primary / surface 2 | 15.85:1 |
| Secondary / app canvas | 7.76:1 |
| Secondary / surface 1 | 7.27:1 |
| Secondary / surface 2 | 6.75:1 |
| Muted / app canvas | 6.12:1 |
| Muted / surface 1 | 5.73:1 |
| Muted / surface 2 | 5.32:1 |
| Accent / app canvas | 10.35:1 |
| Accent / surface 1 | 9.69:1 |
| Accent / surface 2 | 9.00:1 |
| Accent-hover / app canvas | 13.05:1 |
| Accent-hover / surface 1 | 12.22:1 |
| Accent-hover / surface 2 | 11.35:1 |
| Primary / accent-soft composited over app canvas | 15.36:1 |
| Primary / accent-soft composited over surface 1 | 13.85:1 |
| Primary / accent-soft composited over surface 2 | 12.63:1 |
| Accent / accent-soft composited over app canvas | 8.72:1 |
| Accent / accent-soft composited over surface 1 | 7.86:1 |
| Accent / accent-soft composited over surface 2 | 7.17:1 |
| Accent foreground / accent fill | 9.89:1 |
| Accent foreground / accent-hover fill | 12.48:1 |
| Danger / app canvas | 7.19:1 |
| Danger / surface 1 | 6.73:1 |
| Danger / danger-soft composited over app canvas | 6.50:1 |
| Danger / danger-soft composited over surface 1 | 5.95:1 |
| Danger / danger-soft composited over surface 2 | 5.44:1 |

All listed text pairs exceed WCAG AA for normal text (4.5:1). The accent focus indicator also exceeds 3:1 against all three surfaces (9.00:1 minimum). Subtle resting borders are decorative; keyboard focus is indicated by the stronger 2px accent outline.

## Typography

Geist is used throughout. Headings are semibold with `-0.02em` tracking; body and input text use 14–16px.

| Size | Intended use |
|---:|---|
| 12px | Uppercase field labels and compact divider labels |
| 14px | Body, helper, buttons, search results |
| 16px | Inputs and supporting copy |
| 20px | Product and component headings |
| 28px | Section headings when needed |
| 40px | Login brand heading |

Numerals use Geist Mono for the room code. YouTube’s embedded player retains its native timestamp typography and controls.

## Spacing, radius, elevation

- Use a 4px base spacing unit, with 8px as the common layout increment.
- Controls and inputs use 12px corners; primary cards use 20px corners.
- Elevated cards use one shared shadow: `0 24px 48px -12px rgba(0,0,0,0.6)`.
- Primary actions alone receive the accent shadow: `0 8px 24px -8px rgba(52,211,153,0.45)`.
- Interactive transitions use 150ms ease-out. Reduced-motion preferences disable animations and transitions.

## Button hierarchy

- **Primary:** one clear action per context; accent fill with accent-foreground text. On login, an empty Room ID makes **Create room** primary; any entered Room ID makes **Join room** primary. Priority updates as the field changes.
- **Secondary:** transparent fill, strong border, primary text; hover uses surface 2.
- **Utility:** copy action stays quiet, includes the room code in a monospace chip, and changes to a brief “Copied” confirmation.
- **Destructive:** Exit room is a text-only ghost action; danger text and soft fill appear only on hover.
- Buttons are at least 44px tall, have visible focus, hover and active feedback, and show a text loading state while the room action is pending. Disabled text remains secondary-colored rather than fading.

## Component states

| State | Treatment |
|---|---|
| Default | Layered surfaces, readable text, restrained borders |
| Hover | Surface or text shifts; destructive controls use danger-soft |
| Focus | 2px accent outline with 2px offset; inputs use accent border and ring |
| Active | Small 1px press translation on primary and secondary actions |
| Disabled | Dimmed surface with full-strength secondary text |
| Loading | CTA label changes to “Creating room…” or “Joining room…” and prevents duplicate activation |

## Do / don’t

- Do use the semantic tokens and preserve the single-accent action hierarchy.
- Do keep helper text and placeholders at secondary-text contrast.
- Do keep keyboard focus visible and respect reduced-motion preferences.
- Don’t add a second accent, glow, or filled destructive button.
- Don’t use muted text for instructions, placeholders, or other essential copy.
- Don’t replace the YouTube iframe’s playback controls with a visual-only imitation.

## Contrast review

Text pairs used by the login form, room header, sidebar, search rows, chat, validation messages, and buttons are covered by the token-pair calculations above. **No text contrast failures were found** in the redesigned UI.
