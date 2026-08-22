import { z } from "zod";
import { emptyNullableString } from "../customSchema";

export const GetDropDownListReceiptFormatSchema = z.object({
    formatName: emptyNullableString(z.string().max(150)).default(null)
});

export const DeleteReceiptFormatSchema = z.object({
    id: z.coerce.number().int().nonnegative()
});

export const UpdateReceiptFormatSchema = z.object({
    id: z.number().int().nonnegative(),
    formatDisplayName: z.string().max(100),
    formatInternalName:  z.string().max(150),
    receiptTitle: z.string().max(100),
    legalReferenceFirst: z.string(),
    legalReferenceSecond: emptyNullableString().default(null),
})

export const CreateReceiptFormatSchema = z.object({
    formatDisplayName: z.string().max(100),
    formatInternalName:  z.string().max(150),
    receiptTitle: z.string().max(100),
    legalReferenceFirst: z.string(),
    legalReferenceSecond: emptyNullableString().default(null),
})