import { Request, Response } from "express";
import { parseAndValidate, checkRecordExists, checkDuplicateData, checkMatchingParent } from "../lib/validator";
import { responseUtil as ru } from "../util/responseUtil";
import * as dto from "../dto/receipt/dto";
import * as service from "../services/receiptServices";

export async function getAllReceipts(req: Request, res: Response) {
    try {
        const request = parseAndValidate(dto.ListReceiptsRequestSchema, req.query);
        
        const receipts = await service.getReceiptList(request);
        res.json(receipts);

    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function getReceipt(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.DeleteOrGetDetailReceiptRequestSchema, req.query);
        
        await checkRecordExists(
            "receipt",
            request.id,
            "deleted"
        )

        const receipts = await service.getReceiptDetail(request);
        res.json(receipts);

    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function deleteReceipt(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.DeleteOrGetDetailReceiptRequestSchema, req.query);
        
        await checkRecordExists(
            "receipt",
            request.id,
            "deleted"
        )

        await service.softDeleteReceipt(request);
        ru.sendSuccessResponse(res, "delete", "receipt");
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function updateReceipt(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.UpdateReceiptRequestSchema, req.body);
        
        await checkRecordExists(
            "receipt",
            request.id,
            "deleted"
        );

        await checkDuplicateData (
            "receipt",
            true,
            request,
            ["receipt_code"],
            null,
            "deleted"
        );

        for (let item of request.items ?? []) {
            if(item && item.id) {
                await checkRecordExists("items", item.id, "deleted");
                await checkMatchingParent("items", [item.id], "receipt", "receipt_id", request.id);
            }

            await checkDuplicateData (
                "items",
                true,
                item,
                ["item_code"],
                {name: "receipt_id", equal: true, value: request.id},
                "deleted"
            );
        }

        await service.updateReceiptWithItems(request);
        ru.sendSuccessResponse(res, "update", "receipt");
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function createReceipt(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.CreateReceiptRequestSchema, req.body);
        
        await checkRecordExists(
            "receipt_format",
            request.receiptFormatId,
            "deleted"
        );

        await checkDuplicateData (
            "receipt",
            false,
            request,
            ["receipt_code"],
            null,
            "deleted"
        );

        const resultId = await service.createReceiptWithItems(request);
        ru.sendSuccessResponse(res, "create", "receipt", {newId: resultId});
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}