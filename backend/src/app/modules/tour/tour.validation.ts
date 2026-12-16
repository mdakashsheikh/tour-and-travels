import { z } from "zod";

export const createTourZodSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  location: z.string().optional(),
  costFrom: z.number().optional(),
  startDate: z.string({ error: "Start date is required" }).min(1, "Start date is required"),
  endDate: z.string({ error: "End date is required" }).min(1, "End date is required"),
  tourType: z.string(),
  included: z.array(z.string()).optional(),
  excluded: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  tourPlan: z.array(z.string()).optional(),
  maxGuest: z.number().optional(),
  minAge: z.number().optional(),
  division: z.string(),
  departureLocation: z.string({ error: "Departure location is required" }).trim().min(1, "Departure location is required"),
  arrivalLocation: z.string().optional(),
})
  .refine((tour) => new Date(tour.endDate) >= new Date(tour.startDate), {
    message: "End date must be after the start date",
    path: ["endDate"],
  })
  .refine((tour) => !!(tour.included?.length || tour.amenities?.length), {
    message: "Add at least one item under Included or Amenities",
    path: ["included"],
  });

export const updateTourZodSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  costFrom: z.number().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  tourType: z.string().optional(),
  division: z.string().optional(),
  included: z.array(z.string()).optional(),
  excluded: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  tourPlan: z.array(z.string()).optional(),
  maxGuest: z.number().optional(),
  minAge: z.number().optional(),
  departureLocation: z.string().optional(),
  arrivalLocation: z.string().optional(),
  deleteImages: z.array(z.string()).optional()
});

export const createTourTypeZodSchema = z.object({
  name: z.string(),
});

