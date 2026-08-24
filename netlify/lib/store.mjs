import { getStore } from "@netlify/blobs";

export const store = getStore("taskflow-data");

export async function getJSON(key, fallback) {
  const value = await store.get(key, { type: "json" });
  return value ?? fallback;
}

export async function setJSON(key, value) {
  await store.setJSON(key, value);
}
