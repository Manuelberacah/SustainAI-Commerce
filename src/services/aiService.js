import { openAiClient } from '../config/openai.js';
import { env } from '../config/env.js';

function normalizeJson(raw) {
  if (typeof raw === 'object' && raw !== null) return raw;
  if (typeof raw !== 'string') throw new Error('AI response was not valid JSON text');
  return JSON.parse(raw);
}

function validatePrimitiveType(value, type) {
  if (type === 'string') return typeof value === 'string';
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'object') return typeof value === 'object' && value !== null && !Array.isArray(value);
  if (type === 'array') return Array.isArray(value);
  return true;
}

function validateAgainstSchema(value, schema, path = '$') {
  if (!schema?.type) return;

  if (!validatePrimitiveType(value, schema.type)) {
    throw new Error(`AI response schema mismatch at ${path}: expected ${schema.type}`);
  }

  if (schema.type === 'array') {
    if (typeof schema.minItems === 'number' && value.length < schema.minItems) {
      throw new Error(`AI response schema mismatch at ${path}: minimum ${schema.minItems} items required`);
    }
    if (typeof schema.maxItems === 'number' && value.length > schema.maxItems) {
      throw new Error(`AI response schema mismatch at ${path}: maximum ${schema.maxItems} items allowed`);
    }
    if (schema.items) {
      value.forEach((item, index) => validateAgainstSchema(item, schema.items, `${path}[${index}]`));
    }
    return;
  }

  if (schema.type === 'object') {
    if (Array.isArray(schema.required)) {
      for (const key of schema.required) {
        if (!(key in value)) {
          throw new Error(`AI response schema mismatch at ${path}: missing required key '${key}'`);
        }
      }
    }

    if (schema.additionalProperties === false && schema.properties) {
      for (const key of Object.keys(value)) {
        if (!(key in schema.properties)) {
          throw new Error(`AI response schema mismatch at ${path}: unexpected key '${key}'`);
        }
      }
    }

    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (key in value) {
          validateAgainstSchema(value[key], propSchema, `${path}.${key}`);
        }
      }
    }
  }
}

export async function generateStructuredJson({ moduleName, systemPrompt, userPrompt, jsonSchema }) {
  const useNativeSchema = env.aiProvider === 'openai';
  const schemaInstruction = `Output must match this JSON schema exactly: ${JSON.stringify(jsonSchema)}`;
  const messages = [
    { role: 'system', content: `${systemPrompt} ${schemaInstruction}` },
    { role: 'user', content: userPrompt }
  ];
  const request = {
    model: env.aiModel,
    temperature: 0.2,
    messages
  };

  if (useNativeSchema) {
    request.response_format = {
      type: 'json_schema',
      json_schema: {
        name: `${moduleName}_response`,
        schema: jsonSchema,
        strict: true
      }
    };
  } else {
    request.response_format = { type: 'json_object' };
  }

  const completion = await openAiClient.chat.completions.create(request);

  const content = completion.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('AI returned an empty response');
  }

  const parsed = normalizeJson(content);
  validateAgainstSchema(parsed, jsonSchema);

  return {
    rawResponse: content,
    parsed
  };
}
