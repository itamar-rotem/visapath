import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/trpc/init";

export const processingTimesRouter = createTRPCRouter({
  getByCorridorAndLocation: publicProcedure
    .input(z.object({ corridorId: z.string().uuid(), embassyLocation: z.string().optional() }))
    .query(async ({ ctx, input }) => { return []; }),
  listLocations: publicProcedure
    .input(z.object({ corridorId: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return []; }),
});
