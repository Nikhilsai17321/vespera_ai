# Vespera_AI Automation Platform

An operator-focused AI Operations Automation Platform that converts natural language prompts into executable visual node workflows and orchestrates execution across a 5-agent chain with real third-party tool integrations.

---

## 🎯 Problem Statement

Traditional workflow automation platforms (like Zapier or n8n) require manual node building and rigid configuration. Generic AI code generators often produce disconnected or unmaintainable backend scripts.

**Vespera_AI** bridges this gap using **Spec-Driven Development (SDD)** and a multi-agent orchestration chain. Operators can describe complex automations in plain English, preview the generated graph on an interactive drag-and-drop canvas, and run execution through cooperating AI agents (Planner, Execution, Validation, Recovery, Monitoring) with live event streaming and automatic failure recovery.

---

## ✨ Features

### Core / Must-Have Features
- 🔐 **JWT Authentication & Role Control**: User registration, login, JWT session persistence with Zustand, and admin/operator role separation.
- ⚡ **AI Prompt-to-Workflow Engine**: Converts prompts into runnable node graphs with OpenRouter primary, Google Gemini fallback, and a deterministic rule engine fallback.
- 🎨 **Interactive Drag-and-Drop Canvas**: Built with React Flow (`@xyflow/react`), supporting Trigger, Action, AI, and Transform nodes with custom styling and animated edges.
- 🤖 **5-Agent Orchestration Chain**:
  1. **Planner Agent**: Performs dependency resolution and topological node ordering.
  2. **Execution Agent**: Runs nodes against integrations or AI providers.
  3. **Validation Agent**: Verifies required payload fields and output schemas.
  4. **Recovery Agent**: Classifies failures (`AUTH_EXPIRED`, `MISSING_FIELDS`, `RATE_LIMIT`, `TRANSIENT`) and applies backoff retries or escalation.
  5. **Monitoring Agent**: Emits Socket.IO live timeline events and logs execution history.
- 🔌 **Third-Party Tool Integrations**: OAuth flows and action handlers for **Gmail**, **Slack**, **Discord**, and **Google Sheets**.
- 🔒 **Credential Encryption at Rest**: Encrypts sensitive OAuth tokens using **AES-256-GCM** with `CREDENTIAL_ENCRYPTION_KEY`.
- 📊 **Operator Console Dashboard**: Includes MetricGrid overview, active workflow statistics, recent run summaries, and Socket.IO live agent event feed.
- 🔔 **Notifications Center**: Slide-out drawer with real-time notifications for execution successes, failures, and escalations.

---

## 🛠 Technology Stack

- **Frontend**: Next.js (Pages Router), React 19, Tailwind CSS, Zustand, React Flow (`@xyflow/react`), Socket.IO Client, Lucide React.
- **Backend**: Node.js, Express, MongoDB (with in-memory fallback), Mongoose, JWT, BullMQ / Redis (with async queue fallback), Socket.IO, Helmet, Express Validator, Bcryptjs.
- **AI Models**: OpenRouter API, Google Generative AI (`@google/generative-ai`), LangGraph substrate reporter.

---

## 🏗 Architecture & Multi-Agent Flow

```text
[ Operator Prompt ] ──► [ AI Generator ] ──► [ React Flow Canvas ]
                                                     │
                                                     ▼
                                           [ Trigger Execution ]
                                                     │
                                                     ▼
                             ┌───────────────────────────────────────────────┐
                             │       Multi-Agent Orchestration Chain         │
                             ├───────────────────────────────────────────────┤
                             │ 1. Planner Agent    (Dependency Ordering)     │
                             │ 2. Execution Agent  (Runs Node / Integration) │
                             │ 3. Validation Agent (Output Schema Check)     │
                             │ 4. Recovery Agent   (Classifies & Retries)    │
                             │ 5. Monitoring Agent (Socket.IO Event Stream)  │
                             └───────────────────────────────────────────────┘
                                                     │
                                                     ▼
                                        [ Execution Audit Timeline ]
```

---

## 🚀 Local Setup Instructions

### Prerequisites
- Node.js (v18+ or v20+)
- npm or yarn

### 1. Clone & Install Dependencies

```bash
# Clone repository
git clone https://github.com/your-username/agentflow-ai.git
cd agentflow-ai

# Install root, server, and client packages
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Environment Variables Configuration

Create `.env` in `server/`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/agentflow_ai
REDIS_URL=redis://localhost:6379
JWT_SECRET=agentflow_super_secret_jwt_key_2026
CREDENTIAL_ENCRYPTION_KEY=12345678901234567890123456789012
OPENROUTER_API_KEY=
GEMINI_API_KEY=
```

Create `.env.local` in `client/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

> **Note**: If local MongoDB or Redis are not running, the application gracefully activates in-memory fallbacks so you can test all features offline without setup errors.

### 3. Run Development Servers

Start Server:
```bash
cd server
npm run dev
```

Start Client:
```bash
cd client
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 System Verification

Run the automated backend test suite:

```bash
cd server
node test_api.js
```

Expected Output:
```text
=== Agentflow_AI System & API Verification ===
✔ Health Check: { status: 'ok', service: 'Agentflow_AI Server', database: 'in-memory-fallback', langGraph: 'available' }
✔ User Registration: true
✔ AI Workflow Generation: true Engine: deterministic Nodes count: 4
✔ Workflow Created: true
✔ Execution Triggered: true
✔ Execution Timeline Logs Count: 10
🎉 ALL SYSTEM VERIFICATION TESTS PASSED SUCCESSFULLY!
```

## GitHub and Vercel Deployment

Push the repository to GitHub from the project root:

```bash
git init
git add .
git commit -m "Prepare Vespera_AI for deployment"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

Deploy the frontend on Vercel by importing the GitHub repository and setting **Root Directory** to `client`. Vercel will detect Next.js automatically. Add these environment variables in the Vercel project settings:

```env
NEXT_PUBLIC_API_URL=https://<your-server-domain>/api
NEXT_PUBLIC_SOCKET_URL=https://<your-server-domain>
```

The Express server must be deployed separately on a Node host. Configure its `MONGODB_URI`, `CLIENT_URL` (the Vercel URL), `JWT_SECRET`, `CREDENTIAL_ENCRYPTION_KEY`, and any AI provider keys there. Use MongoDB Atlas for production persistence.
