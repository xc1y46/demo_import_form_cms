import { pool } from "../db/database";
import { tableName as tbl } from "../enums/db";
import { pagingQuery } from "../util/queryUtil";

export async function getListForms(req: any) {
    const result = await pool.query(`
        SELECT 
            f.id,
            legal_reference_1 as format_ref_1,
            legal_reference_2 as format_ref_2,
            form_title,
            form_code,
            unit,
            department,
            warehouse_name
        FROM ${tbl.form} f
        LEFT JOIN ${tbl.form_format} ff
        ON f.form_format_id = ff.id
        WHERE
            
            f.deleted = false
        ORDER BY f.last_modified DESC
        ${pagingQuery(req.query.pageIndex, req.query.pageSize)}
    `);

    return result.rows;
}

