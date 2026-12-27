import { test } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/estimate/route";
import { TEMPLATES } from "../lib/templates";

const call = (body: string) => POST(new Request("http://x", { method: "POST", body }));
const ok = { name: "t", users: 5, storageGb: 0, transferGb: 0, osControl: false, onCampus: false };
test("every template estimates", async () => {
  for (const traffic of Object.values(TEMPLATES)) {
    assert.equal(traffic.length, 24);
    assert.equal((await call(JSON.stringify({ ...ok, traffic }))).status, 200);
  }
});
test("bad input is rejected", async () => {
  for (const b of ["nope", "{}", JSON.stringify({ ...ok, traffic: [1] })]) assert.equal((await call(b)).status, 400);
});
