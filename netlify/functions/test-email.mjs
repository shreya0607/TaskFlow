import { sendEmail } from "./email-utils.mjs";

export default async (request) => {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  try {
    const to = process.env.TASKFLOW_EMAIL;
    if (!process.env.RESEND_API_KEY || !to) {
      return Response.json({ ok: false, error: "Add RESEND_API_KEY and TASKFLOW_EMAIL in Netlify environment variables first." }, { status: 400 });
    }
    await sendEmail({
      subject: "📧 TaskFlow Email Test",
      html: "<h2>📧 TaskFlow Email Test</h2><p>Your TaskFlow email notifications are working correctly!</p>",
      text: "TaskFlow Email Test — your email notifications are working correctly!"
    });
    return Response.json({ ok: true, message: `Test email sent to ${to}` });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
};
export const config = { path: "/api/test-email" };
