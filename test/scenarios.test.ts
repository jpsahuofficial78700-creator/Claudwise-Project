import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { list, one, save, setQuery } from "../lib/scenarios";

test("create, read, update, delete", async () => {
  const db = new PGlite();
  await db.exec(readFileSync("db/schema.sql", "utf8"));
  setQuery(async (t, p) => (await db.query(t, p)).rows);
  const req = (name: string) => new Request("http://x", { method: "POST", body: JSON.stringify({ name, users: 9, traffic: Array(24).fill(1), storageGb: 1.5, transferGb: 0, osControl: false, onCampus: false }) });
  const made = await (await save(req("a"))).json();
  assert.equal(made.storageGb, 1.5);
  assert.equal(made.service, "SaaS");
  assert.equal((await (await save(req("b"), made.id)).json()).name, "b");
  assert.equal((await (await list()).json()).length, 1);
  assert.equal((await one(made.id, "DELETE")).status, 200);
  assert.equal((await one(made.id, "GET")).status, 404);
  assert.equal((await one("bad", "GET")).status, 404);
});
