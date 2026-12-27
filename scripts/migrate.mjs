import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
await neon(process.env.DATABASE_URL).query(readFileSync("db/schema.sql", "utf8"));
console.log("Table ready");
