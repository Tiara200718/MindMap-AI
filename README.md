# MindMap AI — Intelligent Visual Learning Platform

MindMap AI transforms educational topics into interactive, color-coded mind maps with AI-generated explanations, worked examples, summaries, revision questions, and exportable study notes.

## Key Features

- **Landing Page & Interactive Preview:** Modern midnight-navy interface with an interactive mind map preview.
- **Dashboard:** Topic suggestions, knowledge metrics, recent activity, and subject-based search and filters.
- **AI Mind Map Generator:** Generate mind maps based on topic, subject, and difficulty level (Beginner, Intermediate, Advanced).
- **Interactive React Flow Workspace:** Drag nodes, expand/collapse branches, add, edit, and delete nodes, regenerate branches, auto-layout, zoom, pan, and fit-to-screen.
- **AI Learning Assistant:** Plain-language explanations, worked examples, 60-second summaries, and interactive self-test questions.
- **Smart Revision Notes:** Automatically compiled, topic-grouped notes with important-point highlighting, inline editing, and saving.
- **My Library:** Save, search, filter, open, rename, and delete mind maps, with Flask REST API and localStorage support.
- **Export Options:** Download high-resolution mind maps as PNG and export revision notes as PDF.
- **AWS-Ready Architecture:** Modular AI providers (MockAIProvider and BedrockAIProvider) and storage providers (JsonMindMapRepository and DynamoDBMindMapRepository), with AWS SAM configuration and architecture documentation.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Mind Map Visualization | React Flow |
| Backend | Python, Flask, REST API |
| Local Storage | JSON, Browser localStorage |
| Cloud Database | Amazon DynamoDB (integration prepared) |
| Serverless Backend | AWS Lambda, API Gateway (SAM template prepared) |
| AI Integration | Mock AI Provider, Amazon Bedrock provider (integration prepared) |
| Export | PNG, PDF |

## Project Structure

```text
MindMap-AI/
├── frontend/       # React + Vite application
├── backend/        # Flask REST API and AI providers
├── aws/            # AWS SAM template and configuration
├── docs/           # Architecture and project documentation
├── .env.example    # Environment variable examples
├── .gitignore
└── README.md
```

## Getting Started — Windows

### Prerequisites

- Python 3.12 or compatible version
- Node.js and npm
- Git

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2. Frontend Setup

Open another PowerShell terminal:

```powershell
cd frontend
npm.cmd install
```

### 3. Run the Application

**Terminal 1 — Flask Backend**

```powershell
cd backend
.\.venv\Scripts\python.exe app.py
```

**Terminal 2 — React Frontend**

```powershell
cd frontend
npm.cmd run dev
```

Open the application in your browser:

http://localhost:5173

## Running Tests

### Backend Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Production Build

```powershell
cd frontend
npm.cmd run build
```

## AWS Cloud Architecture

MindMap AI includes an AWS-ready serverless architecture designed around:

- **Amazon API Gateway:** API entry point.
- **AWS Lambda:** Serverless backend execution.
- **Amazon DynamoDB:** Cloud mind map storage.
- **Amazon Bedrock:** AI-powered generation and assistance.
- **Amazon S3:** Cloud storage integration.

The project includes an AWS SAM template and architecture documentation.

**Note:** AWS cloud resources have not yet been deployed. The application can be developed and tested locally without provisioning AWS resources.

See:
- [AWS Architecture](docs/AWS_ARCHITECTURE.md)
- [AWS SAM Template](aws/template.yaml)

## Future Scope

- Secure user authentication and personalized learning spaces.
- Cloud synchronization across devices.
- More AI-powered learning and revision tools.
- Collaborative mind map creation.
- Additional export formats and learning analytics.

## Project Goal

To make learning more visual, interactive, personalized, and accessible by transforming complex educational topics into structured knowledge maps.

---

**Built with React, Python Flask, and AWS-ready serverless architecture.**
