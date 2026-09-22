# XP.css Migration

## Installed

- Package: `xp.css`
- Theme imported for docs route only via [`src/app/components/layout.tsx`](src/app/components/layout.tsx)
- Active theme file: `xp.css/dist/XP.css`

## What is now using official XP.css markup

- `XpButton`
- `XpInput`
- `XpCheckbox`
- `XpRadio`
- `XpSelect`
- `XpGroupBox`
- `XpTabs`
- `XpWindowContainer`
- `XpWindowTitleBar`
- `XpStatusBar`
- `XpProgressBar`
- `XpTreeView`

These wrappers now render semantic HTML that matches the package docs instead of custom fake controls.

## What still remains custom

- `XpTaskbar`
- `XpSystemTray`
- `XpStartMenu`
- `XpToolbar`
- `XpAddressBar`
- `XpContextMenu`
- `XpScrollBar`
- `XpScrollFrame`
- `XpListView`
- `XpIconButton`
- `XpIconTile`
- multiplayer cursor/presence UI

Reason:
- `xp.css` does not implement taskbar, start menu, desktop shell, window drag/resize, realtime multiplayer, or custom explorer toolbars.

## Recommended migration rule

- Use `xp.css` for native controls and window chrome.
- Keep custom components for shell pieces the package does not provide.
- Prefer semantic HTML first, then add only the minimum custom CSS needed around it.
