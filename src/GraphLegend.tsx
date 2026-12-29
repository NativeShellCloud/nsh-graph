/**
 * `<GraphLegend>`: the categories (or groups) a `GraphView` shows, with their colors and counts, so node
 * color never carries meaning alone.
 */
import { computed, effect, signal, Text, token, View, type StyleProp, type TextStyle, type Tokens, type ViewStyle } from "nsh";
import type { GraphController } from "./controller";
import { graphLabels } from "./labels";
import { touchSlop } from "./theme";

/** About how tall the "+N more" toggle is: one `text-xs` line and its padding. */
const TOGGLE_HEIGHT = 20;

export interface GraphLegendProps {
  /** The controller of the `GraphView` to describe. */
  controller: GraphController;
  /** What nodes without a category are called. Default: `setGraphLabels`'s `other` ("Other"). */
  emptyLabel?: string;
  /** Show node counts. Default true. */
  counts?: boolean;
  /** Lay the entries out in a row (wrapping) or a column. Default "row". */
  direction?: "row" | "column";
  /** Show at most this many entries before collapsing the rest behind a "+N more" toggle. Omit or 0 to show all. */
  maxItems?: number;
  style?: StyleProp<ViewStyle>;
  class?: string;
  /** An entry: its swatch, label and count. */
  itemClass?: string;
  itemStyle?: StyleProp<ViewStyle>;
  /** An entry's color dot; its color stays the nodes'. */
  swatchClass?: string;
  swatchStyle?: StyleProp<ViewStyle>;
  labelClass?: string;
  labelStyle?: StyleProp<TextStyle>;
  countClass?: string;
  countStyle?: StyleProp<TextStyle>;
}

export function GraphLegend(props: GraphLegendProps) {
  const expanded = signal(false);
  let lastKeys = "";
  effect(() => {
    const keys = props.controller.legend().map((e) => e.key).join("\0");
    if (keys !== lastKeys) {
      lastKeys = keys;
      expanded.set(false);
    }
  });

  const nameOf = (key: string) => key || (props.emptyLabel ?? graphLabels().other);

  const limit = computed(() => Math.max(0, props.maxItems ?? 0));
  const hiddenCount = computed(() => {
    const cap = limit();
    const total = props.controller.legend().length;
    return cap > 0 && total > cap ? total - cap : 0;
  });
  const visible = computed(() => {
    const entries = props.controller.legend();
    return hiddenCount() > 0 && !expanded() ? entries.slice(0, limit()) : entries;
  });

  const slop = () => touchSlop((name) => token(name as keyof Tokens), TOGGLE_HEIGHT);

  return (
    <View
      role="list"
      accessibilityLabel={graphLabels().legend}
      style={[
        {
          flexDirection: (props.direction ?? "row") === "row" ? "row" : "column",
          flexWrap: "wrap",
          alignItems: (props.direction ?? "row") === "row" ? "center" : "flex-start",
          gap: 8,
          columnGap: 14,
        },
        props.style,
      ]}
      class={props.class}
    >
      <Each
        of={visible()}
        key={(e, i) => {
          const list = visible();
          return list.findIndex((x) => x.key === e.key) === i ? e.key : `${e.key}\0${i}`;
        }}
      >
        {(entry) => (
          <View
            class={props.itemClass}
            style={[{ flexDirection: "row", alignItems: "center", gap: 6 }, props.itemStyle]}
            accessibilityLabel={`${nameOf(entry().key)}: ${entry().count}`}
          >
            <View
              class={props.swatchClass}
              style={[{ width: 10, height: 10, borderRadius: 5 }, props.swatchStyle, { backgroundColor: entry().color }]}
            />
            <Text class={`text-sm text-foreground ${props.labelClass ?? ""}`} style={props.labelStyle}>{nameOf(entry().key)}</Text>
            {(props.counts ?? true) ? (
              <Text class={`text-sm text-muted-foreground ${props.countClass ?? ""}`} style={props.countStyle}>{entry().count}</Text>
            ) : null}
          </View>
        )}
      </Each>
      <If when={hiddenCount() > 0}>
        <View
          role="button"
          testID="legend-toggle"
          accessibilityState={{ expanded: expanded() }}
          hitSlop={{ top: slop(), bottom: slop(), left: 4, right: 4 }}
          onPress={() => expanded.update((v) => !v)}
          class="rounded-md bg-secondary hover:bg-accent active:bg-accent px-2 py-0.5"
        >
          <Text class="text-xs text-muted-foreground">
            {expanded() ? graphLabels().showLess : graphLabels().showMore(hiddenCount())}
          </Text>
        </View>
      </If>
    </View>
  );
}
