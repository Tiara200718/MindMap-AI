# MindMap AI — AWS Cloud Architecture

> **Safety Notice:** This project supports both **Local Mode** (Flask + JSON + Mock AI) and **AWS Serverless Mode** (S3 + CloudFront + API Gateway HTTP API + Lambda + DynamoDB + optional Bedrock). **No AWS resources are created or activated locally.**

## 1. Serverless Architecture Diagram

```mermaid
flowchart LR
    U[Student Browser] -->|HTTPS| CF[Amazon CloudFront + Private S3]
    U -->|HTTPS + X-User-Id| APIGW[Amazon API Gateway HTTP API]
    APIGW --> LMB[AWS Lambda - backend/lambda_handler.py]
    LMB -->|Query / Get / Put / Update / Delete| DDB[(Amazon DynamoDB - userId PK + id SK)]
    LMB -->|Converse API when enabled| BRK[Amazon Bedrock - Fallback to MockAI]
```

## 2. Mode Comparison

| Layer | Local Development Mode | AWS Serverless Mode |
| :--- | :--- | :--- |
| **Frontend** | Vite Dev Server (`localhost:5173`) | Vite Static Build (`frontend/dist`) on Private S3 + CloudFront OAC |
| **API Routing** | Flask Blueprints (`backend/app.py`) | API Gateway HTTP API (`AWS::Serverless::HttpApi`) -> `backend/lambda_handler.py` |
| **Database** | `JsonMindMapRepository` (`backend/data/mindmaps.json`) | `DynamoDBMindMapRepository` (`userId` HASH + `id` RANGE + `UpdatedAtIndex` GSI) |
| **AI Engine** | `MockAIProvider` | `BedrockAIProvider` (Converse API, env `BEDROCK_MODEL_ID`, falls back to `MockAIProvider`) |

## 3. Security Controls in `aws/template.yaml`

- **Least-Privilege IAM:** Lambda only receives `dynamodb:GetItem`, `PutItem`, `UpdateItem`, `DeleteItem`, `Query` on `MindMapsTable` (and its GSI), plus `bedrock:InvokeModel` scoped to the configured `BedrockModelId`.
- **Private S3 Bucket:** Public access is blocked; only CloudFront Origin Access Control (`AWS::CloudFront::OriginAccessControl`) can read objects.
- **No Hardcoded Secrets:** All configuration uses environment variables (`STORAGE_BACKEND`, `AI_PROVIDER`, `BEDROCK_ENABLED`, `BEDROCK_MODEL_ID`, `DYNAMODB_TABLE_NAME`, `CORS_ORIGINS`).
- **Input Validation:** Both Flask routes and Lambda handlers share `backend/utils/validation.py`.

See [docs/AWS_DEPLOYMENT_GUIDE.md](AWS_DEPLOYMENT_GUIDE.md) for deployment instructions.
