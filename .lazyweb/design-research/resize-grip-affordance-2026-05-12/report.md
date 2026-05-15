# Design Research: Resize Grip Affordance

## TL;DR
Resizable panels should show a small lower-right grip, but the grip should live in panel chrome or reserved corner space, not on top of scrollable content. For this board, the best fix is a small dotted corner grip placed after the link grid, outside the scroll viewport.

## Recommendations / Next Steps
1. **Use a size-grip affordance only at the lower-right corner** — Microsoft documents the size grip as a lower-right window element used for resizing, so the interaction target should stay there rather than appearing as an arbitrary floating triangle.
2. **Reserve space outside the scrollable area** — examples and platform guidance around status bars imply the grip belongs in a stable chrome area; when content scrolls, the grip should not sit on top of the scrollbar or the last row.
3. **Prefer subtle dots over a large triangle for this board** — the current visual language is soft, translucent, and small-control oriented. A three-dot corner grip reads as draggable/resizable without adding a heavy triangular artifact.

```
┌─────────────────────────┐
│ Link inventory header   │
├─────────────────────────┤
│ scrollable link grid    │
│ Mail Calendar Notion    │
│ YouTube Drive GitHub    │
├──────────────────────┬──┤
│                      │••│
└──────────────────────┴──┘
```

## Patterns
- The resize affordance is usually anchored to the lower-right corner.
- It is a small utility signal, not a decorative mark.
- When there is a status bar or footer, the grip belongs there.
- Scrollable content needs reserved bottom/right space or a separate footer so resize controls do not collide with scrollbars.

## Anti-Patterns
- Large triangle overlays on top of content.
- Resize marks drawn inside the same visual zone as the scrollbar.
- Handles that look like content, warning markers, or decorative folded paper.

## Findings
Microsoft's Size Grip reference defines the grip as a lower-right resize element with a dedicated accessible role. Windows status bar documentation describes sizing grips as part of a status bar/right end area, which supports treating the grip as panel chrome rather than scroll content. DevExpress and WinForms documentation also expose size grip visibility as a property on status/status-bar-like controls, reinforcing that this is a small window-control affordance rather than a content decoration.

## Sources
- [Microsoft Learn: Size Grip](https://learn.microsoft.com/en-us/windows/win32/winauto/size-grip)
- [Microsoft Learn: Status Bars](https://learn.microsoft.com/en-us/windows/win32/controls/status-bars)
- [Microsoft Learn: StatusBar.SizingGrip](https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.statusbar.sizinggrip)
- [DevExpress WPF: StatusBarControl.ShowSizeGrip](https://docs.devexpress.com/WPF/DevExpress.Xpf.Bars.StatusBarControl.ShowSizeGrip)
