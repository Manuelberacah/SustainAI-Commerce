import { generateImpactReport } from '../services/impactService.js';

export async function generateImpactController(req, res) {
  const body = req.validatedBody;

  const result = await generateImpactReport({
    orderReference: body.order_reference,
    items: body.items.map((item) => ({
      productId: item.product_id,
      quantity: item.quantity
    }))
  });

  return res.status(201).json({
    success: true,
    module: 'ai_impact_reporting_generator',
    record_id: result.recordId,
    ai_log_id: result.aiLogId,
    output: result.data
  });
}
