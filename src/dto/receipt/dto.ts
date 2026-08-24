import { z } from "zod";
import { emptyNullableString } from "../customSchema";

export const ListReceiptsRequestSchema = z.object({
    receiptCode: emptyNullableString(z.string().max(255)).default(null),
    receiptTitle: emptyNullableString(z.string().max(100)).default(null),
    unit: emptyNullableString(z.string().max(100)).default(null),
    department: emptyNullableString(z.string().max(100)).default(null),
    delivererName: emptyNullableString(z.string().max(255)).default(null),
    warehouseName: emptyNullableString(z.string().max(255)).default(null),
    receiptDateStart: emptyNullableString(z.string().max(10)).default(null),
    receiptDateEnd: emptyNullableString(z.string().max(10)).default(null),
    pageIndex: z.coerce.number().default(1),
    pageSize: z.coerce.number().default(10),
});

export const DeleteOrGetDetailReceiptRequestSchema = z.object({
    id: z.coerce.number().int().nonnegative(),
});

const ItemsSchema = z.object({
    itemName: z.string().max(255),
	itemCode: z.string().max(255),
	unitOfMesurement: z.string().max(100),
	documentedQuantity: z.number().int().nonnegative().default(0),
	receivedQuantity: z.number().int().nonnegative().default(0),
	unitPrice: z.number().nonnegative().default(0),
	totalPrice: z.number().nonnegative().default(0),
    deleted: z.boolean().default(false)
});

export const UpdateReceiptRequestSchema = z.object({
    id: z.number().int().nonnegative(),
    receiptCode: z.string().max(255),
    receiptDate: z.string().max(10),
    unit: z.string().max(100),
    department: z.string().max(100),
    debitAccount: emptyNullableString(z.string().max(100)).default(null),
    creditAccount: emptyNullableString(z.string().max(100)).default(null),
    delivererName: emptyNullableString(z.string().max(255)).default(null),
    referenceType: emptyNullableString(z.string().max(255)).default(null),
    referenceCode: emptyNullableString(z.string().max(255)).default(null),
    referenceDate: emptyNullableString(z.string().max(10)).default(null),
    referenceIssuer: emptyNullableString(z.string().max(255)).default(null),
    warehouseName: z.string().max(255),
    warehouseLocation: z.string().max(255),
    totalItemsPrice: z.number().nonnegative().default(0),
    totalMonetaryValue: z.string().max(255),
    attachedDocumentAmount: z.number().int().nonnegative(),
    items: z.array(z.object({
        id: z.number().int().nonnegative().nullable().default(null),
        ...ItemsSchema.shape
    })).default([]),
});

export const CreateReceiptRequestSchema = z.object({
    receiptFormatId: z.number().int().nonnegative(),
    receiptCode: z.string().max(255),
    receiptDate: z.string().max(10),
    unit: z.string().max(100),
    department: z.string().max(100),
    debitAccount: emptyNullableString(z.string().max(100)).default(null),
    creditAccount: emptyNullableString(z.string().max(100)).default(null),
    delivererName: emptyNullableString(z.string().max(255)).default(null),
    referenceType: emptyNullableString(z.string().max(255)).default(null),
    referenceCode: emptyNullableString(z.string().max(255)).default(null),
    referenceDate: emptyNullableString(z.string().max(10)).default(null),
    referenceIssuer: emptyNullableString(z.string().max(255)).default(null),
    warehouseName: z.string().max(255),
    warehouseLocation: z.string().max(255),
    totalItemsPrice: z.number().nonnegative().default(0),
    totalMonetaryValue: z.string().max(255),
    attachedDocumentAmount: z.number().int().nonnegative(),
    items: z.array(ItemsSchema).default([]),
});