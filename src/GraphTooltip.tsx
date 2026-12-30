/**
 * `<GraphTooltip>`: the card `GraphView` shows beside the pointer over a node, an edge, a group or a
 * bundle. Exported so a custom `tooltip` can show the same card with lines of its own. Its look is the
 * theme's popup surface (`popover-*`).
 */
import { computed, Text, View, token, type StyleProp, type TextStyle, type Tokens, type ViewStyle } from "nsh";
import { resolvePopup } from "./theme";
import type { TooltipInfo } from "./tooltip";

export interface GraphTooltipProps extends Partial<TooltipInfo> {
  title: string;
  /** The card. */
  class?: string;
  style?: StyleProp<ViewStyle>;
  kickerClass?: string;
  kickerStyle?: StyleProp<TextStyle>;
  titleClass?: string;
  titleStyle?: StyleProp<TextStyle>;
  detailClass?: string;
  detailStyle?: StyleProp<TextStyle>;
}

export function GraphTooltip(props: GraphTooltipProps) {
  const look = computed(() => resolvePopup((name) => token(name as keyof Tokens)));
  return (
    <View
      testID="graph-tooltip"
      class={props.class}
      style={[
        {
          maxWidth: 280,
          paddingHorizontal: look().paddingX,
          paddingVertical: look().paddingY,
          gap: look().gap,
          borderRadius: look().radius,
          borderWidth: look().borderWidth,
          borderColor: look().border,
          backgroundColor: look().background,
          boxShadow: look().shadow,
        },
        props.style,
      ]}
    >
      {props.kicker ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {props.swatch ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: props.swatch }} /> : null}
          <Text class={`text-xs text-muted-foreground ${props.kickerClass ?? ""}`} style={[{ flexShrink: 1 }, props.kickerStyle]}>
            {props.kicker}
          </Text>
        </View>
      ) : null}
      <Text class={`text-sm font-semibold ${props.titleClass ?? ""}`} style={[{ color: look().foreground }, props.titleStyle]}>
        {props.title}
      </Text>
      {props.detail ? (
        <Text class={`text-xs text-muted-foreground ${props.detailClass ?? ""}`} style={props.detailStyle}>{props.detail}</Text>
      ) : null}
    </View>
  );
}
