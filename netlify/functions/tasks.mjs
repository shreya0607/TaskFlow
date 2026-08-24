import { getJSON, setJSON } from "../lib/store.mjs";

export default async (request) => {
  if (request.method === "GET") {
    return Response.json({ tasks: await getJSON("tasks", []) });
  }
  if (request.method === "POST") {
    const body = await request.json();
    if (!Array.isArray(body.tasks)) return Response.json({ error: "tasks must be an array" }, { status: 400 });
    await setJSON("tasks", body.tasks);
    return Response.json({ ok: true });
  }
  return new Response("Method Not Allowed", { status: 405 });
};
export const config = { path: "/api/tasks" };
