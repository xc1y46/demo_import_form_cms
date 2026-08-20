import { pool } from "../db/database";

export async function getAllImportForms() {
    const result = await pool.query(`
        SELECT 
            f.id,
            format_name,
            legal_reference_1 as format_ref_1,
            legal_reference_2 as format_ref_2,
            form_title,
            form_code,
            unit,
            department,
            warehouse_name
        FROM form f
        LEFT JOIN form_format ff
        ON f.form_format_id = ff.id
        WHERE f.deleted = false
    `);

    return result.rows;
}