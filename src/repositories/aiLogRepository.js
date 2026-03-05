import { query } from '../config/db.js';

export async function insertAiLog({ moduleName, prompt, response, status, errorMessage = null }) {
  const sql = `
    INSERT INTO ai_logs (module_name, prompt_text, response_text, status, error_message)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, created_at
  `;

  const values = [moduleName, prompt, response, status, errorMessage];
  const result = await query(sql, values);
  return result.rows[0];
}
