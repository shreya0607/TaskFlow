import { sendDeadlineNotifications } from "./push-utils.mjs";

export default async () => {
  try {
    await sendDeadlineNotifications();
    return new Response("Deadline check complete");
  } catch (e) {
    console.error(e);
    return new Response("Deadline check failed", { status: 500 });
  }
};

// Runs hourly at minute 0, UTC.
export const config = { schedule: "0 * * * *" };
