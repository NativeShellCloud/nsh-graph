/**
 * The words the components say themselves (the tooltip, the legend, what screen readers hear): English unless
 * the app gives its own with `setGraphLabels`. Counts are functions, so each language does its own plurals.
 */
export interface GraphLabels {
  /** On the canvas while the first large graph loads. */
  loading: string;
  /** What screen readers call a graph without an `accessibilityLabel`. */
  graph: string;
  /** What screen readers call the legend. */
  legend: string;
  /** Nodes without a category or group in the legend, unless it has an `emptyLabel`. */
  other: string;
  showLess: string;
  showMore: (hidden: number) => string;
  /** The tooltip's small line, for a node without a category or group. */
  node: string;
  group: string;
  relationship: string;
  relationships: string;
  /** The tooltip's title for an edge without a caption. */
  edge: string;
  relationshipCount: (n: number) => string;
  memberCount: (n: number) => string;
  /** The graph's size, for screen readers. */
  size: (nodes: number, edges: number) => string;
  collapsedGroups: (n: number) => string;
  /** The selection, for screen readers. `caption` is null for an edge without one. */
  selectedNode: (caption: string) => string;
  selectedNodes: (n: number) => string;
  selectedEdge: (caption: string | null) => string;
  selectedEdges: (n: number) => string;
  selectedGroup: (label: string, members: number) => string;
  /** The keyboard's use, for screen readers. */
  keyboardHint: (multiSelect: boolean) => string;
}

const counted = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

export const DEFAULT_LABELS: Readonly<GraphLabels> = {
  loading: "Loading…",
  graph: "Graph",
  legend: "Legend",
  other: "Other",
  showLess: "Show less",
  showMore: (n) => `+${n} more`,
  node: "Node",
  group: "Group",
  relationship: "Relationship",
  relationships: "Relationships",
  edge: "Edge",
  relationshipCount: (n) => counted(n, "relationship"),
  memberCount: (n) => counted(n, "member"),
  size: (nodes, edges) => `${nodes} nodes, ${edges} edges`,
  collapsedGroups: (n) => `${counted(n, "group")} collapsed`,
  selectedNode: (caption) => `selected ${caption}`,
  selectedNodes: (n) => `${n} nodes selected`,
  selectedEdge: (caption) => `selected ${caption ?? "edge"}`,
  selectedEdges: (n) => `selected ${n} edges`,
  selectedGroup: (label, members) => `selected group ${label} of ${members} nodes, collapsed`,
  keyboardHint: (multiSelect) =>
    multiSelect
      ? "Arrow keys move between nodes, Shift adds them to the selection, Enter opens one, plus and minus zoom, 0 fits"
      : "Arrow keys move between nodes, Enter opens one, plus and minus zoom, 0 fits",
};

let custom: (() => Partial<GraphLabels>) | null = null;

/**
 * Sets the app's words, over the English ones; null goes back to those. Call it before mounting. Given a
 * function, it is asked each time a word is shown: one that reads a signal (the app's locale) has the words
 * on screen follow it.
 */
export function setGraphLabels(labels: Partial<GraphLabels> | (() => Partial<GraphLabels>) | null): void {
  custom = labels === null ? null : typeof labels === "function" ? labels : () => labels;
}

/** The words in use. Read it where they are shown, so they follow a function's signals. */
export function graphLabels(): Readonly<GraphLabels> {
  if (custom === null) return DEFAULT_LABELS;
  const merged: GraphLabels = { ...DEFAULT_LABELS };
  for (const [key, value] of Object.entries(custom())) {
    if (value !== undefined) (merged as unknown as Record<string, unknown>)[key] = value;
  }
  return merged;
}
