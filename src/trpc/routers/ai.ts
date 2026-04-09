import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const aiRouter = createTRPCRouter({
  askQuestion: protectedProcedure
    .input(z.object({ corridorId: z.string().uuid(), question: z.string().min(1).max(1000) }))
    .mutation(async ({ ctx, input }) => {
      return { answer: "This feature is coming soon.", sources: [] };
    }),
});
