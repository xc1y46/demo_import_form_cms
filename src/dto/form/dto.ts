import { z } from "zod";

export const ListFormsRequestSchema = z.object({
    formCode: z.string().nullable().default(null),
    unit: z.string().nullable().default(null),
    department: z.string().nullable().default(null),
    delivererName: z.string().nullable().default(null),
    warehouseName: z.string().nullable().default(null),
    pageIndex: z.coerce.number().default(1),
    pageSize: z.coerce.number().default(10),
});