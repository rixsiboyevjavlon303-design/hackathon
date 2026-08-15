import { z } from "zod";

export const phoneRegex = /^\+998[0-9]{9}$/;

export const passwordSchema = z.string().min(6);

export const patientRegisterSchema = z.object({
  phone: z
    .string()
    .regex(phoneRegex, { error: "validation.phonePattern" }),
  firstName: z.string().min(1, { error: "common.required" }),
  lastName: z.string().min(1, { error: "common.required" }),
  password: passwordSchema,
});

export const patientLoginSchema = z.object({
  phone: z.string().regex(phoneRegex, { error: "validation.phonePattern" }),
  password: z.string().min(1, { error: "common.required" }),
});

export const clinicLoginSchema = z.object({
  email: z.email({ error: "common.invalidEmail" }),
  password: z.string().min(1, { error: "common.required" }),
});

export const clinicRegisterSchema = z.object({
  email: z.email({ error: "common.invalidEmail" }),
  password: passwordSchema,
  firstName: z.string().min(1, { error: "common.required" }),
  lastName: z.string().min(1, { error: "common.required" }),
  clinicCode: z.string().optional().or(z.literal("")),
  clinicName: z.string().min(1, { error: "common.required" }).optional(),
  clinicType: z.enum(["HOSPITAL", "POLYCLINIC", "PRIVATE_CLINIC"]).optional(),
  clinicDistrict: z.string().min(1, { error: "common.required" }).optional(),
  clinicAddress: z.string().min(1, { error: "common.required" }).optional(),
  clinicPhone: z.string().min(1, { error: "common.required" }).optional(),
});

export const createQueueSchema = z.object({
  clinicId: z.string().min(1),
  doctorId: z.string().optional().or(z.literal("")),
  serviceId: z.string().optional().or(z.literal("")),
  timeSlot: z.string().optional().or(z.literal("")),
  note: z.string().optional().or(z.literal("")),
});

export const updateQueueStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "WAITING",
    "CALLED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "SKIPPED",
  ]),
});

export const updateQueueSchema = z
  .object({
    status: z
      .enum([
        "PENDING",
        "CONFIRMED",
        "WAITING",
        "CALLED",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
        "SKIPPED",
      ])
      .optional(),
    timeSlot: z.string().optional().or(z.literal("")),
  })
  .refine((d) => d.status || d.timeSlot, { error: "common.required" });

export const addDoctorSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  password: passwordSchema,
  specialtyUz: z.string().min(1),
  specialtyRu: z.string().min(1),
  specialtyEn: z.string().min(1),
  experience: z.coerce.number().int().min(0).default(0),
  room: z.string().optional().or(z.literal("")),
  departmentId: z.string().optional().or(z.literal("")),
});

export const addServiceSchema = z.object({
  nameUz: z.string().min(1),
  nameRu: z.string().min(1),
  nameEn: z.string().min(1),
  duration: z.coerce.number().int().min(1).default(15),
  price: z.coerce.number().int().min(0).optional(),
  doctorId: z.string().optional().or(z.literal("")),
});

export const addScheduleSchema = z.object({
  doctorId: z.string().min(1),
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  slotDurationMinutes: z.coerce.number().int().min(5).max(120).optional(),
});
