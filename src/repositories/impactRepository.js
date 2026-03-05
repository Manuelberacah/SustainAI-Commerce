import { query } from '../config/db.js';

export async function getProductsByIds(productIds) {
  const sql = `
    SELECT id, name, plastic_grams, carbon_factor, is_local_sourced
    FROM products
    WHERE id = ANY($1::int[])
  `;

  const result = await query(sql, [productIds]);
  return result.rows;
}

export async function createImpactReport(payload) {
  const sql = `
    INSERT INTO impact_reports (
      order_reference,
      plastic_saved_total,
      carbon_avoided_total,
      local_sourcing_summary,
      human_readable_impact,
      ai_log_id
    ) VALUES ($1,$2,$3,$4,$5,$6)
    RETURNING *
  `;

  const values = [
    payload.orderReference,
    payload.plasticSavedTotal,
    payload.carbonAvoidedTotal,
    payload.localSourcingSummary,
    payload.humanReadableImpact,
    payload.aiLogId
  ];

  const result = await query(sql, values);
  return result.rows[0];
}
