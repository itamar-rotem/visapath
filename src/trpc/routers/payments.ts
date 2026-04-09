import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const paymentsRouter = createTRPCRouter({
  createCheckoutSession: protectedProcedure
    .input(z.object({ corridorId: z.string().uuid(), productType: z.enum(["single_guide", "premium_bundle"]) }))
    .mutation(async ({ ctx, input }) => { return { url: null as string | null }; }),
  getPurchases: protectedProcedure.query(async ({ ctx }) => { return []; }),
  verifyAccess: protectedProcedure
    .input(z.object({ corridorId: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return { hasAccess: false }; }),
});
