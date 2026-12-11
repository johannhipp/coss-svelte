# Changelog

All notable changes to this project will be documented in this file.

This project follows semantic versioning. The component and theme packages use synchronized versions.

## Unreleased

- Prevent cross-axis movement on a Drawer handle from triggering its close button.
- Use the width of right-positioned Drawers when calculating proportional drag-to-dismiss distance.
- Drag the handle of a right-positioned Drawer outward to dismiss it; inward drags are damped without dismissing.
- Respect editor shortcuts in open and closed Shadow DOM without suppressing Sidebar shortcuts in light-DOM custom-element wrappers.
- Synchronize persisted SidebarProvider open state across same-origin tabs.
- Reset persisted SidebarProvider state to its default when another tab removes the storage key.
- Keep the newest Toast visible when the notification stack overflows, while allowing older notifications to be reached by scrolling.
- Keep large Toast stacks within the viewport and scrollable so older notifications remain reachable.
- Support accessible action buttons in managed and standalone Toast notifications.
- Allow Toast notifications to select polite or assertive live-region announcements.
- Disable Drawer transitions when the user requests reduced motion.
- Detect Drawer flick dismissal from recent pointer movement instead of press duration.
- Keep SidebarProvider storage persistence safe when the browser exposes no `localStorage` object.
- Restore SidebarProvider state when its `storageKey` changes instead of writing stale state into the new key.
- Allow SidebarProvider open state to opt in to SSR-safe localStorage persistence with `storageKey`.
- Clear Toast swipe state when its active pointer is canceled or capture is lost.
- Keep server-side Toast manager calls from storing notifications across rendered requests; notification lifecycle remains client-only.
- Add an overridable Ctrl/Cmd+B shortcut to toggle `SidebarProvider`, while leaving editable fields and editors untouched.
- Require a minimum travel distance before Drawer gesture velocity can dismiss it.
- Keep the Drawer close handle responsive after a canceled drag gesture.
- Improve destructive outline button text contrast against light backgrounds.
- Support horizontal swipe dismissal for Toast notifications.
- Remove the `DotMatrixText` component.
- Promote `Drawer`, `Sidebar`, and `Toast` to stable first-party components.
- Add `toastManager.promise` for loading, success, and error notification transitions.
- Add `toastManager.update` to change active Toast content and timeout.
- Pause Toast auto-dismiss while a notification is hovered or contains keyboard focus.
- Keep Toast notifications alive for durations beyond the platform timeout limit.
- Fix alert dialog focus restoration when rapidly closing the dialog.
- Drain context-menu scroll-lock cleanup before the test environment is torn down.

## 0.2.0 - 2026-11-10

- Render the first convenience Tabs panel's supplied content, including after switching away and back.
- Keep Field description and error associations current as messages appear, disappear, or receive custom IDs; deduplicate caller-provided IDs on Input and Textarea while preserving SSR associations.
- Cancel stale Toast timers when a timed toast is replaced with a persistent toast.
- Honor canceled NumberField form resets after event propagation and clear queued resets on teardown.
- Correct vertical Slider track and range geometry for single and multiple thumbs, while preserving utility and inline-style size overrides.
- Keep checked Switch thumbs inside their tracks in RTL layouts and remove the duplicate pseudo thumb from ContextMenu switches. Verify RTL styling in the optimized production build.
- Replace the frozen bright Skeleton shimmer gradient with a static muted fill when reduced motion is requested, while retaining the normal shimmer otherwise.
- Extend runtime, SSR, hydration, and Chromium browser regressions; record the component visual review and existing branch-preview/main-production deployment checks.
- Add the experimental, accessible DotMatrixText component with configurable motion.
- Deploy documentation and the component registry to Cloudflare Workers.
- Support npm's current pack output in release verification scripts.

## 0.1.2 - 2026-11-10

- Pointed npm package homepages to the Cloudflare-hosted documentation.

## 0.1.1 - 2026-08-26

- Pointed both npm package homepages to the public coss-svelte documentation site.

## 0.1.0 - 2026-08-26

- Published 52 stable Svelte component roots with generated declarations and metadata.
- Included experimental Drawer, Sidebar, and Toast exports with documented limitations.
- Added the `@coss-svelte/theme` Tailwind CSS 4 theme package.
- Added the preview copy-and-own registry, schemas, Markdown routes, and `llms.txt` agent map.
- Added clean SvelteKit consumer, SSR, docs, browser, and two-package tarball release checks.
