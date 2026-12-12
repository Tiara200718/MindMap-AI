# MindMap AI — Beginner-Friendly AWS Deployment Guide

> **Important:** Nothing is deployed automatically. Keep using `backend/app.py` + `frontend` locally for free development. Follow this guide only when you explicitly decide to deploy to AWS.

---

## 1. What Gets Deployed

- **Amazon S3 + CloudFront:** Hosts the compiled React static build (`frontend/dist/`) privately over HTTPS with SPA fallback routing.
- **Amazon API Gateway (HTTP API):** Exposes `/api/*` routes defined in `aws/template.yaml` with CORS restrictions.
- **AWS Lambda (`backend/lambda_handler.py`):** Runs the Python backend serverless without Flask dev servers.
- **Amazon DynamoDB (`MindMapsTable`):** Stores saved mind maps partitioned by `userId` (`HASH`) and `id` (`RANGE`).
- **Amazon Bedrock (`BedrockAIProvider`):** Optional AI model calls (`EnableBedrockCalls=false` by default, safely falling back to `MockAIProvider`).

---

## 2. Before You Start (Cost & Security Checklist)

1. **Create an AWS Billing Budget:** In AWS Billing & Cost Management, set a monthly zero-spend or \$5 alert before deploying.
2. **Never Hardcode Credentials:** Configure authentication via `aws configure` (AWS CLI) or IAM Identity Center. Never place `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` inside `.env`, `frontend/`, or git.
3. **Install Tools Locally (only when deploying):**
   - [AWS CLI v2](https://aws.amazon.com/cli/)
   - [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
4. **Bedrock Access (Optional):** Keep `EnableBedrockCalls=false` for \$0 AI usage (uses Mock AI). To enable Bedrock later, request model access in the AWS Bedrock console for your target region (e.g., `us-east-1`).

---

## 3. Step-by-Step Deployment Commands (Windows PowerShell)

### Step A — Copy Lambda Requirements for SAM Build
If packaging with SAM, temporarily ensure `boto3` is listed or pass `requirements-lambda.txt` during your build workflow:
```powershell
Copy-Item backend\requirements-lambda.txt backend\requirements.txt.bak
```
*(Or inspect `backend/requirements-lambda.txt` — `boto3` is already included in AWS Lambda Python 3.12 runtimes, though pinning it in SAM builds is recommended.)*

### Step B — Build and Deploy Backend Infrastructure with AWS SAM
```powershell
sam build -t aws\template.yaml
sam deploy --guided -t aws\template.yaml
```
When prompted by `--guided`:
- **Stack Name:** `mindmap-ai-dev`
- **AWS Region:** `us-east-1`
- **Parameter `EnvironmentName`:** `dev`
- **Parameter `EnableBedrockCalls`:** `false` *(recommended first!)*
- **Confirm changes before deploy:** `Y`
- **Allow SAM CLI IAM role creation:** `Y`

Save the stack outputs printed at the end:
- `ApiEndpoint` (e.g., `https://abc123.execute-api.us-east-1.amazonaws.com`)
- `FrontendBucketName` (e.g., `mindmap-ai-frontend-dev-123456789012`)
- `FrontendUrl` (e.g., `https://d1234567890.cloudfront.net`)

### Step C — Build React Frontend for S3 Static Hosting
1. Create `frontend/.env.production` from `frontend/.env.example`:
   ```env
   VITE_API_BASE_URL=https://YOUR_API_ENDPOINT/api
   ```
2. Build the optimized static bundle:
   ```powershell
   cd frontend
   npm.cmd run build
   cd ..
   ```

### Step D — Upload Static Files to Amazon S3
```powershell
aws s3 sync frontend\dist s3://YOUR_FRONTEND_BUCKET_NAME --delete
```
Open the `FrontendUrl` CloudFront HTTPS link in your browser!

### Step E — Tighten CORS for Production
Once you know your `FrontendUrl`, update the stack parameter so API Gateway and Lambda allow only your CloudFront origin:
```powershell
sam deploy -t aws\template.yaml --parameter-overrides EnvironmentName=dev FrontendOrigin=https://YOUR_CLOUDFRONT_DOMAIN EnableBedrockCalls=false
```

---

## 4. Clean Up / Delete AWS Resources
To remove all AWS resources created by SAM (remember to empty the S3 bucket first):
```powershell
aws s3 rm s3://YOUR_FRONTEND_BUCKET_NAME --recursive
sam delete --stack-name mindmap-ai-dev
```
