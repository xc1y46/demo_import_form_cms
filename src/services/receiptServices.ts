import { pool, transaction } from "../db/database";
import { queryBuilder as qb } from "../lib/queryBuilder";
import { StringUtil as su } from "../util/stringUtil";

export async function getReceiptList(req: any) {

    const temp = [
        qb.condition("r.deleted", "=", false),
        qb.condition("receipt_code", "ILIKE", req.receiptCode),
        qb.condition("rf.receipt_title", "ILIKE", req.receiptTitle),
        qb.condition("unit", "ILIKE", req.unit),
        qb.condition("department", "ILIKE", req.department),
        qb.condition("deliverer_name", "ILIKE", req.delivererName),
        qb.condition("warehouse_name", "ILIKE", req.warehouseName),
        req.receiptDateStart ? qb.condition("receipt_date", ">=", req.receiptDateStart): qb.condition("true", "=", true),
        req.receiptDateEnd ? qb.condition("receipt_date", "<=", req.receiptDateEnd) : qb.condition("true", "=", true),
    ];
    const q = qb.conditionQuery(temp, "SELECT");

    var query = `
        SELECT
            r.id,
            receipt_title,
            receipt_code,
            receipt_date,
            unit,
            department,
            warehouse_name,
            deliverer_name,
            r.last_modified,
            COUNT(*) OVER() AS total_count
        FROM receipt r
        LEFT JOIN receipt_format rf
        ON r.receipt_format_id = rf.id
        WHERE ${q.query}
        ORDER BY r.last_modified DESC
        ${qb.pagingQuery(req.pageIndex, req.pageSize)}
    `;

    const result = await pool.query(query, q.params);
    return su.toCamelCase(result.rows);
}

export async function getReceiptDetail(req: any) {

    const temp =[
        qb.condition("r.id", "=", req.id),
        qb.condition("r.deleted", "=", false),
    ];
    const q = qb.conditionQuery(temp, "SELECT");

    var query = `
        SELECT
            r.id,
            r.receipt_format_id,
            format_display_name,
            legal_reference_first,
            legal_reference_second,
            receipt_title,
            receipt_code,
            receipt_date,
            unit,
            department,
            debit_account,
            credit_account,
            deliverer_name,
            reference_type,
            reference_code,
            reference_date,
            reference_issuer,
            warehouse_name,
            warehouse_location,
            total_items_price,
            total_monetary_value,
            attached_document_amount,
            r.last_modified,
            (
                SELECT json_agg(
                    json_build_object(
                        'id', i.id,
                        'item_name', i.item_name,
                        'item_code', i.item_code,
                        'unit_of_mesurement', i.unit_of_mesurement,
                        'documented_quantity', i.documented_quantity,
                        'received_quantity', i.received_quantity,
                        'unit_price', i.unit_price,
                        'total_price', i.total_price,
                        'deleted', i.deleted
                    )
                )
                FROM items i
                WHERE i.receipt_id = r.id
                AND i.deleted = false
            ) AS items
        FROM receipt r
        LEFT JOIN receipt_format rf ON r.receipt_format_id = rf.id
        WHERE ${q.query}
    `;

    const result = await pool.query(query, q.params);
    return su.toCamelCase(result.rows[0]);
}

export async function softDeleteReceipt(req: any) {

    const temp = [
        qb.condition("deleted", "=", true),
        qb.condition("last_modified", "=", new Date()),
    ];
    const q = qb.conditionQuery(temp, "UPDATE", 2);

    var query = `
        UPDATE receipt SET
        ${q.query}
        WHERE id = $1
    `;

    await pool.query(query, [
        req.id,
        ...q.params
    ]);
}

export async function updateReceiptWithItems(req: any) {
    await transaction(async (client) => {

        const {id, items, ...rest} = req;
        const keys = Object.keys(rest);

        const temp = keys.map((k: any) => {
            return qb.condition(su.toSnakeCaseString(k), "=", rest[k]);
        })
        temp.push(qb.condition("last_modified", "=", new Date()));
        const q = qb.conditionQuery(temp, "UPDATE", 2);

        var query = `
            UPDATE receipt SET
            ${q.query}
            WHERE id = $1
        `;

        await client.query(query, [
            id,
            ...q.params
        ]);

        //items
        req.items = req.items.map((i: any) =>{
            return {
                ...i,
                last_modified: new Date()
            }
        });

        await qb.createUpdateSubtableTx(client, "items", req.items, "receipt_id", req.id);
    });
}

export async function createReceiptWithItems(req: any) {
    return await transaction(async (client) => {
        const {items, ...rest} = req;
        const keys = Object.keys(rest);

        var fieldNames: string[] = [];
        keys.map(k => {fieldNames.push(su.toSnakeCaseString(k))});
        fieldNames.push("last_modified");

        const temp = keys.map((k: any) => {
            return qb.condition("", "=", rest[k]);
        })
        temp.push(qb.condition("last_modified", "=", new Date()));
        const q = qb.conditionQuery(temp, "CREATE");

        var query = `
            INSERT INTO receipt (${fieldNames.join(',')})
            VALUES (${q.query})
            RETURNING id
        `;

        const result = await client.query(query, q.params);
        const newId = result.rows[0].id;

        //items
        req.items = req.items.map((i: any) =>{
            return {
                ...i,
                last_modified: new Date()
            }
        });

        await qb.createUpdateSubtableTx(client, "items", req.items, "receipt_id", newId);
        return newId;
    });
}