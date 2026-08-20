export function toCamelCase(obj: any): any {
    if (typeof obj !== "object" || obj === null || obj instanceof Date) {
        return obj;
    }

    const camelCaseKey = (key: string) =>
        key.replace(/_([a-zA-Z])/g, (_, char) => char.toUpperCase());

    if (Array.isArray(obj)) {
        return obj.map((item) => toCamelCase(item));
    }

    const newObj: any = {};

    for (const [key, value] of Object.entries(obj)) {
        const newKey = camelCaseKey(key);

        newObj[newKey] =
            typeof value === "object" &&
            value !== null &&
            value !== undefined &&
            !Array.isArray(value) &&
            !(value instanceof Date)
                ? toCamelCase(value)
                : value;
    }

    return newObj;
}

export function toSnakeCase(obj: any): any {
    if (obj === null || typeof obj !== "object" || obj instanceof Date) {
        return obj;
    }

    if (Array.isArray(obj)) {
        return obj.map(toSnakeCase);
    }

    const snakeCaseKey = (key: string) =>
        key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
    
    const newObj: any = {};

    for (const [key, value] of Object.entries(obj)) {
        const newKey = snakeCaseKey(key);
        newObj[newKey] = toSnakeCase(value);
    }

    return newObj;
}