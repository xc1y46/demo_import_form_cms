import { z } from "zod";
import { ErrorField, ErrorModel, ErrorType } from "../enums/errorMessage";
import { pool } from "../db/database";

export function customValidate(condition: boolean, errorMessages: string) {
    if (condition) {
        throw {
            customValidateError: true,
            message: errorMessages ?? "Custom validate error",
        };
    }
}

//Parse schema zod và trả lại object
export function parseAndValidate(schema: z.ZodTypeAny, data: any) {
    const errMess = validateZod(schema, data);

    if (errMess !== "") {
        throw {
            customValidateError: true,
            message: errMess,
        };
    }

    return schema.parse(data);
}

function validateZod(schema: z.ZodTypeAny, data: any): string {
    const result = schema.safeParse(data);

    if (!result.success && result.error.issues.length > 0) {
        const err = result.error.issues[0];
        const path = err.path[err.path.length - 1].toString();
        const field = Object.hasOwn(ErrorField, path.toLowerCase())
            ? ErrorField[path.toLowerCase() as keyof typeof ErrorField]
            : path;

        const message = err.message.toLowerCase();

        switch (true) {
            case message.includes("required"):
            case message.includes("expected number, received nan"):
            case message.includes("expected boolean, received null"):
                return `${ErrorType.Required} ${field}`;
            case message.includes("must contain at least"):
                return `${field} ${ErrorType.TooShort}`;
            case message.includes("must contain at most"):
                return `${field} ${ErrorType.TooLong}`;
            case message.includes("must be greater than or equal"):
                return `${field} ${ErrorType.NumTooSmall}`;
            case message.includes("must be less than or equal"):
                return `${field} ${ErrorType.NumTooBig}`;
            case message.includes("expected string, received"):
            case message.includes("expected number, received"):
            case message.includes("expected date, received"):
            case message.includes("invalid type"):
                return `${field} ${ErrorType.WrongDataType}`;
            case message.includes("invalid email"):
            case message.includes("invalid number"):
            case message.includes("invalid date"):
            case message.includes("invalid url"):
            case message.includes("invalid enum value"): {
                const match = message.match(/received\s+'([^']+)'/);
                const receivedValue = match ? match[1] : null;
                return `${ErrorType.InvalidField} ${receivedValue} ${ErrorType.InvalidData}`;
            }
            default:
                return `${field} ${err.message}`;
        }
    }
    
    return "";
}

//Check xem id có tồn tại hay ko
export async function checkRecordExists(
    modelName: string,
    id: number | string,
    modelDeletedFlag: string = "",
    customErrorMessage: string = ""
) {
    const errMess = await validateExistRecord(modelName, modelDeletedFlag, id);

    if (errMess !== "") {
        throw {
            customValidateError: true,
            message: customErrorMessage === "" ? errMess : customErrorMessage,
        };
    }
}

async function validateExistRecord(
    modelName: string,
    modelDeletedFlag: string = "", //Bỏ qua các bản ghi bị xóa mềm
    id: number | string
): Promise<string> {
    if (id === undefined || id === null || id === "") {
        return "Id không được để rỗng";
    }

    const condition = `
        id = ${id}
        ${modelDeletedFlag !== "" ? `AND ${modelDeletedFlag} = false` : ""}
    `;

    const result = await pool.query(`SELECT 1 FROM ${modelName} WHERE ${condition}`);

    const modelMessName = Object.hasOwn(ErrorModel, modelName.toString())
        ? ErrorModel[modelName.toString() as keyof typeof ErrorModel]
        : modelName.toString();

    if (!result.rowCount || result.rows.length === 0) {
        return `${modelMessName} ${ErrorType.NotExistOrDeleted}`;
    }

    return "";
}