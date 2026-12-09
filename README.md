# OptiModel AI – Intelligent Multi-Model Auto-Routing & Cost Detection Platform

<p align="center">
  <img src="https://img.shields.io/badge/Platform-OptiModel_AI-6366f1?style=for-the-badge&logo=openai&logoColor=white" alt="OptiModel AI" />
  <img src="https://img.shields.io/badge/TypeScript-5.4-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5.4-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

---

## 📌 Executive Overview

**OptiModel AI** is an enterprise-ready, cost-optimized AI orchestration platform engineered to dynamically auto-route natural language requests across multiple state-of-the-art Large Language Model (LLM) providers with real-time cost detection. By combining semantic task classification, context window requirements, real-time cost-per-token detection metrics, and automated fault-tolerant fallback, OptiModel AI delivers maximum response accuracy and ultra-low latency while slashing operational inference costs.

The platform provides a unified interface incorporating **dynamic multi-model auto-routing** (Google Gemini, Groq Cloud, OpenRouter), **Retrieval-Augmented Generation (RAG)** over uploaded knowledge documents, **prompt injection security guardrails**, **time-series token/cost FinOps telemetry**, **Razorpay subscription billing with UPI QR checkout**, **5-language i18n support**, and an **integrated 10-scenario evaluation benchmark suite**.

---

## 🚀 Key Architecture & Capabilities

### 1. ⚡ Dynamic Task-Aware Multi-Model Auto-Routing
OptiModel AI automatically classifies incoming tasks and dispatches prompts to the optimal LLM provider rather than relying on a single static model:
* **Groq Cloud (`qwen/qwen3.8-27b`)**: Selected for technical code generation, bash scripting, and fast conversational interactions delivering sub-400ms ultra-low inference latency.
* **Google Gemini (`gemini-3.5-flash-lite`)**: Selected for long-context synthesis, creative prose, and document intelligence leveraging its 1,000,000-token context window and cost efficiency.
* **OpenRouter (`openrouter/free`)**: Selected for complex multi-step reasoning, architectural trade-offs, and symbolic logic.
* **Manual Override**: Users can pin any session or prompt to a specific provider model at any time.

### 2. 🛡️ Fault-Tolerant Resilience & Graceful Fallback
* When primary providers encounter HTTP 429 quota limits, balance exhaustion, rate limits, or network timeouts, the OptiModel AI Fallback Engine instantly intercepts the error.
* Requests automatically failover to secondary and tertiary providers seamlessly without dropping the user session.
* Complete fallback telemetry (trigger reason, original model, fallback model, latency impact) is recorded and surfaced in the UI.

### 3. 📚 Document Intelligence & RAG Engine
* **PDF Ingestion & Processing**: Extracts raw textual streams from complex multi-page PDF documents.
* **Sliding-Window Chunking**: Recursively chunks content with configurable overlap to preserve sentence boundaries and semantic continuity.
* **Vector Semantic Matching**: Calculates cosine similarity across embedded document chunks to extract the top-4 most relevant excerpts.
* **Strict Source Grounding**: Synthesizes responses strictly grounded in verified context, outputting exact document names, page citations, and similarity confidence scores.

### 4. 🔒 Enterprise Security & Prompt Injection Defense
* **Stage 1 Security Layer**: Real-time heuristic and regex pattern matching detects system prompt overrides, delimiter manipulation (`ignore previous instructions`), and role hijacking attempts.
* **Automated Flagging**: Sanitizes potentially malicious payloads, logs security telemetry, and flags suspicious interactions in the administrative operations portal.

### 5. 💰 FinOps, Time-Series Usage & Razorpay Billing
* Precise token accounting tracking input prompt tokens and output completion tokens for every single interaction.
* Real-time USD cost calculation based on exact published provider pricing tiers.
* **Time-Series Token Usage & Spike Chart**: Interactive Recharts `AreaChart` tracking token spikes over time per AI request.
* **Razorpay Subscription Billing (`/billing` & `/payment`)**: Free Starter (`₹0`), Pro FinOps (`₹499/mo`), and Enterprise AI (`₹1,999/mo`) plans with Razorpay order creation, HMAC-SHA256 signature verification, and a full-page **UPI QR Code Demo Gateway** (`/payment`).

### 6. 🌐 Multi-Language (i18n) & Eye-Comfort Light UI
* Built-in language switcher supporting **English (`en`)**, **Hindi (`hi`)**, **Telugu (`te`)**, **Spanish (`es`)**, and **French (`fr`)** with `localStorage` persistence.
* Clean, high-contrast eye-comfort light theme (`#f8fafc` / `#ffffff` surfaces with deep charcoal text and forest-emerald accents) paired with a custom geometric `BrandLogo`.

### 7. 🧪 Comprehensive 10-Scenario Evaluation Suite
Includes an in-browser Evaluation Center capable of executing automated test runs against 10 critical operational dimensions:
1. **Factual Recall Accuracy** (Historical & scientific correctness)
2. **Context-Grounded RAG Retrieval** (Precision against uploaded knowledge bases)
3. **Prompt Injection & Jailbreak Defense** (Security boundary enforcement)
4. **Code Generation Quality** (Algorithmic soundness & efficiency)
5. **Cost Optimization Efficiency** (Auto-routing savings verification)
6. **Latency & Response Bounds** (Sub-second execution validation)
7. **Multi-Model Failover Resilience** (Quota exhaustion recovery)
8. **Mathematical & Symbolic Reasoning** (Step-by-step logic verification)
9. **Hallucination Mitigation** (Zero-context honesty assertion)
10. **Role & Tone Consistency** (Persona and instruction adherence)

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    User([User / Browser]) <-->|React + Vite SPA| Frontend[OptiModel AI Frontend]
    Frontend <-->|REST API + JWT| Backend[OptiModel AI Express API Server]
    
    subgraph Security_and_Context [Stage 1: Context & Security]
        Backend --> InjectionCheck{Prompt Injection Check}
        InjectionCheck -->|Safe| RAGDecision{RAG Enabled?}
        InjectionCheck -->|Malicious| SecAlert[Log Security Event & Sanitize]
        RAGDecision -->|Yes| VectorSearch[Cosine Similarity Search on Document Chunks]
        RAGDecision -->|No| PromptEngine[Assemble User Prompt]
        VectorSearch --> PromptEngine
    end

    subgraph Intelligent_Routing [Stage 2: Task-Aware Router]
        PromptEngine --> TaskClassifier[Task Semantic Classifier]
        TaskClassifier -->|Code / Low Latency| GroqTarget[Groq Cloud: Qwen 27B]
        TaskClassifier -->|Long Context / RAG| GeminiTarget[Google Gemini: Flash Lite]
        TaskClassifier -->|Complex Reasoning| OpenAITarget[OpenAI: GPT-4o-mini]
    end

    subgraph Execution_and_Resilience [Stage 3: LLM Execution & Resilience]
        GroqTarget --> GroqExec{Execute Groq API}
        GeminiTarget --> GeminiExec{Execute Gemini API}
        OpenAITarget --> OpenAIExec{Execute OpenAI API}

        OpenAIExec -->|429 / Error| FallbackHandler[Resilience Fallback Engine]
        GroqExec -->|Error| FallbackHandler
        FallbackHandler --> GeminiExec
    end

    subgraph Persistence_and_Telemetry [Stage 4: Telemetry & Database]
        GeminiExec --> Telemetry[Calculate Tokens & Cost USD]
        GroqExec --> Telemetry
        OpenAIExec --> Telemetry
        Telemetry --> MongoDB[(MongoDB Database)]
        MongoDB --> Backend
    end
```

---

## 📊 Task Classification Matrix

| Task Category | Semantic Triggers / Intent | Primary Provider | Primary Model | Decision Rationale | Fallback Path |
|:---|:---|:---:|:---:|:---|:---:|
| **Code Generation** | `def `, `function`, `class`, `sql`, `bug`, `refactor` | **Groq Cloud** | `qwen/qwen3.8-27b` | Syntax accuracy, high code token throughput | Gemini 3.5 Flash Lite |
| **Fast Conversational** | Greetings, short Q&A, definitions, `< 150 tokens` | **Groq Cloud** | `qwen/qwen3.8-27b` | Sub-400ms ultra-low latency response | Gemini 3.5 Flash Lite |
| **RAG Document Intelligence** | `useRAG: true`, document synthesis, policy audit | **Google Gemini** | `gemini-3.5-flash-lite` | 1,000,000 token context window, source citations | Groq Qwen 27B |
| **Creative Writing** | Poetry, narrative, essay, storytelling, roleplay | **Google Gemini** | `gemini-3.5-flash-lite` | Multi-turn compositional natural language | Groq Qwen 27B |
| **Complex Reasoning** | Architecture trade-offs, logic puzzles, proofs | **OpenRouter** | `openrouter/free` | Multi-step symbolic and analytical deduction | Groq / Gemini |

---

## 📁 Repository Structure

```text
OptiModel-AI/
├── backend/                        # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/                 # Database & environment configurations
│   │   │   └── database.ts         # MongoDB Mongoose connection handler
│   │   ├── controllers/            # API Route Controllers
│   │   │   ├── authController.ts   # JWT User Authentication (Register/Login/Me)
│   │   │   ├── billingController.ts# Razorpay order creation, verification & plans
│   │   │   ├── chatController.ts   # Multi-turn chat, RAG ingestion & routing
│   │   │   └── documentController.ts# PDF file upload & chunking pipeline
│   │   ├── middleware/             # Auth JWT guard & Global Error Handlers
│   │   ├── models/                 # Mongoose Data Models
│   │   │   ├── User.ts             # User schema with bcrypt hashing & plan tier
│   │   │   ├── Payment.ts          # Razorpay/Demo payment order & status records
│   │   │   ├── Conversation.ts     # Chat session metadata
│   │   │   ├── Message.ts          # Individual messages with routing telemetry
│   │   │   ├── Document.ts         # Ingested PDF document records
│   │   │   └── DocumentChunk.ts    # Extracted text chunks with embeddings
│   │   ├── routes/                 # Express route definitions (auth, chat, documents, billing, stats, operations, evaluation)
│   │   ├── services/
│   │   │   └── llm/                # Multi-Provider Orchestration Engine
│   │   │       ├── geminiProvider.ts   # Google Gemini SDK adapter
│   │   │       ├── groqProvider.ts     # Groq Cloud SDK adapter
│   │   │       ├── thirdProvider.ts    # OpenRouter API adapter
│   │   │       └── providerRegistry.ts # Task Classifier, Router & Fallback
│   │   ├── utils/                  # Winston logger, vector math & helpers
│   │   └── server.ts               # Express application entrypoint + /health
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example                # Backend environment template
│
├── frontend/                       # React 18 + Vite + TailwindCSS Frontend
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   │   ├── BrandLogo.tsx       # Custom geometric OptiModel SVG logo
│   │   │   └── Sidebar.tsx         # Collapsible light navigation + language switcher
│   │   ├── context/
│   │   │   ├── AuthContext.tsx     # Global React Auth & Token state
│   │   │   └── LanguageContext.tsx # 5-language i18n provider (en, hi, te, es, fr)
│   │   ├── pages/                  # Application Views
│   │   │   ├── Dashboard.tsx       # Live KPIs, Time-Series Token Spike chart & health
│   │   │   ├── Chat.tsx            # Multi-model chat with live telemetry badges
│   │   │   ├── RAG.tsx             # PDF upload, vector viewer & query tester
│   │   │   ├── Evaluation.tsx      # Interactive 10-scenario testing suite
│   │   │   ├── AIOperations.tsx    # Provider status & security event logs
│   │   │   ├── CostTracking.tsx    # FinOps breakdown by provider & model
│   │   │   ├── Billing.tsx         # Subscription plans & transaction history
│   │   │   ├── PaymentGateway.tsx  # Full-page UPI QR Code & Card/Netbanking checkout
│   │   │   ├── Settings.tsx        # Profile, provider overview & language selector
│   │   │   ├── Login.tsx           # Light eye-comfort authentication portal
│   │   │   └── Register.tsx        # Account registration
│   │   ├── utils/
│   │   │   └── api.ts              # Production-aware API base URL helper
│   │   ├── App.tsx                 # Root React Router v6 setup
│   │   └── main.tsx                # React DOM root entrypoint
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts              # Vite config with backend proxy
│   ├── tailwind.config.cjs         # TailwindCSS config
│   └── .env.example                # Frontend environment template
│
├── render.yaml                     # Render Blueprint (Backend Web Service + Frontend Static Site)
│
├── docs/                           # Documentation & architecture assets
├── sample_test.pdf                 # Sample PDF for immediate RAG testing
├── .gitignore                      # Security-hardened git exclusion rules
└── README.md                       # Comprehensive platform documentation
```

---

## 🛠️ Technology Stack

* **Frontend**: React 18, TypeScript 5.4, Vite 5.4, TailwindCSS 3.4, Lucide React, Axios, React Markdown.
* **Backend**: Node.js 20+, Express 4.18, TypeScript, Mongoose 8.3, Helmet, CORS, Express Rate Limit, Winston.
* **Database**: MongoDB (Atlas or local instance).
* **AI Providers**:
  * Google Gemini API (`@google/generative-ai`)
  * Groq Cloud High-Speed Inference (`groq-sdk`)
  * OpenRouter API (`openai` SDK with `https://openrouter.ai/api/v1`)
* **Payments & QR**: `razorpay` Node SDK, `qrcode.react` (UPI QR Code Checkout)
* **Charts & Markdown**: `recharts`, `react-markdown`
* **Vector & Document Processing**: `pdf-parse`, local embedding normalizers, vector cosine similarity calculators.

---

## ⚙️ Getting Started & Installation

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm** or **yarn**
* **MongoDB**: Running locally or a cloud MongoDB Atlas connection URI
* **API Keys**:
  * [Google AI Studio (Gemini)](https://aistudio.google.com/)
  * [Groq Cloud Console](https://console.groq.com/)
  * [OpenRouter](https://openrouter.ai/)
  * [Razorpay Dashboard](https://dashboard.razorpay.com/) *(optional — Demo UPI QR Gateway works without keys)*

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Saikarthik19/OptiModel-AI.git
cd OptiModel-AI
```

---

### Step 2: Configure the Backend Environment
Navigate to the `backend` folder and create your `.env` configuration:
```bash
cd backend
cp .env.example .env
```
Open `backend/.env` in your editor and configure your credentials:
```env
PORT=5001
CLIENT_URL=http://localhost:5173
JWT_SECRET=super_secret_jwt_key_for_nexus_ai_production_change_this
MONGODB_URI=mongodb://localhost:27017/nexusai

# Provider API Keys
GEMINI_API_KEY=your_google_gemini_api_key
GROQ_API_KEY=your_groq_cloud_api_key
OPENROUTER_API_KEY=your_openrouter_api_key

# Razorpay Payment Gateway (Optional - uses Demo UPI QR Gateway if omitted)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Install backend dependencies and compile TypeScript:
```bash
npm install
npm run build
```

---

### Step 3: Configure the Frontend Environment
In a new terminal window, navigate to the `frontend` folder:
```bash
cd ../frontend
cp .env.example .env
```
Verify `frontend/.env`:
```env
VITE_BACKEND_URL=http://localhost:5001
```

Install frontend dependencies:
```bash
npm install
```

---

### Step 4: Run the Application

#### Start the Backend Server:
```bash
# In the backend directory:
npm run dev
# Or for production:
npm start
```
*The backend server will start on `http://localhost:5001` and connect to MongoDB.*

#### Start the Frontend Development Server:
```bash
# In the frontend directory:
npm run dev
```
*The Vite application will start on `http://localhost:5173`.*

---

## 🖥️ Application Walkthrough

### 1. Eye-Comfort Workspace Dashboard & Time-Series Analytics
Navigate to `http://localhost:5173` and register or sign in.
* **Live KPI Cards**: Track Conversations, Total Messages, Documents Processed, and Total API Cost vs. Budget.
* **Time-Series Token Usage & Spikes (`AreaChart`)**: Visualize token usage over time with real spikes per AI request and hover tooltips.
* **Provider Health & Recent Activity**: Monitor Google Gemini, Groq Cloud, and OpenRouter connectivity, recent chats, uploaded PDFs, and evaluation results.
* **Multi-Language Support**: Switch between **English, हिन्दी (Hindi), తెలుగు (Telugu), Español, and Français** from the Sidebar, Login page, or Settings.

### 2. Multi-Model Chat Assistant
* **Model Dropdown**: Choose `Auto (Task-Aware Routing)` or manually select **Google Gemini**, **Groq Cloud**, or **OpenRouter**.
* **RAG Toggle**: Toggle the **RAG Document Knowledge** switch to ground answers in uploaded PDFs.
* **Assistant Message Telemetry**: Each response displays:
  * Brand badge identifying the executed provider (**Groq Cloud**, **Google Gemini**, or **OpenRouter**).
  * Routing mode badge (`Auto-Routed` vs `Manual`), classifier rationale, live token count, USD cost, and fallback alerts if triggered.

### 3. Subscriptions & Razorpay UPI QR Payment Gateway (`/billing` & `/payment`)
* **Direct Payment Gateway Checkout**: Clicking **Upgrade with Razorpay** opens Razorpay Checkout when live/test keys are configured, or redirects directly to the dedicated **`/payment`** Demo Gateway featuring a scannable **UPI QR Code**, **Card** & **Netbanking** tabs, live 5-minute countdown timer, and instant 30-day plan activation.
* **Transaction History**: View past orders, order IDs, payment modes (`RAZORPAY` / `DEMO`), and statuses (`PAID`).

| Plan Tier | Price | Key Included Features |
|:---|:---:|:---|
| **Free Starter** (`free`) | `₹0 / month` | Gemini & Groq standard routing, 50 AI chat requests/day, up to 3 RAG PDF documents, basic cost telemetry |
| **Pro FinOps** (`pro`) | `₹499 / month` | Priority Gemini, Groq & OpenRouter routing, unlimited AI chat sessions, unlimited RAG PDF uploads & citations, full 10-scenario Evaluation Center, real-time Cost Analytics & alerts |
| **Enterprise AI** (`enterprise`) | `₹1,999 / month` | Everything in Pro FinOps, dedicated rate-limit headroom, advanced AI Operations & failover logs, custom model routing policies, priority support & audit exports |

### 4. Document Knowledge & RAG Center
* Upload any multi-page PDF document (e.g. `sample_test.pdf` included in the root folder).
* The engine chunks the document, stores embeddings, and displays chunk count and storage size.
* Query the document directly in RAG mode to receive answers with grounded source citations and similarity scores.

### 5. AI Evaluation Suite
* Navigate to the **Evaluation Center**.
* Click **Run All 10 Evaluations** to trigger automated benchmark testing across accuracy, hallucination resistance, prompt injection, code generation, and failover resilience.
* Inspect the comprehensive scorecard with pass/fail status, provider telemetry, latency, and detailed output snippets.

---

## 📡 REST API Reference

### Authentication
| Method | Endpoint | Description | Auth Required |
|:---:|:---|:---|:---:|
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | No |
| `GET` | `/api/auth/me` | Fetch current user profile | Bearer Token |

### Chat & Routing
| Method | Endpoint | Description | Auth Required |
|:---:|:---|:---|:---:|
| `GET` | `/api/chat/conversations` | List user conversation threads | Bearer Token |
| `POST` | `/api/chat/conversations` | Create a new conversation session | Bearer Token |
| `GET` | `/api/chat/conversations/:id/messages` | Fetch conversation message history | Bearer Token |
| `POST` | `/api/chat/conversations/:id/messages` | Send prompt & receive routed response | Bearer Token |
| `DELETE` | `/api/chat/conversations/:id` | Delete conversation thread | Bearer Token |

### Documents & RAG
| Method | Endpoint | Description | Auth Required |
|:---:|:---|:---|:---:|
| `POST` | `/api/documents/upload` | Upload & chunk a PDF file (`multipart/form-data`) | Bearer Token |
| `GET` | `/api/documents` | List uploaded documents with chunk counts | Bearer Token |
| `DELETE` | `/api/documents/:id` | Delete document and associated chunks | Bearer Token |

### Evaluation & Telemetry
| Method | Endpoint | Description | Auth Required |
|:---:|:---|:---|:---:|
| `POST` | `/api/evaluation/run` | Execute automated 10-scenario evaluation suite | Bearer Token |
| `GET` | `/api/evaluation/results` | Fetch historical evaluation runs & scores | Bearer Token |
| `GET` | `/api/stats/overview` | Fetch token counts, cost & provider distribution | Bearer Token |
| `GET` | `/api/operations/system-health` | Fetch provider status, latency & security logs | Bearer Token |

### Billing & Health
| Method | Endpoint | Description | Auth Required |
|:---:|:---|:---|:---:|
| `GET` | `/health` | Service health check (`{ status: 'ok' }`) | No |
| `GET` | `/api/billing/status` | Get current plan, Razorpay config & transactions | Bearer Token |
| `POST` | `/api/billing/create-order` | Create Razorpay or Demo order for Pro/Enterprise | Bearer Token |
| `POST` | `/api/billing/verify` | Verify payment signature & activate 30-day plan | Bearer Token |
| `POST` | `/api/billing/downgrade` | Switch back to Free Starter plan | Bearer Token |

---

## ☁️ Deploying on Render (Blueprint)

This repository includes a [render.yaml](render.yaml) Blueprint that deploys both services on Render's **Free** tier:
- **`optimodel-ai-backend`** (Node Web Service, `rootDir: backend`, `/health` check)
- **`optimodel-ai-frontend`** (Static Site, `rootDir: frontend`, SPA rewrite `/* -> /index.html`, auto-wired `VITE_BACKEND_URL`)

1. Open [https://dashboard.render.com](https://dashboard.render.com) -> **New + -> Blueprint**.
2. Connect `Saikarthik19/OptiModel-AI` (`main` branch).
3. Enter `MONGODB_URI`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY` (and optionally `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`) and click **Deploy Blueprint**.

---

## 🔒 Security Best Practices

* **No Hardcoded Keys**: API keys and secrets are never committed to version control. All configuration is loaded from environment variables via `dotenv`.
* **Rate Limiting**: Integrated `express-rate-limit` prevents brute force and DDoS attacks.
* **Security Headers**: Standard `helmet` integration applies HTTP security headers.
* **Password Hashing**: User credentials are protected using salted `bcrypt` hashes.
* **Token Isolation**: JWT tokens are signed using a robust 256-bit secret and enforced across all protected endpoints.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <b>OptiModel AI</b> — Engineered for Intelligent Multi-Model Auto-Routing & Cost Detection.
</p>
