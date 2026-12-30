// How the view, the tooltip and the legend take their look from the theme's tokens, and their words from the app.
import { afterEach, describe, expect, test } from "nsh/test";
import { GraphEngine } from "../src/engine";
import { DEFAULT_LABELS, graphLabels, setGraphLabels } from "../src/labels";
import { OTHER, PALETTE_DARK, PALETTE_LIGHT, withAlpha } from "../src/palette";
import { resolveFocusRing, resolvePopup, resolveRenderTheme, shadowOf, touchSlop, type TokenReader } from "../src/theme";
import { tooltipInfo } from "../src/tooltip";

const from = (tokens: Record<string, unknown>): TokenReader => (name) => tokens[name];
/** What every NSH app has (shadcn/ui's tokens), without NSH UI's. */
const BASE = {
  foreground: "#111111ff", background: "#ffffffff", "muted-foreground": "#666666ff", primary: "#2563ebff",
  popover: "#fefefeff", "popover-foreground": "#222222ff", border: "#e5e5e5ff", ring: "#a1a1a1ff", radius: 10,
};

describe("canvas theme", () => {
  test("without graph tokens it derives from the semantic ones, edges tinted", () => {
    const t = resolveRenderTheme(from(BASE), false);
    expect(t).toEqual({
      background: null, text: BASE.foreground, surface: BASE.background,
      edge: withAlpha(BASE["muted-foreground"], 0.5), edgeHighlight: withAlpha(BASE.foreground, 0.85),
      edgeText: BASE["muted-foreground"], selection: BASE.primary, palette: PALETTE_LIGHT, other: OTHER,
      fontFamily: "system-ui", edgeTint: true,
    });
    // The arrays themselves: caches compare palettes by identity.
    expect(t.palette === PALETTE_LIGHT).toBe(true);
    expect(resolveRenderTheme(from(BASE), true).palette === PALETTE_DARK).toBe(true);
  });

  test("graph tokens win over the semantic ones, and the view's props over both", () => {
    const read = from({
      ...BASE, "graph-background": "#f0f0f0ff", "graph-edge": "#ff0000ff", "graph-selection": "#00ff00ff",
      "graph-2": "#123456ff", "font-sans": "Inter",
    });
    const t = resolveRenderTheme(read, false);
    expect(t.background).toBe("#f0f0f0ff");
    expect(t.surface).toBe("#f0f0f0ff"); // captions' halos match what is behind them
    expect(t.edge).toBe("#ff0000ff");
    expect(t.edgeTint).toBe(false);
    expect(t.selection).toBe("#00ff00ff");
    expect(t.fontFamily).toBe("Inter");
    // One slot changes; the others keep their hues, so categories stay apart.
    expect(t.palette).toEqual(PALETTE_LIGHT.map((c, i) => (i === 1 ? "#123456ff" : c)));

    const own = resolveRenderTheme(read, false, { edge: "#0000ff", palette: ["#abcdef"] }, "Menlo");
    expect(own.edge).toBe("#0000ff");
    expect(own.palette).toEqual(["#abcdef"]);
    expect(own.fontFamily).toBe("Menlo");
  });

  test("a token of the wrong kind is passed over", () => {
    expect(resolveRenderTheme(from({ ...BASE, "graph-selection": 4 }), false).selection).toBe(BASE.primary);
    expect(resolvePopup(from({ ...BASE, "popover-radius": "#fff" })).radius).toBe(8);
  });
});

describe("popup, focus ring and touch target", () => {
  test("the tooltip's defaults, and NSH UI's tokens over them", () => {
    expect(resolvePopup(from(BASE))).toMatchObject({ radius: 8, borderWidth: 1, border: BASE.border, paddingX: 10, paddingY: 6, gap: 2 });
    expect(resolvePopup(from({ ...BASE, "popover-radius": 3, "popover-border": "#010101ff", "popover-shadow": 0, spacing: 6 })))
      .toMatchObject({ radius: 3, border: "#010101ff", shadow: undefined, paddingX: 15, paddingY: 9 });
    // `radius: 0` squares it; a radius-md of calc(0 - 2px) does not go negative.
    expect(resolvePopup(from({ ...BASE, radius: 0 })).radius).toBe(0);
    expect(resolvePopup(from({ ...BASE, "radius-md": -2 })).radius).toBe(0);
  });

  test("shadow levels are clamped, and take the shadow color", () => {
    expect(shadowOf(0, "#000000")).toBe(undefined);
    expect(shadowOf(1, "#ff0000")).toBe("0px 1px 2px 0px rgba(255, 0, 0, 0.050)");
    expect(shadowOf(9, "#000000")).toBe(shadowOf(4, "#000000"));
  });

  test("the focus ring follows the theme but never goes away", () => {
    expect(resolveFocusRing(from(BASE))).toEqual({ width: 2, color: BASE.ring });
    expect(resolveFocusRing(from({ ...BASE, "ring-width": 3, "ring-opacity": 0.5 }))).toEqual({ width: 3, color: withAlpha(BASE.ring, 0.5) });
    expect(resolveFocusRing(from({ ...BASE, "ring-width": 0, "ring-opacity": 0 }))).toEqual({ width: 1, color: BASE.ring });
  });

  test("a small control's slop makes up the touch target", () => {
    expect(touchSlop(from({}), 20)).toBe(12);
    expect(touchSlop(from({ "touch-target": 48 }), 20)).toBe(14);
    expect(touchSlop(from({}), 60)).toBe(0);
  });
});

describe("labels", () => {
  afterEach(() => setGraphLabels(null));

  const info = () => {
    const e = new GraphEngine({ reduceMotion: true });
    e.setData({ nodes: [{ id: "a" }, { id: "b" }], edges: [{ from: "a", to: "b" }] });
    return tooltipInfo(e, { kind: "node", node: e.node("a")! }, PALETTE_LIGHT);
  };

  test("the app's words replace the English ones; those left out stay", () => {
    setGraphLabels({ node: "节点", relationshipCount: (n) => `${n} 条关系`, group: undefined });
    expect(info()).toMatchObject({ kicker: "节点", detail: "1 条关系" });
    expect(graphLabels().group).toBe("Group");
    expect(graphLabels().loading).toBe(DEFAULT_LABELS.loading);
    setGraphLabels(null);
    expect(info()).toMatchObject({ kicker: "Node", detail: "1 relationship" });
  });

  test("a function is asked each time, so the words can follow a locale", () => {
    let zh = false;
    setGraphLabels(() => (zh ? { node: "节点" } : {}));
    expect(info().kicker).toBe("Node");
    zh = true;
    expect(info().kicker).toBe("节点");
  });
});
