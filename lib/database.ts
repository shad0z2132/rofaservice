import { timingSafeEqual } from "node:crypto";

export function authorized(request: Request) {
  const secret = process.env.ROFA_ADMIN_PASSWORD;
  if (!secret) return false;
  const expected = Buffer.from("Basic " + Buffer.from("admin:" + secret).toString("base64"));
  const value = Buffer.from(request.headers.get("authorization") ?? "");
  return value.length === expected.length && timingSafeEqual(value, expected);
}

const { CF_ACCOUNT_ID, CF_DATABASE_ID, CF_D1_TOKEN } = process.env;
export const configured = Boolean(CF_ACCOUNT_ID && CF_DATABASE_ID && CF_D1_TOKEN);

export function prepare(sql: string) {
  const statement = (params: unknown[]) => {
    async function run() {
      if (!configured) throw new Error("Missing D1 configuration");
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/d1/database/${CF_DATABASE_ID}/query`,
        { method: "POST", cache: "no-store", headers: {
          Authorization: "Bearer " + CF_D1_TOKEN, "Content-Type": "application/json"
        }, body: JSON.stringify({sql, params}) }
      );
      if (!response.ok) throw new Error("D1 request failed");
      const body = await response.json() as { success: boolean; result: { success: boolean; results: unknown[]; meta: { changes: number } }[] };
      if (!body.success || !body.result?.[0]?.success) throw new Error("D1 query failed");
      return body.result[0];
    }
    return { run, all: run, async first<T = Record<string,unknown>>() {
      return (await run()).results[0] as T | undefined;
    }};
  };
  return {...statement([]), bind: (...params: unknown[]) => statement(params)};
}

