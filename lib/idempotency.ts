import { prisma } from "./prisma";
import { hashRequestBody } from "./utils";

export async function checkIdempotency(
  key: string,
  body: unknown
) {
  const requestHash = hashRequestBody(body);

  const existing = await prisma.idempotencyKey.findUnique({
    where: {
      key,
    },
  });

  if (!existing) {
    return null;
  }

  if (existing.requestHash !== requestHash) {
    throw new Error("IDEMPOTENCY_CONFLICT");
  }

  return {
    statusCode: existing.statusCode,
    responseBody: existing.responseBody,
  };
}

export async function saveIdempotency(
  key: string,
  body: unknown,
  responseBody: unknown,
  statusCode: number
) {
  await prisma.idempotencyKey.create({
    data: {
      key,
      requestHash: hashRequestBody(body),
      responseBody: responseBody as any,
      statusCode,
    },
  });
}