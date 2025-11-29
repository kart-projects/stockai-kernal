# StockAI Pro - Backend Separation Plan

## Overview

This document outlines the plan to separate the current monolithic Next.js application into two repositories:

1. **stockai-kernel** - Backend API + Infrastructure + SDK (NEW)
2. **stockai-web** - Frontend application (CURRENT repo, trimmed)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        stockai-kernel                           │
│  (Single repo: API + Infrastructure + SDK)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │    infra/    │  │     api/     │  │    packages/sdk/     │  │
│  │  (Terraform) │  │  (Express)   │  │  (@stockai/sdk)      │  │
│  │              │  │              │  │                      │  │
│  │  - Lambda   │  │  - Routes    │  │  - API Client        │  │
│  │  - API GW   │  │  - Services  │  │  - TypeScript Types  │  │
│  │  - RDS      │  │  - Prisma    │  │  - Published to npm  │  │
│  │  - SES      │  │  - Config    │  │                      │  │
│  │  - Secrets  │  │              │  │                      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ npm install @stockai/sdk
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         stockai-web                             │
│  (Frontend - Next.js)                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   src/app/   │  │ components/  │  │    lib/api.ts        │  │
│  │   (Pages)    │  │   (React)    │  │  (uses @stockai/sdk) │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Future frontends
                              ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│ stockai-mobile│  │stockai-enterprise│ │ stockai-widget│
│ (React Native)│  │ (White-label) │  │  (Embeddable) │
└───────────────┘  └───────────────┘  └───────────────┘
```

---

## Repository Structure

### stockai-kernel (NEW)

```
stockai-kernel/
├── .github/
│   └── workflows/
│       ├── deploy-api.yml          # Deploy API to Lambda
│       ├── deploy-infra.yml        # Apply Terraform
│       └── publish-sdk.yml         # Publish SDK to npm
│
├── infra/                          # Terraform Infrastructure
│   ├── environments/
│   │   ├── dev/
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── terraform.tfvars
│   │   └── prod/
│   │       ├── main.tf
│   │       ├── variables.tf
│   │       └── terraform.tfvars
│   │
│   ├── modules/
│   │   ├── networking/             # VPC, subnets, security groups
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── api-gateway/            # API Gateway HTTP API
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── lambda-api/             # Lambda functions for API
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── rds/                    # PostgreSQL database
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── ses/                    # Email service
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── lambda-scheduled/       # Scheduled jobs (analysis, alerts)
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   ├── sqs/                    # Job queue
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   │
│   │   └── secrets/                # Secrets Manager
│   │       ├── main.tf
│   │       ├── variables.tf
│   │       └── outputs.tf
│   │
│   └── shared/
│       └── backend.tf              # Terraform state backend (S3)
│
├── api/                            # Express API + Lambda
│   ├── src/
│   │   ├── index.ts                # Local dev entry point
│   │   ├── lambda.ts               # Lambda handler (wraps Express)
│   │   ├── app.ts                  # Express app setup
│   │   │
│   │   ├── routes/
│   │   │   ├── index.ts            # Route aggregator
│   │   │   ├── stocks.ts           # GET /stocks/:symbol, /stocks/search
│   │   │   ├── analysis.ts         # POST /analysis/:symbol
│   │   │   ├── crypto.ts           # GET /crypto/:symbol
│   │   │   ├── alerts.ts           # GET/POST /alerts
│   │   │   ├── watchlist.ts        # GET/POST /watchlist
│   │   │   └── auth.ts             # POST /auth/login, /auth/register
│   │   │
│   │   ├── services/               # Business logic (migrated from frontend)
│   │   │   ├── stockData.ts        # Yahoo Finance integration
│   │   │   ├── analysis.ts         # Multi-model AI analysis
│   │   │   ├── modelProviders.ts   # AI provider clients
│   │   │   ├── emailAlerts.ts      # AWS SES email service
│   │   │   └── consensus.ts        # Consensus detection logic
│   │   │
│   │   ├── config/
│   │   │   ├── models.ts           # AI model configurations
│   │   │   ├── database.ts         # Database config
│   │   │   └── env.ts              # Environment variables
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.ts             # JWT authentication
│   │   │   ├── rateLimit.ts        # Rate limiting
│   │   │   ├── cors.ts             # CORS configuration
│   │   │   └── errorHandler.ts     # Global error handling
│   │   │
│   │   ├── lib/
│   │   │   ├── prisma.ts           # Prisma client
│   │   │   └── logger.ts           # Logging utility
│   │   │
│   │   └── jobs/                   # Background jobs (for Lambda)
│   │       ├── scheduledAnalysis.ts
│   │       └── sendAlerts.ts
│   │
│   ├── prisma/
│   │   ├── schema.prisma           # Database schema
│   │   └── migrations/
│   │
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── packages/
│   └── sdk/                        # Published NPM package
│       ├── src/
│       │   ├── index.ts            # Main export
│       │   ├── client.ts           # StockAIClient class
│       │   ├── types.ts            # All TypeScript interfaces
│       │   │
│       │   └── resources/          # API resource classes
│       │       ├── stocks.ts
│       │       ├── analysis.ts
│       │       ├── crypto.ts
│       │       ├── alerts.ts
│       │       └── watchlist.ts
│       │
│       ├── package.json            # @stockai/sdk
│       ├── tsconfig.json
│       └── README.md
│
├── package.json                    # Monorepo root (pnpm workspaces)
├── pnpm-workspace.yaml
├── turbo.json                      # Turborepo config (optional)
└── README.md
```

### stockai-web (CURRENT - After Migration)

```
stockai-web/
├── src/
│   ├── app/                        # Next.js pages (KEEP)
│   │   ├── page.tsx
│   │   ├── stock/[symbol]/page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │   # REMOVED: /api routes
│   │
│   ├── components/                 # React components (KEEP)
│   │   ├── stock/
│   │   ├── analysis/
│   │   └── ui/
│   │
│   └── lib/
│       └── api.ts                  # Uses @stockai/sdk
│       # REMOVED: services/, config/
│
├── package.json                    # Added: @stockai/sdk dependency
├── next.config.ts
└── tailwind.config.ts
```

---

## SDK Package Design

### Package Info

```json
{
  "name": "@stockai/sdk",
  "version": "1.0.0",
  "description": "Official SDK for StockAI Pro API",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  }
}
```

### Client Usage

```typescript
import { StockAIClient } from '@stockai/sdk';

// Initialize client
const client = new StockAIClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  apiKey: process.env.STOCKAI_API_KEY, // Optional, for authenticated requests
});

// Stocks
const quote = await client.stocks.get('AAPL');
const results = await client.stocks.search('apple');
const history = await client.stocks.getHistory('AAPL', { period: '1y' });

// Analysis
const analysis = await client.analysis.run('AAPL');
const cached = await client.analysis.get('AAPL'); // Get cached analysis

// Crypto
const btc = await client.crypto.get('BTC-USD');

// Alerts (authenticated)
const alerts = await client.alerts.list();
await client.alerts.create({ symbol: 'AAPL', type: 'CONSENSUS_BUY' });
await client.alerts.updatePreferences({ minConfidence: 80 });

// Watchlist (authenticated)
const watchlist = await client.watchlist.list();
await client.watchlist.add('AAPL');
await client.watchlist.remove('AAPL');
```

### TypeScript Types (Exported)

```typescript
// All types exported from @stockai/sdk

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  pe: number | null;
  week52High: number;
  week52Low: number;
}

export interface PriceHistory {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number;
  ma50: number;
  ma200: number;
  macdLine: number;
  macdSignal: number;
  macdHistogram: number;
  macdTrend: 'bullish' | 'bearish';
}

export interface ModelResponse {
  modelId: string;
  modelName: string;
  rating: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  reasoning: string;
  processingTimeMs: number;
}

export interface AnalysisResult {
  symbol: string;
  name: string;
  price: number;
  responses: ModelResponse[];
  consensus: 'BUY' | 'SELL' | 'HOLD' | null;
  avgConfidence: number;
  hasConsensus: boolean;
  modelsUsed: number;
  timestamp: string;
}

export interface Alert {
  id: string;
  symbol: string;
  type: 'CONSENSUS_BUY' | 'CONSENSUS_SELL';
  message: string;
  createdAt: string;
  emailSent: boolean;
}

export interface UserPreferences {
  emailAlerts: boolean;
  minConsensusModels: number;
  minConfidenceScore: number;
  alertFrequency: 'IMMEDIATE' | 'DAILY_DIGEST';
}

export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  timestamp: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
}
```

---

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/stocks/:symbol` | Get stock quote and details |
| GET | `/api/v1/stocks/:symbol/history` | Get price history |
| GET | `/api/v1/stocks/search?q=` | Search stocks |
| POST | `/api/v1/analysis/:symbol` | Run AI analysis |
| GET | `/api/v1/analysis/:symbol` | Get cached analysis |
| GET | `/api/v1/crypto/:symbol` | Get crypto price |
| GET | `/api/v1/health` | Health check |

### Authenticated Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, get JWT |
| POST | `/api/v1/auth/refresh` | Refresh token |
| GET | `/api/v1/watchlist` | Get user's watchlist |
| POST | `/api/v1/watchlist` | Add to watchlist |
| DELETE | `/api/v1/watchlist/:symbol` | Remove from watchlist |
| GET | `/api/v1/alerts` | Get user's alerts |
| POST | `/api/v1/alerts/preferences` | Update alert preferences |

### Request/Response Examples

```typescript
// GET /api/v1/stocks/AAPL
{
  "success": true,
  "data": {
    "quote": { ... },
    "technicals": { ... },
    "news": [ ... ]
  }
}

// POST /api/v1/analysis/AAPL
{
  "success": true,
  "data": {
    "symbol": "AAPL",
    "responses": [ ... ],
    "consensus": "BUY",
    "avgConfidence": 82.5,
    "hasConsensus": true
  }
}
```

---

## Infrastructure (Terraform Modules)

### Module: networking

```hcl
# VPC with public/private subnets
resource "aws_vpc" "main" { ... }
resource "aws_subnet" "public" { ... }
resource "aws_subnet" "private" { ... }
resource "aws_internet_gateway" "main" { ... }
resource "aws_nat_gateway" "main" { ... }
resource "aws_security_group" "api" { ... }
resource "aws_security_group" "db" { ... }
```

### Module: api-gateway

```hcl
# HTTP API Gateway (v2 - lower cost than REST API)
resource "aws_apigatewayv2_api" "main" {
  name          = "stockai-api"
  protocol_type = "HTTP"
  cors_configuration {
    allow_origins = var.cors_origins
    allow_methods = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    allow_headers = ["*"]
  }
}

resource "aws_apigatewayv2_stage" "main" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = "$default"
  auto_deploy = true
}

# Custom domain (optional)
resource "aws_apigatewayv2_domain_name" "api" {
  domain_name = "api.stockai.pro"
  domain_name_configuration {
    certificate_arn = var.certificate_arn
    endpoint_type   = "REGIONAL"
    security_policy = "TLS_1_2"
  }
}
```

### Module: lambda-api

```hcl
# Lambda function for API
resource "aws_lambda_function" "api" {
  function_name = "stockai-api"
  runtime       = "nodejs20.x"
  handler       = "dist/lambda.handler"
  memory_size   = 512
  timeout       = 30

  environment {
    variables = {
      NODE_ENV     = var.environment
      DATABASE_URL = var.database_url
    }
  }

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [var.lambda_sg_id]
  }
}

# API Gateway integration
resource "aws_apigatewayv2_integration" "api" {
  api_id                 = var.api_gateway_id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "api" {
  api_id    = var.api_gateway_id
  route_key = "$default"
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

# Permission for API Gateway to invoke Lambda
resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${var.api_gateway_execution_arn}/*/*"
}
```

### Module: rds

```hcl
# PostgreSQL database
resource "aws_db_subnet_group" "main" { ... }
resource "aws_db_instance" "postgres" {
  engine         = "postgres"
  engine_version = "15"
  instance_class = "db.t3.micro"  # Dev
  # instance_class = "db.r6g.large"  # Prod
}
```

### Module: ses

```hcl
# Email service
resource "aws_ses_domain_identity" "main" { ... }
resource "aws_ses_email_identity" "alerts" { ... }
resource "aws_ses_template" "consensus_alert" { ... }
```

### Module: lambda-scheduled

```hcl
# Scheduled analysis Lambda
resource "aws_lambda_function" "scheduled_analysis" {
  function_name = "stockai-scheduled-analysis"
  runtime       = "nodejs20.x"
  handler       = "dist/jobs/scheduledAnalysis.handler"
  memory_size   = 1024
  timeout       = 300  # 5 minutes for batch processing
}

# Run during market hours (9 AM - 4 PM ET, Mon-Fri)
resource "aws_cloudwatch_event_rule" "market_hours" {
  name                = "stockai-market-hours"
  schedule_expression = "cron(0 14-21 ? * MON-FRI *)"  # UTC (9-4 ET)
}

resource "aws_cloudwatch_event_target" "analysis" {
  rule      = aws_cloudwatch_event_rule.market_hours.name
  target_id = "scheduled-analysis"
  arn       = aws_lambda_function.scheduled_analysis.arn
}

# Alert sender Lambda
resource "aws_lambda_function" "send_alerts" {
  function_name = "stockai-send-alerts"
  runtime       = "nodejs20.x"
  handler       = "dist/jobs/sendAlerts.handler"
  memory_size   = 256
  timeout       = 60
}

# SQS trigger for alert emails
resource "aws_lambda_event_source_mapping" "alerts_queue" {
  event_source_arn = var.alerts_queue_arn
  function_name    = aws_lambda_function.send_alerts.arn
  batch_size       = 10
}
```

### Module: sqs

```hcl
# Job queue for analysis requests
resource "aws_sqs_queue" "analysis_jobs" { ... }
resource "aws_sqs_queue" "alert_emails" { ... }
```

### Module: secrets

```hcl
# API keys in Secrets Manager
resource "aws_secretsmanager_secret" "api_keys" { ... }
# Stores: ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_AI_API_KEY, GROQ_API_KEY
```

---

## Migration Steps

### Phase 1: Create Backend Repo (Week 1)

- [ ] Create `stockai-backend` repository
- [ ] Set up pnpm monorepo structure
- [ ] Initialize `api/` package with Express
- [ ] Initialize `packages/sdk/` package
- [ ] Set up Terraform project structure

### Phase 2: Migrate Backend Code (Week 2)

- [ ] Move `src/services/` → `api/src/services/`
- [ ] Move `src/config/` → `api/src/config/`
- [ ] Move `prisma/` → `api/prisma/`
- [ ] Convert Next.js API routes → Express routes
- [ ] Add authentication middleware
- [ ] Add CORS configuration
- [ ] Add rate limiting

### Phase 3: Build SDK (Week 2)

- [ ] Create `StockAIClient` class
- [ ] Implement resource classes (stocks, analysis, crypto, etc.)
- [ ] Export all TypeScript types
- [ ] Write SDK documentation
- [ ] Set up npm publishing workflow

### Phase 4: Infrastructure (Week 3)

- [ ] Create Terraform modules (networking, api-gateway, lambda-api, lambda-scheduled, rds, ses, sqs, secrets)
- [ ] Set up S3 backend for Terraform state
- [ ] Deploy dev environment
- [ ] Configure secrets in AWS Secrets Manager
- [ ] Create Lambda handler wrapper for Express app
- [ ] Deploy API Lambda + API Gateway
- [ ] Set up RDS PostgreSQL (with VPC access for Lambda)
- [ ] Configure SES for email alerts
- [ ] Deploy scheduled Lambda functions

### Phase 5: Update Frontend (Week 3)

- [ ] Remove `src/app/api/` routes
- [ ] Remove `src/services/` directory
- [ ] Remove `src/config/` directory
- [ ] Install `@stockai/sdk`
- [ ] Create `src/lib/api.ts` using SDK
- [ ] Update components to use SDK
- [ ] Update environment variables

### Phase 6: Testing & Deploy (Week 4)

- [ ] Integration tests for API
- [ ] E2E tests for frontend → API
- [ ] Deploy production infrastructure
- [ ] Deploy production API
- [ ] Update frontend to use production API
- [ ] Monitor and fix issues

---

## Environment Variables

### Backend (api/)

```env
# Database
DATABASE_URL="postgresql://..."

# AI Models
ANTHROPIC_API_KEY="..."
OPENAI_API_KEY="..."
GOOGLE_AI_API_KEY="..."
GROQ_API_KEY="..."

# AWS
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
SES_FROM_EMAIL="alerts@stockai.pro"

# Auth
JWT_SECRET="..."
JWT_EXPIRES_IN="7d"

# App
NODE_ENV="production"
PORT="3001"
CORS_ORIGINS="https://stockai.pro,https://app.stockai.pro"
```

### Frontend (stockai-web)

```env
# API
NEXT_PUBLIC_API_URL="https://api.stockai.pro"

# Optional: API key for authenticated requests
STOCKAI_API_KEY="..."
```

---

## CI/CD Workflows

### deploy-api.yml

```yaml
name: Deploy API

on:
  push:
    branches: [main]
    paths:
      - 'api/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: cd api && npm ci

      - name: Build API
        run: cd api && npm run build

      - name: Package Lambda
        run: |
          cd api
          zip -r ../lambda.zip dist node_modules package.json

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Deploy to Lambda
        run: |
          aws lambda update-function-code \
            --function-name stockai-api \
            --zip-file fileb://lambda.zip
```

### deploy-infra.yml

```yaml
name: Deploy Infrastructure

on:
  push:
    branches: [main]
    paths:
      - 'infra/**'

jobs:
  terraform:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Terraform Init
      - name: Terraform Plan
      - name: Terraform Apply
```

### publish-sdk.yml

```yaml
name: Publish SDK

on:
  push:
    tags:
      - 'sdk-v*'

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build SDK
      - name: Publish to npm
```

---

## Cost Estimate (AWS)

| Service | Dev (Monthly) | Prod (Monthly) | Notes |
|---------|---------------|----------------|-------|
| Lambda (API) | $0 | $5 | Free tier: 1M requests/month |
| Lambda (scheduled jobs) | $0 | $2 | ~8 hours × 30 days |
| API Gateway | $0 | $3 | $1/million requests |
| RDS PostgreSQL | $15 | $50 | db.t3.micro → db.t3.small |
| SES (emails) | $0 | $1 | $0.10 per 1K emails |
| Secrets Manager | $1 | $1 | $0.40/secret/month |
| S3 (Terraform state) | $0 | $0 | Negligible |
| CloudWatch Logs | $0 | $2 | Log retention |
| **Total** | **~$16** | **~$64** | **~60% cheaper than ECS** |

**Why Lambda is cheaper:**

- No always-on containers (pay per request)
- No load balancer required ($20/month savings)
- Generous free tier (1M requests, 400K GB-seconds)
- Scales to zero when not in use

---

## Decision Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Repo structure | Single backend repo | Simpler to manage API + Infra + SDK together |
| Backend framework | Express | Mature, well-documented, easy migration |
| Infrastructure | Terraform | Industry standard, version controlled |
| Compute | Lambda + API Gateway | Lower cost, simpler, scales to zero, ~60% cheaper than ECS |
| Database | RDS PostgreSQL | Managed, reliable, Prisma compatible |
| SDK distribution | npm package | Standard Node.js package distribution |
| Monorepo tool | pnpm workspaces | Fast, efficient, native workspaces |
| API Gateway type | HTTP API (v2) | Lower cost than REST API, simpler, sufficient for our needs |

---

## Next Steps

1. **Review this plan** - Confirm architecture decisions
2. **Create stockai-kernel repo** - Set up initial structure
3. **Begin Phase 1** - Terraform + Express setup
4. **Iterate** - Migrate code, build SDK, deploy

---

*Last updated: November 2024*
