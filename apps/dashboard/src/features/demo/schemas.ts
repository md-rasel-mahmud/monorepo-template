import { z } from "zod"

export const demoFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
})

export type DemoFormValues = z.infer<typeof demoFormSchema>

export const DEFAULT_DEMO_VALUES: DemoFormValues = {
  title: "",
  description: "",
  status: "ACTIVE",
}
