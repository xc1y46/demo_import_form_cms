export function sendErrorResponse(req: any, res: any, error: any, statusCode: number = 500) {

    console.error({
        status: statusCode,
        message: error.message || "Internal Server Error",
        url: `${req.originalUrl}`,
    });

    const err = error as Error;
    res.status(statusCode).json({
        message: err.message || "Internal Server Error",
    });
}