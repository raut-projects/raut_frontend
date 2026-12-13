import { z } from "zod";

const dateInput = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format");

export const createRemittanceSchema = z
  .object({
    startDate: dateInput,
    endDate: dateInput,
    notes: z
      .string()
      .trim()
      .max(500, "Notes must be 500 characters or fewer")
      .optional(),
  })
  .superRefine((values, ctx) => {
    if (values.endDate < values.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after the start date",
      });
    }
  });

export const markRemittancePaidSchema = z.object({
  paymentReference: z
    .string()
    .trim()
    .min(3, "Enter the payment reference")
    .max(120, "Payment reference must be 120 characters or fewer"),
  paymentMethod: z.string().trim().min(1, "Choose a payment method"),
  receiptUrl: z
    .string()
    .trim()
    .max(1000, "Receipt URL must be 1,000 characters or fewer")
    .refine(
      (value) => !value || /^https?:\/\//i.test(value),
      "Enter a full http(s) URL",
    )
    .optional(),
});

export type CreateRemittanceFormValues = z.infer<typeof createRemittanceSchema>;

export type MarkRemittancePaidFormValues = z.infer<
  typeof markRemittancePaidSchema
>;
