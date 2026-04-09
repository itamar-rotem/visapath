import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const profileRouter = createTRPCRouter({
  get: protectedProcedure.query(async ({ ctx }) => { return ctx.user; }),
  update: protectedProcedure
    .input(z.object({ profileData: z.record(z.string(), z.unknown()).optional() }))
    .mutation(async ({ ctx, input }) => { return ctx.user; }),
  updateNationalities: protectedProcedure
    .input(z.object({ nationalities: z.array(z.string().length(2)) }))
    .mutation(async ({ ctx, input }) => { return ctx.user; }),
});
