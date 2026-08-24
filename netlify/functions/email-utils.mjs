export async function sendEmail({ subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.TASKFLOW_EMAIL;
  const from = process.env.TASKFLOW_FROM || "TaskFlow <onboarding@resend.dev>";

  if (!apiKey || !to) {
    console.log("Email notifications skipped: RESEND_API_KEY or TASKFLOW_EMAIL is not configured.");
    return { skipped: true };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ from, to: [to], subject, html, text })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Resend email failed (${response.status}): ${JSON.stringify(data)}`);
  }

  console.log("Email sent successfully:", data.id || data);
  return { skipped: false, id: data.id };
}

export function taskEmailHtml({ task, kind, days }) {
  const isBreached = kind === "breached";
  const heading = isBreached ? "🚨 Task Deadline Breached" : "⚠️ Task At Risk";
  const timing = isBreached
    ? `This task missed its deadline ${days} ${days === 1 ? "day" : "days"} ago.`
    : days === 0
      ? "This task is due today."
      : days === 1
        ? "This task is due tomorrow."
        : `This task is due in ${days} days.`;

  return `<!doctype html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#222;max-width:650px;margin:0 auto;padding:24px">
  <h2>${heading}</h2>
  <p><strong>${escapeHtml(task.name || "Untitled task")}</strong></p>
  <p>${timing}</p>
  <table style="border-collapse:collapse;width:100%;max-width:520px">
    <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Category</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(task.category || "—")}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Priority</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(task.priority || "—")}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Assignee</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(task.assignee || "—")}</td></tr>
    <tr><td style="padding:8px"><strong>Deadline</strong></td><td style="padding:8px">${escapeHtml(task.deadline || "—")}</td></tr>
  </table>
  <p style="margin-top:24px">Open your TaskFlow website to review the task.</p>
  </body></html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
}
