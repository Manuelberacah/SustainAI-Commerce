import { generateStructuredJson } from './aiService.js';
import { getProductsByIds, createImpactReport } from '../repositories/impactRepository.js';
import { insertAiLog } from '../repositories/aiLogRepository.js';

const impactNarrativeSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['local_sourcing_summary', 'human_readable_impact'],
  properties: {
    local_sourcing_summary: { type: 'string' },
    human_readable_impact: { type: 'string' }
  }
};

export async function generateImpactReport(input) {
  const productIds = input.items.map((item) => item.productId);
  const uniqueProductIds = [...new Set(productIds)];
  const products = await getProductsByIds(uniqueProductIds);

  if (products.length !== uniqueProductIds.length) {
    throw new Error('One or more products were not found');
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  let plasticSavedTotal = 0;
  let carbonAvoidedTotal = 0;
  let localItemCount = 0;
  let totalItemCount = 0;

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    const quantity = item.quantity;

    plasticSavedTotal += Number(product.plastic_grams) * quantity;
    carbonAvoidedTotal += Number(product.carbon_factor) * quantity;

    if (product.is_local_sourced) {
      localItemCount += quantity;
    }

    totalItemCount += quantity;
  }

  const systemPrompt = [
    'You are an impact-report writing assistant for sustainable commerce.',
    'Return strict JSON only.',
    'Use the provided computed metrics directly without changing numeric values.',
    'Keep the tone professional and concise for B2B reporting.'
  ].join(' ');

  const userPrompt = JSON.stringify({
    task: 'Generate local sourcing summary and human readable impact statement',
    order_reference: input.orderReference,
    plastic_saved_total_grams: Number(plasticSavedTotal.toFixed(2)),
    carbon_avoided_total_kg: Number(carbonAvoidedTotal.toFixed(2)),
    local_item_count: localItemCount,
    total_item_count: totalItemCount
  });

  try {
    const aiResult = await generateStructuredJson({
      moduleName: 'impact_reporting',
      systemPrompt,
      userPrompt,
      jsonSchema: impactNarrativeSchema
    });

    const parsed = aiResult.parsed;

    const logRow = await insertAiLog({
      moduleName: 'impact_reporting',
      prompt: userPrompt,
      response: aiResult.rawResponse,
      status: 'success'
    });

    const saved = await createImpactReport({
      orderReference: input.orderReference,
      plasticSavedTotal: Number(plasticSavedTotal.toFixed(2)),
      carbonAvoidedTotal: Number(carbonAvoidedTotal.toFixed(2)),
      localSourcingSummary: parsed.local_sourcing_summary,
      humanReadableImpact: parsed.human_readable_impact,
      aiLogId: logRow.id
    });

    return {
      data: {
        plastic_saved_total: saved.plastic_saved_total,
        carbon_avoided_total: saved.carbon_avoided_total,
        local_sourcing_summary: saved.local_sourcing_summary,
        human_readable_impact: saved.human_readable_impact
      },
      recordId: saved.id,
      aiLogId: logRow.id
    };
  } catch (error) {
    await insertAiLog({
      moduleName: 'impact_reporting',
      prompt: userPrompt,
      response: null,
      status: 'failure',
      errorMessage: error.message
    });
    throw error;
  }
}
