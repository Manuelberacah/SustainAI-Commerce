import { query } from '../config/db.js';

export async function createCatalogAiResult(payload) {
  const sql = `
    INSERT INTO catalog_ai_results (
      product_name,
      product_description,
      materials,
      primary_category,
      sub_category,
      seo_tags,
      sustainability_filters,
      ai_log_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING *
  `;

  const values = [
    payload.productName,
    payload.productDescription,
    payload.materials,
    payload.primaryCategory,
    payload.subCategory,
    payload.seoTags,
    payload.sustainabilityFilters,
    payload.aiLogId
  ];

  const result = await query(sql, values);
  return result.rows[0];
}
