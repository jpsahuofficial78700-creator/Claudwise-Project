import { one, save } from "../../../../lib/scenarios";
type Ctx = { params: Promise<{ id: string }> };
export const GET = async (_: Request, c: Ctx) => one((await c.params).id, "GET");
export const DELETE = async (_: Request, c: Ctx) => one((await c.params).id, "DELETE");
export const PUT = async (req: Request, c: Ctx) => save(req, (await c.params).id);
