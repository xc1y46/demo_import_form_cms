import { Request, Response } from "express";
import { getAllImportForms } from "../services/formServices";

export async function getAllForms(req: Request, res: Response) {
    try {
        const forms = await getAllImportForms(req);
        res.json(forms);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}