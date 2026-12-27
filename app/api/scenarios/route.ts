import { list, save } from "../../../lib/scenarios";
export const dynamic = "force-dynamic";
export const GET = () => list();
export const POST = (req: Request) => save(req);
