export const dynamic = "force-dynamic";
export const GET = () => Response.json({ roll_no: "2500321540076", problem: 2, commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "YOUR_COMMIT_HASH" });
