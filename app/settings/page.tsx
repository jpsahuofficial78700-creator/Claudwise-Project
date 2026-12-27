import { neon } from "@neondatabase/serverless";
import { CONFIG } from "../../lib/config";
export const dynamic = "force-dynamic";
export default async function Page() {
  let db = "Connected";
  try { await neon(process.env.DATABASE_URL!).query("select 1"); } catch { db = "Not connected"; }
  return <main className="mx-auto max-w-3xl space-y-4 p-4"><h1 className="font-semibold">Settings and about</h1>
    <p>CloudWise recommends a cloud service and deployment model and estimates monthly cost using the fictional ABES Cloud rate card.</p>
    <p>Database: <strong>{db}</strong></p>
    <h2 className="font-semibold">System parameters (edit in lib/config.ts)</h2>
    <ul>{Object.entries(CONFIG).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul>
  </main>;
}
