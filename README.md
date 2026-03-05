# SustainAI Commerce Backend

Production-oriented Node.js + Express + PostgreSQL backend for AI-powered sustainable commerce.

## Implemented Modules
- Module 1: AI Auto-Category & Tag Generator (fully implemented)
- Module 3: AI Impact Reporting Generator (fully implemented)

## Architecture

```text
src/
  app.js
  server.js
  config/
    env.js
    db.js
    openai.js
  constants/
    catalog.js
  controllers/
    catalogController.js
    impactController.js
  middleware/
    errorHandler.js
    notFound.js
    validate.js
  repositories/
    aiLogRepository.js
    catalogRepository.js
    impactRepository.js
  routes/
    aiRoutes.js
  services/
    aiService.js
    catalogService.js
    impactService.js
  utils/
    asyncHandler.js
    httpLogger.js
  validators/
    aiValidators.js
sql/
  schema.sql
  seed.sql
```

## Design Principles
- Clear separation of concerns:
  - Controllers handle HTTP request/response only
  - Services contain AI orchestration and business logic
  - Repositories contain SQL/data access only
- Structured JSON output via provider-aware enforcement:
  - OpenAI: native `json_schema` strict mode
  - Groq/other OpenAI-compatible providers: JSON mode + server-side schema validation
- Prompt/response logging persisted in `ai_logs`
- Environment-based secrets via `.env`
- Input validation using Zod
- Global error handling and HTTP hardening middleware

## Prerequisites
- Node.js 20+
- PostgreSQL 14+

## Setup
1. Install dependencies:
```bash
npm install
```
2. Configure env:
```bash
cp .env.example .env
```
3. Configure AI provider in `.env`:
```bash
AI_PROVIDER=groq
AI_API_KEY=...
AI_MODEL=llama-3.3-70b-versatile
AI_BASE_URL=https://api.groq.com/openai/v1
```
4. Create DB and apply schema:
```bash
psql -U postgres -d sustainai -f sql/schema.sql
psql -U postgres -d sustainai -f sql/seed.sql
```
5. Run server:
```bash
npm run dev
```

## API Routes

### Health
- `GET /health`

### Module 1: AI Auto-Category & Tag Generator
- `POST /api/v1/ai/catalog/generate`

Request:
```json
{
  "product_name": "Compostable takeaway tray",
  "description": "Plant fiber tray for restaurants replacing single-use plastic",
  "materials": ["bagasse", "corn starch"]
}
```

Response:
```json
{
  "success": true,
  "module": "ai_auto_category_tag_generator",
  "record_id": "uuid",
  "ai_log_id": "uuid",
  "output": {
    "primary_category": "Food Service",
    "sub_category": "Compostable Containers",
    "seo_tags": ["compostable tray", "bagasse tray", "plastic-free packaging", "food service eco", "biodegradable container"],
    "sustainability_filters": ["plastic-free", "compostable", "biodegradable"]
  }
}
```

### Module 3: AI Impact Reporting Generator
- `POST /api/v1/ai/impact/report`

Request:
```json
{
  "order_reference": "ORD-2026-001",
  "items": [
    { "product_id": 1, "quantity": 120 },
    { "product_id": 3, "quantity": 60 }
  ]
}
```

Response:
```json
{
  "success": true,
  "module": "ai_impact_reporting_generator",
  "record_id": "uuid",
  "ai_log_id": "uuid",
  "output": {
    "plastic_saved_total": 2940,
    "carbon_avoided_total": 63,
    "local_sourcing_summary": "...",
    "human_readable_impact": "..."
  }
}
```

## DB Schema Summary
- `products`: sustainability metrics (`plastic_grams`, `carbon_factor`, `is_local_sourced`)
- `ai_logs`: prompt + model response + status/error
- `catalog_ai_results`: structured outputs from Module 1
- `impact_reports`: computed totals + AI narrative outputs from Module 3

## Remaining Module Architecture (Outline)
- Module 2 (B2B Proposal Generator):
  - Service combines budget constraints with product catalog and AI suggestion layer
  - Persist proposal JSON and rationale with approval workflow status
- Module 4 (WhatsApp Support Bot):
  - Webhook controller + intent service + policy service + escalation queue
  - Use AI only for intent/routing while pulling order truth from DB
  - Persist full message transcript and escalation events

## Prompt Design Notes
- System prompts enforce role and output constraints
- User prompts pass strict business context as JSON
- JSON output is always schema-validated server-side before persistence

## Production Hardening Next Steps
- Add auth (JWT/service tokens)
- Add migrations tool (Prisma/Knex/Drizzle/Flyway)
- Add test suite (unit + integration + contract)
- Add observability (OpenTelemetry + central logs)
- Add idempotency keys for report generation
