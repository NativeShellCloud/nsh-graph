import { expect, open, test } from "nsh/test";
import { PALETTE_LIGHT } from "../src/palette";

test("a new theme and new words reach a mounted graph and its legend", async () => {
  const app = await open("./fixtures/Themed.tsx", { platform: "windows" });
  await app.waitFor("id:graph");
  await app.waitFor("text:+2 more");
  expect(app.shows("label:Legend")).toBe(true);
  const colors = () => app.texts().find((t) => t.startsWith("colors: "))!;
  expect(colors()).toContain(PALETTE_LIGHT[0]);

  await app.hover("id:one");
  await app.waitFor("text:0 relationships");
  expect(app.viewStyle("id:graph-tooltip")!.cornerRadii).toEqual([8, 8, 8, 8]);
  expect(app.viewStyle("id:graph-tooltip")!.boxShadow!.length).toBe(2);

  await app.press("id:theme");
  await app.waitUntil(() => colors().includes("#0f766e"));
  expect(colors()).toContain(PALETTE_LIGHT[1]); // the slots the theme leaves out keep their hues

  // The tooltip's card is square and flat now, as the theme says.
  await app.hover("id:one");
  await app.waitFor("id:graph-tooltip");
  const card = app.viewStyle("id:graph-tooltip")!;
  expect(card.cornerRadii ?? null).toBe(null);
  expect(card.borderColors![0]).toBe("#0f766eff");
  expect(card.boxShadow ?? null).toBe(null);

  await app.press("id:zh");
  await app.waitFor("text:还有 2 项");
  expect(app.shows("label:图例")).toBe(true);
  await app.hover("id:one");
  await app.waitFor("text:0 条关系");
  await app.press("id:legend-toggle");
  await app.waitFor("text:Show less"); // not translated: stays English
});
