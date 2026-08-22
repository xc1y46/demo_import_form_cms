import { Request, Response } from "express";
import { parseAndValidate, checkRecordExists, checkDuplicateData } from "../lib/validator";
import { responseUtil as ru } from "../util/responseUtil";
import * as dto from "../dto/receiptFormat/dto";
import * as service from "../services/receiptFormatServices";

export async function getAllFormats(req: Request, res: Response) {
    try {
        const request = parseAndValidate(dto.GetDropDownListReceiptFormatSchema, req.query);
        
        const formats = await service.getDropDownFormatList(request);
        res.json(formats);

    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function deleteFormat(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.DeleteReceiptFormatSchema, req.query);
        
        await checkRecordExists(
            "receipt_format",
            request.id,
            "deleted"
        )

        await checkDuplicateData(
            "receipt",
            false,
            {receipt_format_id: request.id},
            ["receipt_format_id"],
            null,
            "deleted",
            "Không được xóa mẫu đơn đang trong sử dụng"
        )

        await service.softDeleteFormat(request);
        ru.sendSuccessResponse(res, "delete", "receipt_format");
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function updateFormat(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.UpdateReceiptFormatSchema, req.body);
        
        await checkRecordExists(
            "receipt_format",
            request.id,
            "deleted"
        );

        await checkDuplicateData (
            "receipt_format",
            true,
            request,
            ["format_internal_name"],
            null,
            "deleted"
        );

        await service.updateNonDeletedFormat(request);
        ru.sendSuccessResponse(res, "update", "receipt_format");
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}

export async function createFormat(req: Request, res: Response) {
    try {
        const request : any = parseAndValidate(dto.CreateReceiptFormatSchema, req.body);

        await checkDuplicateData (
            "receipt_format",
            false,
            request,
            ["format_internal_name"],
            null,
            "deleted"
        );

        const resultId = await service.createNewFormat(request);
        ru.sendSuccessResponse(res, "create", "receipt_format", {newId: resultId});
        
    } catch (error: any) {
       ru.sendErrorResponse(req, res, error);
    }
}