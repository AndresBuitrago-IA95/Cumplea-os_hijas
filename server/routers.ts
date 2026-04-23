import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createRSVP, getAllRSVPs, updateRSVP, deleteRSVP, checkDuplicateGuestName } from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  rsvp: router({
    create: publicProcedure
      .input(
        z.object({
          guestName: z.string().min(1, "Guest name is required"),
          isAttending: z.boolean(),
          numberOfCompanions: z.number().int().min(0),
          comment: z.string().optional(),
          companions: z.array(
            z.object({
              type: z.enum(["child", "adult"]),
              comment: z.string().optional(),
            })
          ).optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Check for duplicate guest names
        const isDuplicate = await checkDuplicateGuestName(input.guestName);
        if (isDuplicate) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "This guest name already exists",
          });
        }

        // Validate companions
        if (input.numberOfCompanions > 0 && (!input.companions || input.companions.length === 0)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Companions must be specified if numberOfCompanions > 0",
          });
        }

        const result = await createRSVP({
          guestName: input.guestName,
          isAttending: input.isAttending,
          numberOfCompanions: input.numberOfCompanions,
          comment: input.comment || null,
          companions: input.companions || [],
        });

        return result;
      }),

    list: publicProcedure.query(async () => {
      const rsvps = await getAllRSVPs();
      return rsvps;
    }),

    update: publicProcedure
      .input(
        z.object({
          id: z.number().int(),
          guestName: z.string().min(1).optional(),
          isAttending: z.boolean().optional(),
          numberOfCompanions: z.number().int().min(0).optional(),
          comment: z.string().optional(),
          companions: z.array(
            z.object({
              type: z.enum(["child", "adult"]),
              comment: z.string().optional(),
            })
          ).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, guestName, companions, ...rest } = input;

        // Check for duplicate guest names (excluding current RSVP)
        if (guestName) {
          const isDuplicate = await checkDuplicateGuestName(guestName, id);
          if (isDuplicate) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "This guest name already exists",
            });
          }
        }

        // Validate companions
        if (rest.numberOfCompanions !== undefined && rest.numberOfCompanions > 0 && (!companions || companions.length === 0)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Companions must be specified if numberOfCompanions > 0",
          });
        }

        const result = await updateRSVP(id, {
          ...(guestName && { guestName }),
          ...rest,
          ...(companions && { companions }),
        });

        return result;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        const success = await deleteRSVP(input.id);
        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to delete RSVP",
          });
        }
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
