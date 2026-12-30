import assert from "node:assert/strict";
import { test } from "node:test";
import { createDefaultWeddingContent, getAttendedEvents, getDirectionsUrl } from "@happywed/themes";

const { events } = createDefaultWeddingContent({ groomName: "Hoàng Anh", brideName: "Hương" });
const both = [
  { ...events[0]!, side: "BRIDE" as const },
  { ...events[0]!, side: "GROOM" as const },
];
const indexes = (...args: Parameters<typeof getAttendedEvents>) => getAttendedEvents(...args).map(({ index }) => index);

test("guests save the date of the party they said yes to", () => {
  const shared = { events: both, ceremonyMode: "COMBINED" as const };
  assert.deepEqual(indexes(shared, "BOTH"), [0, 1]);
  assert.deepEqual(indexes(shared, "BRIDE"), [0]);
  assert.deepEqual(indexes(shared, "GROOM"), [1]);
  // An invitation of one family only ever shows its own party
  assert.deepEqual(indexes({ events: both, ceremonyMode: "GROOM_ONLY" }, "BOTH"), [1]);
  // One party for both families, listed under the groom's side
  assert.deepEqual(indexes({ events: [both[1]!], ceremonyMode: "COMBINED" }, "BRIDE"), [0]);
});

test("directions use the couple's link, or else the address they wrote", () => {
  const event = { ...both[0]!, venueName: "Nhà hàng Hoa Sen", address: "12 Lê Lợi, Huế" };
  assert.equal(getDirectionsUrl({ ...event, mapsUrl: "https://maps.app.goo.gl/x" }), "https://maps.app.goo.gl/x");
  const search = new URL(getDirectionsUrl({ ...event, mapsUrl: "" })!);
  assert.equal(search.searchParams.get("query"), "Nhà hàng Hoa Sen, 12 Lê Lợi, Huế");
  assert.equal(getDirectionsUrl({ ...event, mapsUrl: undefined, venueName: "", address: "" }), null);
});
