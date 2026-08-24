import { z } from "zod";
import { ErrorField, TableModel, ErrorType } from "../enums/messages";
import { pool } from "../db/database";
import { StringUtil as su } from "../util/stringUtil";

//Validate điều kiện tùy ý
export function customValidate(condition: boolean, errorMessages: string, statusCode: number) {
    if (condition) {
        throw {
            statusCode: statusCode,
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
            statusCode: 400,
            customValidateError: true,
            message: errMess,
        };
    }

    return schema.parse(data);
}

//Check xem id có tồn tại hay ko
export async function checkRecordExists (
    modelName: string,
    id: number | string,
    modelDeletedFlag: string = "",
    customErrorMessage: string = ""
) {
    const errMess = await validateExistRecord(modelName, modelDeletedFlag, id);

    if (errMess !== "") {
        throw {
            statusCode: 400,
            customValidateError: true,
            message: customErrorMessage === "" ? errMess : customErrorMessage,
        };
    }
}

//Check các trường dữ liệu ko được trùng đã có ở db
export async function checkDuplicateData(
    modelName: string,
    isEdit: boolean = false,
    data: any,
    fields: string[],
    addtionalConditions: { name: string, value: any, equal: boolean} | null = null,
    modelDeletedFlag: string = "",
    customErrorMessage: string = ""
) {
    const errMess = await validateDuplicateData(modelName, modelDeletedFlag, isEdit, data, fields, addtionalConditions);

    if (errMess !== "") {
        throw {
            statusCode: 400,
            customValidateError: true,
            message: customErrorMessage === "" ? errMess : customErrorMessage,
        };
    }
}

//Check id bảng phụ có thuộc về dữ liệu bảng chính đang tương tác ko
export async function checkMatchingParent(
    modelName: string,
    ids: any[],
    parentModelName: string,
    parentRefFieldname: string,
    parentId: any,
    customErrorMessage: string = ""
) {
    const errMess = await validateMatchingParent(modelName, ids, parentModelName, parentRefFieldname, parentId);

    if (errMess !== "") {
        throw {
            statusCode: 400,
            customValidateError: true,
            message: customErrorMessage === "" ? errMess : customErrorMessage,
        };
    }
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
                return `${field} ${ErrorType.WrongDataType}`;
            case message.includes("expected boolean, received null"):
                return `${ErrorType.Required} ${field}`;
            case message.includes("must contain at least"):
            case message.includes("too small: expected string to have >="):
                return `${field} ${ErrorType.TooShort}`;
            case message.includes("must contain at most"):
            case message.includes("too big: expected string to have <="):
                return `${field} ${ErrorType.TooLong}`;
            case message.includes("must be greater than or equal"):
                return `${field} ${ErrorType.NumTooSmall}`;
            case message.includes("must be less than or equal"):
                return `${field} ${ErrorType.NumTooBig}`;
            case message.includes("expected")
                && (message.includes("received undefined")
                || message.includes("received null")):
                return `${ErrorType.Required} ${field}`;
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

    const modelMessName = Object.hasOwn(TableModel, modelName.toString())
        ? TableModel[modelName.toString() as keyof typeof TableModel]
        : modelName.toString();

    if (!result.rowCount || result.rows.length === 0) {
        return `${modelMessName} ${ErrorType.NotExistOrDeleted}`;
    }

    return "";
}

async function validateDuplicateData(
    modelName: string,
    modelDeletedFlag: string = "", //Bỏ qua các bản ghi bị xóa mềm
    isEdit: boolean = false, //Ko tính bản ghi hiện tại nếu đang update
    data: any,
    fields: string[], //Các trường cần check
    addtionalConditions: { name: string, value: any, equal: boolean} | null = null //Điều kiện đi kèm thêm cho mọi trường cần check
): Promise<string> {

    for (const field of fields) {
        const rightFieldName = su.toCamelCaseString(field);
        const trimmedValue = !data[rightFieldName] ? data[field] : data[rightFieldName];

        if (trimmedValue === undefined || trimmedValue === null || trimmedValue === "") {
            continue;
        }

        const condition = `
            ${isEdit ? (data.id ? "id <> " + data.id : "true") : "true"} AND
            ${modelDeletedFlag !== "" ? `${modelDeletedFlag} = false` : "true"} AND 
            ${addtionalConditions !== null ? `${addtionalConditions.name} ${addtionalConditions.equal ? "=" : "<>"} ${addtionalConditions.value}` : "true"} AND 
            ${field} = $1
        `;

        const result = await pool.query(`SELECT 1 FROM ${modelName} WHERE ${condition}`, [trimmedValue]);

        if (result.rows.length > 0) {
            const fieldMessName = Object.hasOwn(ErrorField, rightFieldName.toLowerCase())
            ? ErrorField[rightFieldName.toLowerCase() as keyof typeof ErrorField]
            : rightFieldName;

            return `${fieldMessName} ${ErrorType.Exist} (${trimmedValue})`;
        }
    }

    return "";
}

async function validateMatchingParent(
    modelName: string,
    ids: any[],
    parentModelName: string,
    parentRefFieldname: string,
    parentId: any,
): Promise<string> {

    for (const id of ids) {
        const result = await pool.query(
            `SELECT 1 FROM ${modelName} WHERE id = $1 AND ${parentRefFieldname} = $2`,
            [id, parentId]
        );

        if (result.rows.length == 0) {
            return TableModel[modelName as keyof typeof TableModel] + " " +
                ErrorType.NotExist + " trong " +
                TableModel[parentModelName as keyof typeof TableModel] + ` (id: ${id})`;
        }
    }
    return "";
}