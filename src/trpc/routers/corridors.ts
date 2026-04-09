import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/trpc/init";

export const corridorsRouter = createTRPCRouter({
  lookup: publicProcedure
    .input(z.object({ originCountryCode: z.string().length(2), destinationCountryCode: z.string().length(2), purpose: z.string() }))
    .query(async ({ ctx, input }) => { return null; }),
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return null; }),
  getRequirements: publicProcedure
    .input(z.object({ corridorId: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return []; }),
  search: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ ctx, input }) => { return []; }),
});
