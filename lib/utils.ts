import crypto from "crypto";

export function generateLockKey(productId: string, warehouseId: string) {
  return `lock:${productId}:${warehouseId}`;
}

export function generateIdempotencyKey(key: string) {
  return `idem:${key}`;
}

export function hashRequestBody(body: unknown) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(body))
    .digest("hex");
}

export function isExpired(expiresAt: Date) {
  return expiresAt.getTime() < Date.now();
}