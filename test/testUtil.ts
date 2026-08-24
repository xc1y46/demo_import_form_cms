import { expect } from "vitest";

export function nullableField(dataType: string, matcher?: any) {
    return expect.toSatisfy((value) => {
        if (value === null) {
            return true;
        }

        if (dataType === "array") {
            if (!Array.isArray(value)) {
                return false;
            }

            return matcher
                ? matcher.asymmetricMatch(value)
                : true;
        }

        return typeof value === dataType;
    });
}