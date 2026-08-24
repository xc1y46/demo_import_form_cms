import { TableModel, SuccessAction } from "../enums/messages";

export const responseUtil = {

    sendErrorResponse(req: any, res: any, error: any) {
        console.error({
            status: error.statusCode || 500,
            message: error.message || "Internal Server Error",
            url: `[${req.method}]${req.originalUrl}`,
        });

        res.status(error.statusCode || 500,).json({
            customValidateError: error.customValidateError || undefined,
            message: error.message || "Internal Server Error",
        });
    },

    sendSuccessResponse(res: any, action: string, model: string, additionContent: any = null) {
        res.status(200).json({
            showSuccess: true,
            message:
                SuccessAction[action as keyof typeof SuccessAction] + " " +
                TableModel[model as keyof typeof TableModel] +
                " Thành công",
            result : additionContent || undefined
        });
    }
}
