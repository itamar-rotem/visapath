import "server-only";

import { headers } from "next/headers";
import { createTRPCContext, createCallerFactory } from "./init";
import { appRouter } from "./routers/_app";

const createCaller = createCallerFactory(appRouter);

export async function caller() {
  return createCaller(
    await createTRPCContext({ headers: await headers() })
  );
}
