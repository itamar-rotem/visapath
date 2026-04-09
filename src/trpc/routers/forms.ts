import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/trpc/init";

export const formsRouter = createTRPCRouter({
  getGuide: publicProcedure
    .input(z.object({ formName: z.string() }))
    .query(async ({ ctx, input }) => { return null; }),
  getFields: publicProcedure
    .input(z.object({ formGuideId: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return []; }),
  getFieldsBySection: publicProcedure
    .input(z.object({ formGuideId: z.string().uuid(), sectionName: z.string() }))
    .query(async ({ ctx, input }) => { return []; }),
});
