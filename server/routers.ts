import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createPothole,
  getPotholeById,
  getAllPotholes,
  getPotholesNearby,
  getPotholesByUserId,
  upsertUser,
  getUserByOpenId,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    login: publicProcedure
      .input(z.object({ username: z.string() }))
      .mutation(async ({ ctx, input }) => {
        console.log(`[Auth] Login attempt for username: ${input.username}`);
        const openId = input.username.toLowerCase().replace(/[^a-z0-9]/g, '');
        console.log(`[Auth] Generated openId: ${openId}`);
        await upsertUser({
          openId,
          name: input.username,
          loginMethod: "local"
        });
        const user = await getUserByOpenId(openId);
        console.log(`[Auth] User found: ${!!user}`);
        if (user) {
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, user.openId, cookieOptions);
          console.log(`[Auth] Cookie set for user: ${user.openId}`);
        }
        return { success: true };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  potholes: router({
    /**
     * Create a new pothole report.
     * Captures GPS coordinates, severity, description, and optional photo URL.
     * Sends owner notification with report details.
     */
    create: protectedProcedure
      .input(
        z.object({
          latitude: z.string().describe("GPS latitude"),
          longitude: z.string().describe("GPS longitude"),
          severity: z.enum(["low", "medium", "high"]).describe("Hazard severity level"),
          description: z.string().optional().describe("Detailed description of the pothole"),
          photoUrl: z.string().optional().describe("S3 URL of uploaded photo"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          const result = await createPothole(
            ctx.user.id,
            input.latitude,
            input.longitude,
            input.severity,
            input.description,
            input.photoUrl
          );

          // Note: notifyOwner removed since MANUS SDK is removed
          console.log(`New Pothole Report - ${input.severity.toUpperCase()}`);

          return {
            success: true,
            message: "Pothole reported successfully",
          };
        } catch (error) {
          console.error("Error creating pothole:", error);
          throw new Error("Failed to create pothole report");
        }
      }),

    /**
     * Get all potholes (public endpoint).
     * Returns all reported potholes sorted by creation date.
     */
    list: publicProcedure.query(async () => {
      try {
        const potholes = await getAllPotholes();
        return potholes;
      } catch (error) {
        console.error("Error fetching potholes:", error);
        return [];
      }
    }),

    /**
     * Find potholes near a given location.
     * Uses haversine distance calculation to find potholes within 500m radius.
     */
    getNearby: publicProcedure
      .input(
        z.object({
          latitude: z.number().describe("User's current latitude"),
          longitude: z.number().describe("User's current longitude"),
          radiusMeters: z.number().optional().default(500).describe("Search radius in meters"),
        })
      )
      .query(async ({ input }) => {
        try {
          const nearby = await getPotholesNearby(
            input.latitude,
            input.longitude,
            input.radiusMeters
          );
          return nearby;
        } catch (error) {
          console.error("Error fetching nearby potholes:", error);
          return [];
        }
      }),

    /**
     * Get a single pothole by ID.
     */
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        try {
          const pothole = await getPotholeById(input.id);
          return pothole;
        } catch (error) {
          console.error("Error fetching pothole:", error);
          return null;
        }
      }),

    /**
     * Get all potholes reported by the current user.
     */
    myReports: protectedProcedure.query(async ({ ctx }) => {
      try {
        const potholes = await getPotholesByUserId(ctx.user.id);
        return potholes;
      } catch (error) {
        console.error("Error fetching user potholes:", error);
        return [];
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;
