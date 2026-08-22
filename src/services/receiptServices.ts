import { pool } from "../db/database";
import { queryBuilder as qb } from "../lib/queryBuilder";

export async function getReceiptList(req: any) {

    const temp = [
        qb.condition("r.deleted", "=", false),
        qb.condition("r.receipt_code", "LIKE", req.receiptCode),
        qb.condition("r.unit", "LIKE", req.unit),
        qb.condition("r.department", "LIKE", req.department),
        qb.condition("r.deliverer_name", "LIKE", req.delivererName),
        qb.condition("r.warehouse_name", "LIKE", req.warehouseName),
        qb.condition("r.warehouse_location", "LIKE", req.unit),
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
            r.last_modified
        FROM receipt r
        LEFT JOIN receipt_format rf
        ON r.receipt_format_id = rf.id
        WHERE ${q.query}
        ORDER BY r.last_modified DESC
        ${qb.pagingQuery(req.pageIndex, req.pageSize)}
    `;

    const result = await pool.query(query, q.params);
    return result.rows;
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
            format_name,
            legal_reference_1,
            legal_reference_2,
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
                        'total_price', i.total_price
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
    return result.rows[0];
}

export async function softDeleteReceipt(req: any) {

    const temp = [
        qb.condition("deleted", "=", true),
        qb.condition("last_modified", "=", new Date()),
    ];
    const q = qb.conditionQuery(temp, "UPDATE");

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

    const temp = [
        qb.condition("receipt_code", "=", req.receiptCode),
        qb.condition("receipt_date", "=", req.receiptDate),
        qb.condition("unit", "=", req.unit),
        qb.condition("department", "=", req.department),
        qb.condition("debit_account", "=", req.debitAccount),
        qb.condition("credit_account", "=", req.creditAccount),
        qb.condition("deliverer_name", "=", req.delivererName),
        qb.condition("reference_type", "=", req.referenceType),
        qb.condition("reference_code", "=", req.referenceCode),
        qb.condition("reference_date", "=", req.referenceDate),
        qb.condition("reference_issuer", "=", req.referenceIssuer),
        qb.condition("warehouse_name", "=", req.warehouseName),
        qb.condition("warehouse_location", "=", req.warehouseLocation),
        qb.condition("total_items_price", "=", req.totalItemsPrice),
        qb.condition("total_monetary_value", "=", req.totalMonetaryValue),
        qb.condition("attached_document_amount", "=", req.attachedDocumentAmount),
        qb.condition("last_modified", "=", new Date()),
    ];
    const q = qb.conditionQuery(temp, "UPDATE");

    var query = `
        UPDATE receipt SET
        ${q.query}
        WHERE id = $1
    `;

    console.log("hehe", query);

    await pool.query(query, [
        req.id,
        ...q.params
    ]);
}

export async function createReceiptWithItems(req: any) {

    const temp = [
        qb.condition("", "=", req.receiptFormatId),
        qb.condition("", "=", req.receiptCode),
        qb.condition("", "=", req.receiptDate),
        qb.condition("", "=", req.unit),
        qb.condition("", "=", req.department),
        qb.condition("", "=", req.debitAccount),
        qb.condition("", "=", req.creditAccount),
        qb.condition("", "=", req.delivererName),
        qb.condition("", "=", req.referenceType),
        qb.condition("", "=", req.referenceCode),
        qb.condition("", "=", req.referenceDate),
        qb.condition("", "=", req.referenceIssuer),
        qb.condition("", "=", req.warehouseName),
        qb.condition("", "=", req.warehouseLocation),
        qb.condition("", "=", req.totalItemsPrice),
        qb.condition("", "=", req.totalMonetaryValue),
        qb.condition("", "=", req.attachedDocumentAmount)
    ];
    const q = qb.conditionQuery(temp, "CREATE");

    var query = `
        INSERT INTO receipt
        (receipt_format_id, receipt_code, receipt_date, unit, department, debit_account,
        credit_account, deliverer_name, reference_type, reference_code, reference_date,
        reference_issuer, warehouse_name, warehouse_location, total_items_price,
        total_monetary_value, attached_document_amount)
        VALUES
        (${q.query})
        RETURNING id
    `;

    const result = await pool.query(query, q.params);
    return result.rows[0].id;
}