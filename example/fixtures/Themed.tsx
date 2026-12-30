// A graph, its legend and its tooltip whose theme and words change while they show.
import { mount, setTheme, signal, Text, View } from "nsh";
import { GraphLegend, GraphView, createGraphController, setGraphLabels } from "nsh-graph";

const zh = signal(false);
setGraphLabels(() => (zh() ? { legend: "图例", other: "其他", showMore: (n) => `还有 ${n} 项`, relationshipCount: (n) => `${n} 条关系` } : {}));

function Themed() {
  const graph = createGraphController();
  return (
    <View style={{ flex: 1 }} class="bg-background">
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View role="button" testID="zh" onPress={() => zh.set(true)}><Text>zh</Text></View>
        <View
          role="button"
          testID="theme"
          onPress={() =>
            setTheme({
              cssVars: {
                theme: { radius: "0px", "popover-shadow": "0", "ring-width": "3px", "ring-opacity": "0.5" },
                light: { "graph-1": "#0f766e", "graph-background": "#f5f5f4", "popover-border": "#0f766e" },
              },
            })}
        >
          <Text>theme</Text>
        </View>
      </View>
      <GraphLegend controller={graph} maxItems={2} labelClass="font-medium" itemStyle={{ paddingVertical: 2 }} style={{ padding: 8 }} />
      <Text testID="colors">{`colors: ${graph.legend().map((e) => e.color).join(",")}`}</Text>
      <GraphView
        testID="graph"
        controller={graph}
        layout="grid"
        data={{
          nodes: [
            { id: "a", caption: "Alice", category: "Person", size: 60 },
          ].concat(["Film", "Genre", ""].map((category, i) => ({ id: `n${i}`, caption: `N${i}`, category, size: 10 }))),
          edges: [],
        }}
        style={{ flex: 1 }}
      />
      {/* One node in the middle, to hover. */}
      <GraphView
        testID="one"
        layout="grid"
        data={{ nodes: [{ id: "a", caption: "Alice", category: "Person", size: 60 }], edges: [] }}
        style={{ flex: 1 }}
      />
    </View>
  );
}

mount(Themed);
