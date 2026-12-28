import app from "../src/app.js";
import pool from "../src/db/pool.js";
import { migrate } from "../src/db/migrate.js";

// Starts the real app on a random port and returns a tiny cookie-aware client.
export async function startServer() {
  await migrate();
  await pool.query(
    "TRUNCATE users, products, cart_items, orders, order_items, payments RESTART IDENTITY CASCADE",
  );
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return {
    baseUrl,
    client: () => createClient(baseUrl),
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await pool.end();
    },
  };
}

export function createClient(baseUrl) {
  let cookie = "";
  async function request(method, path, body) {
    const res = await fetch(baseUrl + path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(cookie && { cookie }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const setCookie = res.headers
      .getSetCookie()
      .find((c) => c.startsWith("token="));
    if (setCookie)
      cookie =
        setCookie.split(";")[0] === "token=" ? "" : setCookie.split(";")[0];
    const text = await res.text();
    return {
      status: res.status,
      body: text ? JSON.parse(text) : null,
      headers: res.headers,
    };
  }
  return {
    get: (p) => request("GET", p),
    post: (p, b = {}) => request("POST", p, b),
    patch: (p, b) => request("PATCH", p, b),
    delete: (p) => request("DELETE", p),
  };
}
