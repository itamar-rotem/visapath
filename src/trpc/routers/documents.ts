import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const documentsRouter = createTRPCRouter({
  updateStatus: protectedProcedure
    .input(z.object({ id: z.string().uuid(), status: z.enum(["not_started", "in_progress", "ready", "uploaded"]) }))
    .mutation(async ({ ctx, input }) => { return null; }),
  addNote: protectedProcedure
    .input(z.object({ id: z.string().uuid(), notes: z.string() }))
    .mutation(async ({ ctx, input }) => { return null; }),
});
