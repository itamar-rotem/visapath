import { z } from "zod";
import { createTRPCRouter, adminProcedure } from "@/trpc/init";

export const adminRouter = createTRPCRouter({
  getStats: adminProcedure.query(async ({ ctx }) => {
    return { totalCorridors: 0, totalUsers: 0, totalPurchases: 0, totalSeoPages: 0 };
  }),
  listCorridors: adminProcedure
    .input(z.object({ page: z.number().int().positive().default(1), limit: z.number().int().positive().max(100).default(20), search: z.string().optional() }))
    .query(async ({ ctx, input }) => { return { corridors: [], total: 0 }; }),
});
