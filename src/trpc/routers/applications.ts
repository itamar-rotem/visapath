import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const applicationsRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({ corridorId: z.string().uuid(), travelDate: z.string().optional() }))
    .mutation(async ({ ctx, input }) => { return null; }),
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => { return null; }),
  list: protectedProcedure.query(async ({ ctx }) => { return []; }),
  updateStatus: protectedProcedure
    .input(z.object({ id: z.string().uuid(), status: z.enum(["preparing", "submitted", "under_review", "approved", "rejected"]) }))
    .mutation(async ({ ctx, input }) => { return null; }),
});
