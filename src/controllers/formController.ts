import { Request, Response } from "express";
import { parseAndValidate } from "../lib/validator";
import { ListFormsRequestSchema } from "../dto/form/dto";
import { getListForms } from "../services/formServices";
import { sendErrorResponse } from "../util/responseUtil";

export async function getAllForms(req: Request, res: Response) {
    try {
        parseAndValidate(ListFormsRequestSchema, req.query);

        const forms = await getListForms(req);
        res.json(forms);

    } catch (error: any) {
       sendErrorResponse(req, res, error, error.customValidateError ? 400 : 500);
    }
}





