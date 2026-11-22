# 0003. The Viewport tool frames the app in a same-origin iframe

Status: Accepted

## Context

Media queries, and so every responsive Tailwind class, follow the browser window. Resizing an element on the page doesn't change what a page at a phone's width looks like. Only an iframe gives the page a viewport of the device's width.

## Decision

- The Viewport tool shows the app in a same-origin iframe of the current page, centred beside the bar, scaled down to fit and resizable from grips on its sides, as in Chrome's device mode. The frame loads the URL the page had when it was framed. Resizing keeps the framed page as it is.
- A page in a toolbelt frame (`data-toolbelt-frame`, detected through `window.frameElement`, so same-origin only) renders no toolbelt of its own (`InFrame`). It also hides the framework's dev indicators, since the page around it shows its own. The hide shortcut is handed up to the outer toolbelt, which can't hear keys pressed while the frame has focus.
- The dev indicators are hidden with adopted stylesheets on their shadow roots rather than a `<style>` element, which the framework could remove when it re-renders its overlay. A `MutationObserver` on `<body>` catches overlays that mount after the page. This is best effort against framework internals; error overlays stay. See the `tech debt` issue on `FRAME_HIDDEN_INDICATORS`.
- Every tool that looks at the page also works on the framed page:
  - The picker reads elements across the frame by duck typing, since an element in the frame isn't an instance of this window's `Element`. It offsets and scales their rects into this page's coordinates, but labels an element with its own size, not the size the frame shows it at.
  - Design tokens reads tokens per document and per mode, since the framed page can be in a different mode. It sets the `dark` class on both documents.
  - Screenshot captures the framed page at the frame's size.
- The stage is a backdrop over the page, rendered into the toolbelt's window layer below every window. It runs under the dock to the page's edge. While it shows, the page under it doesn't scroll. During a grip drag, an overlay holds the resize cursor and keeps the iframe from taking the pointer. The frame stays centred, so a side moves half of what the frame grows, and the size changes by twice the drag, which keeps the grip under the pointer.
- If the tool is hidden in the settings, it can't unframe the app, so the stage stops showing. The stage mounts only once a window layer exists, so only in the browser.
- Pages built to be shown in a frame on the site (`/demo/compare`) are `noindex` and exactly one screen tall with `overflow: hidden`, so the toolbelt's padding for its bar can't add a scroll.

## Consequences

- A cross-origin parent leaves `frameElement` null, so the frame detection only works same-origin. That's the only case the tool creates.
- Code that compares against `Element`, `CSSStyleRule` and the like must use the document's own window (`doc.defaultView`) to work in the frame.

## Where

`registry/toolbelt/tools/viewport.tsx`, `registry/toolbelt/toolbar/toolbelt.tsx` (`InFrame`, `isInToolbeltFrame`, `FRAME_HIDDEN_INDICATORS`), `toolbelt-picker.tsx` (`isPickable`, `pageRect`), `design-tokens.tsx`, `screenshot.tsx`, `app/demo/compare/`.
