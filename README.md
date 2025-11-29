# StockAI Kernel

Backend infrastructure for StockAI Pro - API, Infrastructure, and SDK.

## Structure

```
stockai-kernel/
├── api/                 # Express API (deployed to AWS Lambda)
├── packages/
│   └── sdk/             # @stockai/sdk npm package
├── infra/               # Terraform infrastructure
└── docs/                # Documentation
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Terraform 1.5+ (for infrastructure)
- AWS CLI (for deployment)

### Installation

```bash
pnpm install
```

### Development

```bash
# Run API locally
pnpm dev

# Build all packages
pnpm build
```

## Packages

### API (`api/`)

Express.js API that runs on AWS Lambda + API Gateway.

### SDK (`packages/sdk/`)

TypeScript SDK for consuming the StockAI API.

```typescript
import { StockAIClient } from '@stockai/sdk';

const client = new StockAIClient({
  baseUrl: 'https://api.stockai.pro',
});

const quote = await client.stocks.get('AAPL');
const analysis = await client.analysis.run('AAPL');
```

## Infrastructure

Terraform modules in `infra/` for:

- AWS Lambda + API Gateway
- RDS PostgreSQL
- SES (email alerts)
- Secrets Manager
- SQS (job queues)

See [docs/SEPARATION_PLAN.md](docs/SEPARATION_PLAN.md) for full architecture details.

## License

Private - All rights reserved.
