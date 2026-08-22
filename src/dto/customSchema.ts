import { z } from "zod";
import { StringUtil } from "../util/stringUtil";

export const emptyNullableString = (schema = z.string()) =>
    z.preprocess(
        (value) => value === "" ? null : value,
        schema.nullable()
    );

//Cho parse string từ query thành boolean do z.coerce.boolean() bị lỗi luôn trả lại true
export function booleanStringSchema(schema: z.ZodTypeAny = z.boolean().optional().nullable()) {
    return z.preprocess((val) => {
        if (typeof val === "string") {
            if (StringUtil.isNullOrEmpty(val) || val === "null") {
                return null;
            }
            const lower = val.toLowerCase();
            if (lower === "false" || lower === "0") {
                return false;
            }
            if (lower === "true" || lower === "1") {
                return true;
            }
        }
        if (typeof val === "number") {
            return val !== 0;
        }
        return val;
    }, schema);
}