import { redis } from "./redis";

const LOCK_TTL = 10000;

export async function acquireLock(
  key: string
): Promise<boolean> {
  const result = await redis.set(
    key,
    "locked",
    {
      nx: true,
      ex: Math.floor(LOCK_TTL / 1000),
    }
  );

  return result === "OK";
}

export async function releaseLock(key: string) {
  await redis.del(key);
}