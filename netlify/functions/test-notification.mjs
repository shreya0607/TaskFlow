import { sendToAll, configurePush } from "./push-utils.mjs";

export default async (request) => {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  try {
    configurePush();
    await sendToAll({
      title: "🔔 TaskFlow Test",
      body: "Push notifications are working correctly!",
      tag: "taskflow-test",
      url: "/"
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
};
export const config = { path: "/api/test-notification" };
