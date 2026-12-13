# UI redesign changelog

## `/login`

- Consolidated the form into a centered, elevated card with consistent tokenized inputs and helper text for a calmer first impression.
- Made the primary action respond to Room ID entry so users can immediately tell whether they are creating or joining.
- Added a clear OR divider and secondary action to preserve both entry paths without competing calls to action.

## Room page

- Added a compact listener status beside the brand and grouped room-code copying with the header utilities for faster orientation.
- Reframed the player and search/chat panel with shared card, input, and focus styles to make the workspace feel cohesive.
- Refined search rows and empty states, and kept chat composition anchored at the bottom for a clearer interaction flow.

## Shared system

- Centralized color, radius, elevation, and focus tokens to keep contrast and component styling consistent.
- Added reduced-motion handling and visible keyboard focus to support accessible navigation.
- Preserved existing routes, room actions, realtime data, and YouTube synchronization behavior.
