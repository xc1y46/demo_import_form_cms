import { StringUtil as su } from "../util/stringUtil";
import { PoolClient } from "pg";

type operationType = "SELECT" | "DELETE" | "CREATE" | "UPDATE"
type conditionType = "="| "<>" | "LIKE" | "IN" | ">=" | "<=";
type conditionParam = {
    name: string,
    condition: conditionType,
    value: any,
} | null;

export const queryBuilder = {

    //constructor
    condition (name: string, condition: conditionType, value: any) : conditionParam {
        return {
            name,
            condition,
            value
        }
    },

    conditionQuery(conditions: conditionParam[], operation: operationType, indexOffset: number = 1) {
        var params: any[] = [];
        var query: string[] = [];

        conditions.map((c, index) => {
            if(c === null) return;
            switch(operation){
                case "SELECT":
                {
                    if(c.value == null || c.value == undefined) break;
                    query.push(`${c.name} ${c.condition} $${index += indexOffset}`);
                    params.push(
                        c.condition == "LIKE" ?
                        su.wrapString(c.value, "%") : c.value
                    );
                    break;
                }
                case "DELETE":
                {
                    if(c.value == null || c.value == undefined) break;
                    query.push(`${c.name} = $${index += indexOffset}`);
                    params.push(c.value);
                    break;
                }
                case "UPDATE":
                {
                    query.push(`${c.name} = $${index += indexOffset}`);
                    params.push(c.value);
                    break;
                }
                case "CREATE":
                {
                    query.push(`$${index += indexOffset}`);
                    params.push(c.value);
                    break;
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

    //Suffix tx cuối hàm cho các hàm dùng transaction
    async createUpdateSubtableTx(
        tx: PoolClient,
        subModelName: string,  //Tên bảng phụ cần cập nhật/ thêm mới
        subModelData: any[], //Dữ liệu
        mainModelRefFieldName: string, //Tên trường foregin key trỏ đến bảng chính
        mainModelId: number | string //Id tham chiếu bảng chính
    ) {
        for (let data of subModelData) {
            const { id, ...rest } = data;
            const keys = Object.keys(rest);

            //Create
            if(id == null) {
                var fieldNames: string[] = [];
                keys.map(k => {fieldNames.push(su.toSnakeCaseString(k))});
                fieldNames.push(mainModelRefFieldName);

                const temp = keys.map((k: any) => {
                    return this.condition("", "=", rest[k]);
                })
                temp.push(this.condition("", "=", mainModelId));

                const q = this.conditionQuery(temp, "CREATE");

                var query = `
                    INSERT INTO ${subModelName} (${fieldNames.join(',')})
                    VALUES (${q.query})
                `;

                await tx.query(query, q.params);
            }
            //Update
            else {
                const temp = keys.map((k: any) => {
                    return this.condition(su.toSnakeCaseString(k), "=", rest[k]);
                })
                const q = this.conditionQuery(temp, "UPDATE");

                var query = `
                    UPDATE ${subModelName} SET
                    ${q.query}
                    WHERE id = $1
                `;

                await tx.query(query, [
                    id,
                    ...q.params
                ]);
            }
        }
    },
}