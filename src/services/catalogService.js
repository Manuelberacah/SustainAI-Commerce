import { PRODUCT_CATEGORIES, SUSTAINABILITY_FILTERS } from '../constants/catalog.js';
import { generateStructuredJson } from './aiService.js';
import { insertAiLog } from '../repositories/aiLogRepository.js';
import { createCatalogAiResult } from '../repositories/catalogRepository.js';

const catalogSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['primary_category', 'sub_category', 'seo_tags', 'sustainability_filters'],
  properties: {
    primary_category: { type: 'string' },
    sub_category: { type: 'string' },
    seo_tags: {
      type: 'array',
      minItems: 5,
      maxItems: 10,
      items: { type: 'string' }
    },
    sustainability_filters: {
      type: 'array',
      items: { type: 'string' }
    }
  }
};

export async function generateCatalogTags(input) {
  const systemPrompt = [
    'You are a catalog classification engine for sustainable B2B commerce.',
    'Return only strict JSON matching the schema.',
    `Primary category must be one of: ${PRODUCT_CATEGORIES.join(', ')}.`,
    `Sustainability filters should preferably use: ${SUSTAINABILITY_FILTERS.join(', ')}.`,
    'SEO tags must be concise, lowercase, and between 5 and 10 entries.'
  ].join(' ');

  const userPrompt = JSON.stringify({
    task: 'Classify product and generate tags/filters',
    product_name: input.productName,
    description: input.description,
    materials: input.materials,
    allowed_primary_categories: PRODUCT_CATEGORIES,
    allowed_sustainability_filters: SUSTAINABILITY_FILTERS
  });

  let aiLogId;

  try {
    const aiResult = await generateStructuredJson({
      moduleName: 'catalog_generator',
      systemPrompt,
      userPrompt,
      jsonSchema: catalogSchema
    });

    const parsed = aiResult.parsed;

    if (!PRODUCT_CATEGORIES.includes(parsed.primary_category)) {
      throw new Error(`AI returned unsupported primary category: ${parsed.primary_category}`);
    }

    const logRow = await insertAiLog({
      moduleName: 'catalog_generator',
      prompt: userPrompt,
      response: aiResult.rawResponse,
      status: 'success'
    });

    aiLogId = logRow.id;

    const saved = await createCatalogAiResult({
      productName: input.productName,
      productDescription: input.description,
      materials: input.materials,
      primaryCategory: parsed.primary_category,
      subCategory: parsed.sub_category,
      seoTags: parsed.seo_tags,
      sustainabilityFilters: parsed.sustainability_filters,
      aiLogId
    });

    return {
      data: parsed,
      recordId: saved.id,
      aiLogId
    };
  } catch (error) {
    await insertAiLog({
      moduleName: 'catalog_generator',
      prompt: userPrompt,
      response: null,
      status: 'failure',
      errorMessage: error.message
    });
    throw error;
  }
}
