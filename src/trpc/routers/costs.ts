import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/trpc/init";

export const costsRouter = createTRPCRouter({
  calculate: publicProcedure
    .input(z.object({ corridorId: z.string().uuid(), localCurrency: z.string().length(3).optional() }))
    .query(async ({ ctx, input }) => {
      return { items: [], totalUsd: 0, totalLocal: null as number | null, localCurrency: input.localCurrency ?? null };
    }),
});
