import webpush from "web-push";
import { getJSON, setJSON } from "../lib/store.mjs";
import { sendEmail, taskEmailHtml } from "./email-utils.mjs";

export function configurePush() {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    throw new Error("VAPID keys are missing in Netlify environment variables.");
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:taskflow@example.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export function daysLeft(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(deadline + "T00:00:00");
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}

export async function sendToAll(payload) {
  const subscriptions = await getJSON("subscriptions", []);
  const valid = [];
  let successCount = 0;
  let failureCount = 0;
  let firstError = null;

  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 3600 });
      valid.push(subscription);
      successCount++;
    } catch (err) {
      failureCount++;
      console.error("Push notification failed:", err.statusCode, err.body || err.message);
      if (!firstError) firstError = `HTTP ${err.statusCode || "unknown"}: ${err.body || err.message}`;
      if (err.statusCode !== 404 && err.statusCode !== 410) valid.push(subscription);
    }
  }

  await setJSON("subscriptions", valid);
  return { successCount, failureCount, firstError };
}

export async function sendDeadlineNotifications() {
  const tasks = await getJSON("tasks", []);
  const state = await getJSON("notification-state", {});

  for (const task of tasks) {
    if (!task?.id || !task.deadline || task.progress === "Completed") continue;
    const d = daysLeft(task.deadline);

    let kind = null;
    let key = null;
    if (d >= 0 && d <= 2) {
      kind = "at-risk";
      key = `${task.id}:at-risk:${d}`;
    } else if (d < 0) {
      kind = "breached";
      key = `${task.id}:breached`;
    }
    if (!kind || state[key]) continue;

    const body = kind === "breached"
      ? `"${task.name}" missed its deadline ${Math.abs(d)} ${Math.abs(d) === 1 ? "day" : "days"} ago.`
      : d === 0 ? `"${task.name}" is due today.`
      : d === 1 ? `"${task.name}" is due tomorrow.`
      : `"${task.name}" is due in ${d} days.`;

    let delivered = false;

    // Browser push channel
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
      try {
        const result = await sendToAll({
          title: kind === "breached" ? "🚨 Task Breached" : "⚠️ Task At Risk",
          body,
          tag: key,
          url: "/"
        });
        if (result.successCount > 0) delivered = true;
      } catch (err) {
        console.error("Push channel error:", err);
      }
    }

    // Email channel
    if (process.env.RESEND_API_KEY && process.env.TASKFLOW_EMAIL) {
      try {
        await sendEmail({
          subject: kind === "breached" ? `🚨 TaskFlow: ${task.name} — deadline breached` : `⚠️ TaskFlow: ${task.name} — deadline approaching`,
          html: taskEmailHtml({ task, kind, days: Math.abs(d) }),
          text: body
        });
        delivered = true;
      } catch (err) {
        console.error("Email channel error:", err);
      }
    }

    if (delivered) state[key] = new Date().toISOString();
  }

  await setJSON("notification-state", state);
}
