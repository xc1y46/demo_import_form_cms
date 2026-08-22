import { pool } from "../db/database";
import { queryBuilder as qb } from "../lib/queryBuilder";
import { StringUtil as su } from "../util/stringUtil";

export async function getDropDownFormatList(req: any) {

    const temp = [
        qb.condition("deleted", "=", false),
        qb.condition("format_internal_name", "LIKE", req.formatName),
    ];
    const q = qb.conditionQuery(temp, "SELECT");

    var query = `
        SELECT
            id,
            format_internal_name,
            format_display_name,
            receipt_title,
            legal_reference_first,
            legal_reference_second
        FROM receipt_format
        WHERE ${q.query}
        ORDER BY last_modified DESC
    `;

    console.log("hehe", query);

    const result = await pool.query(query, q.params);
    return su.toCamelCase(result.rows);
}

export async function softDeleteFormat(req: any) {
    const temp = [
        qb.condition("deleted", "=", true),
        qb.condition("last_modified", "=", new Date()),
    ];
    const q = qb.conditionQuery(temp, "UPDATE");

    var query = `
        UPDATE receipt_format SET
        ${q.query}
        WHERE id = $1
    `;

    await pool.query(query, [
        req.id,
        ...q.params
    ]);
}

export async function updateNonDeletedFormat(req: any) {
    const {id, ...rest} = req;
    const keys = Object.keys(rest);

    const temp = keys.map((k: any) => {
        return qb.condition(su.toSnakeCaseString(k), "=", rest[k]);
    })
    temp.push(qb.condition("last_modified", "=", new Date()));
    const q = qb.conditionQuery(temp, "UPDATE");

    var query = `
        UPDATE receipt_format SET
        ${q.query}
        WHERE id = $1
    `;

    await pool.query(query, [
        id,
        ...q.params
    ]);
}

export async function createNewFormat(req: any) {
    const keys = Object.keys(req);

    var fieldNames: string[] = [];
    keys.map(k => {fieldNames.push(su.toSnakeCaseString(k))});
    fieldNames.push("last_modified");

    const temp = keys.map((k: any) => {
        return qb.condition(su.toSnakeCaseString(k), "=", req[k]);
    })
    temp.push(qb.condition("last_modified", "=", new Date()));
    const q = qb.conditionQuery(temp, "CREATE");

    var query = `
        INSERT INTO receipt_format (${fieldNames.join(',')})
        VALUES (${q.query})
        RETURNING id
    `;

    const result = await pool.query(query, q.params);
    const newId = result.rows[0].id;

    return newId;
}