import { StringUtil as su } from "../util/stringUtil";

export type operationType = "SELECT" | "DELETE" | "CREATE" | "UPDATE"

type conditionType = "="| "<>" | "LIKE" | "IN";
type conditionParam = {
    name: string,
    condition: conditionType,
    value: any,
}

export const queryBuilder = {

    //constructor
    condition (name: string, condition: conditionType, value: any) : conditionParam {
        return {
            name,
            condition,
            value
        }
    },

    conditionQuery(conditions: conditionParam[], operation: operationType) {
        var params: any[] = [];
        var query: string[] = [];

        conditions.map((c, index) => {
            if(c.value !== null && c.value !== undefined) {
                switch(operation){
                    case "SELECT":
                    {
                        query.push(`${c.name} ${c.condition} $${index += 1}`);
                        params.push(
                            c.condition == "LIKE" ?
                            su.wrapString(c.value, "%") : c.value
                        );
                        break;
                    }
                    case "DELETE":
                    {
                        query.push(`${c.name} = $${index += 1}`);
                        params.push(c.value);
                        break;
                    }
                    case "UPDATE":
                    {
                        query.push(`${c.name} = $${index += 2}`);
                        params.push(c.value);
                        break;
                    }
                    case "CREATE":
                    {
                        query.push(`$${index += 1}`);
                        params.push(c.value);
                        break;
                    }
                }
            }
        })
        
        const splitString = operation == "SELECT" || operation == "DELETE" ? "\n AND " : ", ";

        return {
            params,
            query: query.join(splitString)
        }
    },

    pagingQuery (pageIndex: number = 1, pageSize: number = 10) {
        return `
            LIMIT ${pageSize}
            OFFSET ${(pageIndex - 1) * pageSize}
        `; 
    },
}