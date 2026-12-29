import { createHash } from "node:crypto";

// A client may assert the expected account, never choose the destination.
export const syncId = (owner: { key: string }) =>
  createHash("sha256").update(owner.key).digest("hex");

export function wrongAccount(req: Request, owner: { key: string }) {
  const expected = req.headers.get("X-Sakhi-Owner");
  return expected !== null && expected !== syncId(owner);
}
