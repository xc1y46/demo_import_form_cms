export const StringUtil = {

    isValidJson(str: string): boolean {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    },

    isNullOrEmpty(s: any) {
        try {
            s = s.toString();
            return s === undefined || s === null || s === "" || s.replace(/\s/g, "") === "";
        } catch (err) {
            return true;
        }
    },

    wrapString(param: any, character: string) {
        return `${character}${param}${character}`;
    },

    toCamelCase(obj: any): any {
        if (typeof obj !== "object" || obj === null || obj instanceof Date) {
            return obj;
        }

        if (Array.isArray(obj)) {
            return obj.map((item) => this.toCamelCase(item));
        }

        const camelCaseKey = (key: string) =>
            key.replace(/_([a-zA-Z])/g, (_, char) => char.toUpperCase());

        const newObj: any = {};

        for (const [key, value] of Object.entries(obj)) {
            const newKey = camelCaseKey(key);
            newObj[newKey] = this.toCamelCase(value);
        }

        return newObj;
    },

    toSnakeCase(obj: any): any {
        if (obj === null || typeof obj !== "object" || obj instanceof Date) {
            return obj;
        }

        if (Array.isArray(obj)) {
            return obj.map((item) => this.toSnakeCase(item));
        }

        const snakeCaseKey = (key: string) =>
            key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
        
        const newObj: any = {};

        for (const [key, value] of Object.entries(obj)) {
            const newKey = snakeCaseKey(key);
            newObj[newKey] = this.toSnakeCase(value);
        }

        return newObj;
    },

    toCamelCaseString(value: string): string {
        return value.replace(
            /_([a-zA-Z])/g,
            (_, char) => char.toUpperCase()
        );
    },

    toSnakeCaseString(value: string): string {
        return value.replace(
            /[A-Z]/g,
            (char) => `_${char.toLowerCase()}`
        );
    },

    //Format default của postgres là YYYY/MM/DDT17:00:00.000Z
    dateToString(date: Date, format: string): string {
        const pad = (value: number) => value.toString().padStart(2, "0");

        const replacements: Record<string, string> = {
            YYYY: date.getFullYear().toString(),
            MM: pad(date.getMonth() + 1),
            DD: pad(date.getDate()),
            HH: pad(date.getHours()),
            mm: pad(date.getMinutes()),
            ss: pad(date.getSeconds())
        };

        return format.replace(
            /YYYY|MM|DD|HH|mm|ss/g,
            (match) => replacements[match]
        );
    }
}