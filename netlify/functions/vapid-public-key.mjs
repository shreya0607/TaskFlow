export default async () => {
  const key = process.env.VAPID_PUBLIC_KEY;
  if (!key) return new Response("VAPID_PUBLIC_KEY is not configured.", { status: 500 });
  return new Response(key, { headers: { "content-type": "text/plain" } });
};
export const config = { path: "/api/vapid-public-key" };
