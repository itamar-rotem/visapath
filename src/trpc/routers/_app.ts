import { createTRPCRouter } from "@/trpc/init";
import { corridorsRouter } from "./corridors";
import { profileRouter } from "./profile";
import { applicationsRouter } from "./applications";
import { formsRouter } from "./forms";
import { documentsRouter } from "./documents";
import { processingTimesRouter } from "./processing-times";
import { costsRouter } from "./costs";
import { aiRouter } from "./ai";
import { paymentsRouter } from "./payments";
import { adminRouter } from "./admin";

export const appRouter = createTRPCRouter({
  corridors: corridorsRouter,
  profile: profileRouter,
  applications: applicationsRouter,
  forms: formsRouter,
  documents: documentsRouter,
  processingTimes: processingTimesRouter,
  costs: costsRouter,
  ai: aiRouter,
  payments: paymentsRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
