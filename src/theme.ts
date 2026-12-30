/**
 * The view's look as design tokens, resolved the way NSH UI (https://ui.nsh.dev) does: a component token of
 * the app's theme (`graph-edge`), else the semantic token it derives from (`muted-foreground`), else a fixed
 * default. NSH gives `undefined` for a token no theme file has, so an app without NSH UI gets the defaults and
 * one with it gets its radii, shadows and focus ring. Plain TypeScript: `read` is NSH's `token` in the view.
 */
import { OTHER, PALETTE_DARK, PALETTE_LIGHT, withAlpha } from "./palette";
import type { RenderTheme } from "./render";
import type { GraphColors } from "./types";

/** Gives a token of the theme by name; `undefined` for one it does not have. */
export type TokenReader = (name: string) => unknown;

const colorOf = (read: TokenReader, name: string): string | undefined => {
  const v = read(name);
  return typeof v === "string" && v !== "" ? v : undefined;
};

const numberOf = (read: TokenReader, name: string): number | undefined => {
  const v = read(name);
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
};

/** The palette with the slots the theme sets (`graph-1` to `graph-8`) in place of the built-in hues. */
function paletteOf(read: TokenReader, base: readonly string[]): readonly string[] {
  const set = base.map((_, i) => colorOf(read, `graph-${i + 1}`));
  // The built-in array itself when nothing is set: caches compare palettes by identity.
  return set.some((c) => c !== undefined) ? base.map((c, i) => set[i] ?? c) : base;
}

/** What the canvas draws with: the view's `colors`, else the theme's `graph-*` tokens, else its semantic ones. */
export function resolveRenderTheme(read: TokenReader, dark: boolean, colors: GraphColors = {}, fontFamily?: string): RenderTheme {
  const foreground = colorOf(read, "foreground") ?? (dark ? "#fafafa" : "#0a0a0a");
  const muted = colorOf(read, "muted-foreground") ?? "#737373";
  const background = colors.background ?? colorOf(read, "graph-background");
  const edge = colors.edge ?? colorOf(read, "graph-edge");
  return {
    background: background ?? null,
    text: colors.text ?? colorOf(read, "graph-foreground") ?? foreground,
    surface: colors.surface ?? background ?? colorOf(read, "background") ?? (dark ? "#0a0a0a" : "#ffffff"),
    edge: edge ?? withAlpha(muted, dark ? 0.55 : 0.5),
    edgeHighlight: colors.edgeHighlight ?? colorOf(read, "graph-edge-active") ?? withAlpha(foreground, 0.85),
    edgeText: colors.edgeText ?? colorOf(read, "graph-edge-foreground") ?? muted,
    selection: colors.selection ?? colorOf(read, "graph-selection") ?? colorOf(read, "primary") ?? foreground,
    palette: colors.palette ?? paletteOf(read, dark ? PALETTE_DARK : PALETTE_LIGHT),
    other: colors.other ?? colorOf(read, "graph-other") ?? OTHER,
    fontFamily: fontFamily ?? colorOf(read, "font-sans") ?? "system-ui",
    // Edges take their nodes' colors unless the app or its theme gave them one.
    edgeTint: edge === undefined,
  };
}

/** The tooltip card's look: a popup surface, so it reads the `popover-*` family. */
export interface PopupLook {
  background: string | undefined;
  foreground: string | undefined;
  border: string | undefined;
  borderWidth: number;
  radius: number;
  paddingX: number;
  paddingY: number;
  gap: number;
  shadow: string | undefined;
}

export function resolvePopup(read: TokenReader): PopupLook {
  const spacing = numberOf(read, "spacing") ?? 4;
  const radius = numberOf(read, "radius") ?? 10;
  return {
    background: colorOf(read, "popover"),
    foreground: colorOf(read, "popover-foreground"),
    border: colorOf(read, "popover-border") ?? colorOf(read, "border"),
    borderWidth: numberOf(read, "border-width") ?? 1,
    radius: Math.max(0, numberOf(read, "popover-radius") ?? numberOf(read, "radius-md") ?? radius - 2),
    paddingX: spacing * 2.5,
    paddingY: spacing * 1.5,
    gap: spacing / 2,
    shadow: shadowOf(numberOf(read, "popover-shadow") ?? 3, colorOf(read, "shadow") ?? "#000000"),
  };
}

/** Tailwind 4's `shadow-xs` to `shadow-lg`, as NSH UI's shadow levels 1 to 4: offset y, blur, spread, opacity. */
const SHADOWS: readonly (readonly [number, number, number, number])[][] = [
  [],
  [[1, 2, 0, 0.05]],
  [[1, 3, 0, 0.1], [1, 2, -1, 0.1]],
  [[4, 6, -1, 0.1], [2, 4, -2, 0.1]],
  [[10, 15, -3, 0.1], [4, 6, -4, 0.1]],
];

/** The `boxShadow` of a level (0 none, 4 the deepest; rounded and clamped); undefined for none. */
export function shadowOf(level: number, color: string): string | undefined {
  const layers = SHADOWS[Math.max(0, Math.min(4, Math.round(level)))];
  if (layers.length === 0) return undefined;
  return layers.map(([y, blur, spread, a]) => `0px ${y}px ${blur}px ${spread}px ${withAlpha(color, a)}`).join(", ");
}

/** The canvas's keyboard focus ring. The theme may restyle it, never remove it: it is at least 1 point wide. */
export function resolveFocusRing(read: TokenReader): { width: number; color: string } {
  const ring = colorOf(read, "ring") ?? "#a1a1a1";
  const opacity = numberOf(read, "ring-opacity") ?? 1;
  return {
    width: Math.max(1, numberOf(read, "ring-width") ?? 2),
    color: opacity > 0 && opacity < 1 ? withAlpha(ring, opacity) : ring,
  };
}

/** How far outside a control of `height` presses count on a touch screen, to make up the smallest target. */
export function touchSlop(read: TokenReader, height: number): number {
  return Math.max(0, Math.ceil(((numberOf(read, "touch-target") ?? 44) - height) / 2));
}
