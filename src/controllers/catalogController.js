import { generateCatalogTags } from '../services/catalogService.js';

export async function generateCatalogController(req, res) {
  const body = req.validatedBody;

  const result = await generateCatalogTags({
    productName: body.product_name,
    description: body.description,
    materials: body.materials
  });

  return res.status(201).json({
    success: true,
    module: 'ai_auto_category_tag_generator',
    record_id: result.recordId,
    ai_log_id: result.aiLogId,
    output: result.data
  });
}
