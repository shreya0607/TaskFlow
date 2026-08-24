import { getJSON, setJSON } from "../lib/store.mjs";

export default async (request) => {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const sub = await request.json();
  if (!sub?.endpoint) return Response.json({ error: "Invalid subscription" }, { status: 400 });

  const subs = await getJSON("subscriptions", []);
  if (!subs.some(x => x.endpoint === sub.endpoint)) {
    subs.push(sub);
    await setJSON("subscriptions", subs);
  }
  return Response.json({ ok: true });
};
export const config = { path: "/api/subscribe" };
