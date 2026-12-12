# MindMap AI — Intelligent Visual Learning Platform

MindMap AI converts any educational topic into interactive, color-coded mind maps with AI-generated explanations, worked examples, summaries, revision questions, and exportable study notes.

## Key Features
- **Landing Page & Interactive Preview:** Modern midnight-navy UI with an interactive preview canvas.
- **Dashboard:** Quick topic suggestions, knowledge metrics, recent activity log, and search/subject filters.
- **AI Mind Map Generator:** Topic, subject, and difficulty (`Beginner`, `Intermediate`, `Advanced`) generation using a modular AI provider architecture.
- **Interactive React Flow Workspace:** Drag nodes, expand/collapse branches, add/edit/delete nodes, regenerate selected branches, auto-layout, zoom/pan, and fit-to-screen.
- **AI Learning Assistant:** Plain-language explanations, worked examples, 60-second summaries, and interactive self-test questions per node.
- **Smart Revision Notes:** Auto-compiled, topic-grouped study notes with important-point highlighting, inline editing, and saving.
- **My Library:** Save, search, filter, open, rename, and delete mind maps (synced between Flask REST API and `localStorage`).
- **Export:** Download mind maps as high-resolution PNG or export revision notes as PDF (plus print-friendly CSS).
- **AWS-Ready Architecture:** Modular provider (`MockAIProvider` / `BedrockAIProvider`) and storage (`JsonMindMapRepository` / `DynamoDBMindMapRepository`) layers with SAM template and architecture docs in `aws/` and `docs/`.

---

## Windows Setup Commands (PowerShell)

### 1. Backend Setup (Python Flask)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2. Frontend Setup (React + Vite)
> Note: On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.
```powershell
cd frontend
npm.cmd install
```

### 3. Run the Application Locally (2 Terminals)

**Terminal 1 — Start Flask Backend (`http://localhost:5000`):**
```powershell
cd backend
.\.venv\Scripts\python.exe app.py
```

**Terminal 2 — Start Vite Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm.cmd run dev
```

Open **http://localhost:5173** in your browser.

---

## Running Tests & Production Build Check

**Backend API Tests (`pytest`):**
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

**Frontend Production Build:**
```powershell
cd frontend
npm.cmd run build
```

---

## AWS Cloud Readiness (Not Deployed Locally)
See [docs/AWS_ARCHITECTURE.md](docs/AWS_ARCHITECTURE.md) and [aws/template.yaml](aws/template.yaml) for the serverless architecture (Amazon S3, API Gateway, AWS Lambda, DynamoDB, and Amazon Bedrock). No AWS resources are provisioned or billed locally.
