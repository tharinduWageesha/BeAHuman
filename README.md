# BeAHuman — Free Multilingual AI Detector & Humanizer

> **"Make Your Words Feel Human"**  
> *Detect AI-generated text, humanize your writing, and work with documents in your own language. Free, simple, and accessible to everyone.*

---

## 🌟 Overview

**BeAHuman** is a complete, production-ready full-stack web application designed to empower writers, students, researchers, and professionals to evaluate writing naturalness and refine text with authentic human cadence.

### Key Capabilities
- **AI Likelihood Detection**: Transparent, heuristic writing-pattern analysis examining sentence length variation, coefficient of variation ($CV$), structural burstiness, vocabulary richness (Root TTR), and transition marker density.
- **Multilingual Humanizer**: Refines robotic phrasing, eliminates machine clichés, and introduces natural sentence rhythm across three tiers (**Light**, **Standard**, **Advanced**) and six writing styles (**Academic**, **Professional**, **Conversational**, **Simple English**, **Formal**, **Creative**).
- **Strict Meaning & Fact Preservation**: Never invents details, never inserts fake typos, and strictly retains dates, numbers, names, technical terms, and citations.
- **Full Document Processing**: Upload PDF, Microsoft Word (`.docx`), and plain text (`.txt`) files up to 10 MB with automated text extraction and multi-file queue management.
- **Unicode-True Document Export**: Export humanized results directly back to formatted PDF, Word (`.docx`), or plain text (`.txt`), guaranteeing authentic Unicode character shaping for Sinhala and Tamil without broken glyphs.
- **First-Class Trilingual Experience**: Complete, native interface and processing support for:
  - **English**
  - **Sinhala (සිංහල)**
  - **Tamil (தமிழ்)**
- **Privacy-First Architecture**: No account registration, no credit cards, in-memory file processing with immediate deletion, and zero AI model training on user submissions.

---

## 🏗️ Architecture & Technology Stack

```
┌────────────────────────────────────────────────────────────────────────┐
│                   BeAHuman Angular 19 Frontend                         │
│  - Standalone Components & Reactive Architecture                       │
│  - Trilingual i18n Engine (English, සිංහල, தமிழ்)                      │
│  - Light / Dark Mode System (LocalStorage Persisted)                   │
│  - Dual-Pane Side-by-Side Comparison & Drag-and-Drop Uploader          │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTP REST (JSON / Multipart / Binary)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 Spring Boot 3.4 Backend (Java 21/23)                   │
│  ├── Detection Engine (Heuristic Writing-Pattern & Burstiness Analyzer)│
│  ├── Humanizer Engine (Basic Pattern Enhancer + Optional LLM Layer)    │
│  ├── Document Processor (Apache PDFBox & Apache POI XWPF)              │
│  ├── Document Exporter (Unicode PDF & Word DOCX Font-Mapped Generator) │
│  └── Security & Protection (Sliding-Window Rate Limiter, CORS Headers) │
└────────────────────────────────────────────────────────────────────────┘
```

### Technology Highlights
- **Frontend**: Angular 19, TypeScript, HTML5, CSS3 Custom Properties, RxJS, Angular HttpClient, Angular Router.
- **Backend**: Java 21 / 23, Spring Boot 3.4.3, Spring Web, Spring Validation.
- **Document Processing**: Apache PDFBox 2.0.31, Apache POI 5.2.5 (OOXML), iText 5.5.13.2 with TrueType Unicode font embedding (e.g. Microsoft Nirmala UI, Noto Sans Sinhala, Noto Sans Tamil).
- **AI Integration**: Modular `HumanizationEngineFactory` bridging local safe pattern transformation (`BasicHumanizationService`) and external LLM APIs (`AIHumanizationService` via `HUMANIZER_API_URL` and `HUMANIZER_API_KEY`).

---

## 📁 Project Structure

```
Humanizer/
├── run-all.bat                     # Launch both Backend & Frontend simultaneously
├── run-backend.bat                 # Launch Spring Boot backend on port 8080
├── run-frontend.bat                # Launch Angular dev server on port 4200
├── README.md                       # Comprehensive documentation
│
├── backend/                        # Spring Boot Application
│   ├── pom.xml                     # Maven configuration & dependencies
│   └── src/
│       ├── main/java/com/beahuman/
│       │   ├── BeAHumanApplication.java
│       │   ├── config/WebConfig.java             # CORS & sliding-window rate limiter
│       │   ├── controller/
│       │   │   ├── DetectorController.java       # POST /api/detector/analyze
│       │   │   ├── HumanizerController.java      # POST /api/humanizer/humanize
│       │   │   ├── DocumentController.java       # POST /api/documents/extract, export
│       │   │   └── HealthController.java         # GET /api/health
│       │   ├── detector/
│       │   │   ├── DetectionService.java
│       │   │   └── HeuristicDetectionService.java # Burstiness, variance, markers
│       │   ├── document/
│       │   │   ├── DocumentProcessingService.java# PDFBox & POI text extraction
│       │   │   └── DocumentExportService.java    # Unicode PDF, DOCX, TXT generator
│       │   ├── dto/                              # Request & Response DTOs
│       │   ├── exception/GlobalExceptionHandler.java
│       │   ├── humanizer/
│       │   │   ├── HumanizationService.java
│       │   │   ├── BasicHumanizationService.java  # Rule-based flow & style polishing
│       │   │   ├── AIHumanizationService.java     # Configurable LLM integration
│       │   │   └── HumanizationEngineFactory.java
│       │   └── model/                            # Domain enums (Language, Level, Style)
│       ├── main/resources/
│       │   └── application.yml                   # Server & AI configurations
│       └── test/java/com/beahuman/               # 10 Automated JUnit 5 test suites
│
└── frontend/                       # Angular 19 Application
    ├── package.json
    ├── angular.json
    ├── public/assets/i18n/         # Trilingual translation dictionaries
    │   ├── en.json                 # English translations
    │   ├── si.json                 # Sinhala (සිංහල) translations
    │   └── ta.json                 # Tamil (தமிழ்) translations
    └── src/
        ├── index.html              # Typography & meta definitions
        ├── styles.css              # Light & Dark design system
        └── app/
            ├── app.component.ts    # Shell container
            ├── app.config.ts       # Router & HttpClient providers
            ├── app.routes.ts       # Route declarations
            ├── components/
            │   ├── navbar/         # Navigation, language selector, theme toggle
            │   ├── footer/         # Footer with privacy pledge
            │   ├── toast/          # Real-time alert notifications
            │   └── workspace/      # Dual-pane comparison, uploader, gauge
            ├── pages/
            │   ├── home/           # Hero & main writing workspace
            │   ├── detector/       # Dedicated pattern analysis page
            │   ├── humanizer/      # Dedicated text humanization page
            │   ├── how-it-works/   # 4-Step algorithmic guide
            │   ├── about/          # Mission and ethical disclosure
            │   ├── privacy/        # Privacy policy & data guarantees
            │   └── faq/            # Interactive FAQ accordion
            └── services/
                ├── translation.service.ts # Reactive i18n & language state
                ├── theme.service.ts       # Light/Dark mode state
                ├── api.service.ts         # REST API client
                └── toast.service.ts       # Notification bus
```

---

## 🚀 Quick Start Guide

### Prerequisites
1. **Java Development Kit (JDK 21 or 23)** installed.
2. **Node.js (v18+)** and **npm** installed.
3. Windows, macOS, or Linux.

### 1. One-Click Launch (Windows)
Double-click `run-all.bat` or execute in PowerShell:
```powershell
.\run-all.bat
```
This automatically starts:
- **Backend API**: [http://localhost:8080](http://localhost:8080)
- **Frontend Web UI**: [http://localhost:4300](http://localhost:4300)

---

### 2. Manual Startup

#### Step A: Run Backend
```bash
cd backend
mvn test
mvn spring-boot:run
```
*(Or use `run-backend.bat`)*  
The backend will start on `http://localhost:8080`. Verify at: `http://localhost:8080/api/health`.

#### Step B: Run Frontend
```bash
cd frontend
npm install
npm start
```
*(Or use `run-frontend.bat`)*  
Open your browser at `http://localhost:4300`.

---

## ⚙️ Environment Variables (Optional AI Integration)

BeAHuman runs out of the box with zero configuration using its built-in `BasicHumanizationService`. To connect an optional external Large Language Model (e.g. OpenAI, Google Gemini, Ollama, or local vLLM), define these environment variables before starting the backend:

| Variable | Description | Default | Example |
|---|---|---|---|
| `HUMANIZER_API_URL` | Endpoint URL for chat completions | *(Empty - uses basic mode)* | `https://api.openai.com/v1/chat/completions` or `http://localhost:11434/v1/chat/completions` |
| `HUMANIZER_API_KEY` | Bearer token or API key | *(Empty)* | `sk-proj-...` |
| `HUMANIZER_MODEL` | Target language model name | `gemini-1.5-flash` | `gpt-4o-mini`, `llama3.2`, `gemini-1.5-flash` |

If no key is configured, the application explicitly reports:
> *"Advanced AI humanization is currently unavailable. Basic text processing is available."*

---

## 📡 REST API Reference

### 1. Health Check
`GET /api/health`
```json
{
  "status": "UP",
  "app": "BeAHuman Backend",
  "version": "1.0.0",
  "aiConfigured": false,
  "activeEngine": "Basic Writing-Pattern Enhancer",
  "languagesSupported": ["EN", "SI", "TA"]
}
```

### 2. AI Likelihood Detection
`POST /api/detector/analyze`
```json
// Request
{
  "text": "Furthermore, it is crucial to delve into the rich tapestry of digital transformation...",
  "language": "EN"
}

// Response
{
  "aiLikelihood": 74,
  "humanLikelihood": 26,
  "classification": "LIKELY_AI",
  "confidence": "HIGH",
  "method": "Basic writing-pattern analysis",
  "language": "EN",
  "explanation": "Writing-pattern analysis detected uniform sentence cadence and low structural burstiness, typical of AI language models.",
  "disclaimer": "AI detection is an estimate, not proof of authorship. Human-written text may be incorrectly flagged as AI-generated, and AI-generated text may be classified as human-written.",
  "metrics": {
    "wordCount": 38,
    "sentenceCount": 3,
    "avgSentenceLength": 12.7,
    "sentenceVariationCV": 0.22,
    "burstinessScore": 2.5,
    "vocabularyDiversity": 5.4,
    "markerCount": 3
  }
}
```

### 3. Text Humanization
`POST /api/humanizer/humanize`
```json
// Request
{
  "text": "Furthermore, in order to delve into the matter on March 15, 2024, Dr. Silva utilized 500 samples.",
  "level": "STANDARD",
  "style": "ACADEMIC",
  "language": "EN"
}

// Response
{
  "originalText": "Furthermore, in order to delve into the matter on March 15, 2024, Dr. Silva utilized 500 samples.",
  "humanizedText": "Furthermore, to examine the matter on March 15, 2024, Dr. Silva utilized 500 samples.",
  "wordCount": 14,
  "language": "EN",
  "level": "STANDARD",
  "style": "ACADEMIC",
  "engineUsed": "Basic Writing-Pattern Enhancer",
  "note": "Enhanced using basic writing-pattern smoothing and flow optimization."
}
```

### 4. Document Text Extraction
`POST /api/documents/extract`  
*(Multipart form upload: `file=@document.pdf`)*
```json
{
  "fileName": "ResearchReport.pdf",
  "fileType": "PDF",
  "extractedText": "...",
  "pageCount": 4,
  "wordCount": 1240,
  "language": "SI",
  "warning": null
}
```

### 5. Document Export
`POST /api/documents/export`
```json
// Request
{
  "text": "Humanized Sinhala or Tamil content...",
  "format": "DOCX", // or "PDF", "TXT"
  "language": "SI",
  "title": "Final_Report"
}
```
*Returns binary stream with `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document` or `application/pdf` and `Content-Disposition: attachment; filename="Final_Report.docx"`.*

---

## 🌐 Trilingual Support Matrix

| Feature | English | Sinhala (සිංහල) | Tamil (தமிழ்) |
|---|---|---|---|
| Complete UI Translation | ✅ | ✅ | ✅ |
| AI Pattern Detection | ✅ | ✅ | ✅ |
| Text Humanization | ✅ | ✅ | ✅ |
| PDF Extraction | ✅ | ✅ | ✅ |
| Word (DOCX) Extraction | ✅ | ✅ | ✅ |
| PDF Export with Unicode Glyphs | ✅ | ✅ | ✅ |
| Word (DOCX) Export with Fonts | ✅ | ✅ | ✅ |
| Sample Texts Included | ✅ | ✅ | ✅ |

---

## 🔒 Security & Privacy Guarantees
- **In-Memory File Processing**: Uploaded documents are read into stream buffers and cleaned up immediately.
- **Sliding-Window Rate Limiting**: Built-in in-memory filter limits excessive requests to 60 req/min per client IP to safeguard resource availability.
- **Hardened HTTP Security Headers**: Configured with `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Strict-Transport-Security`.
- **Zero Logging of Sensitive Content**: Complete user texts are never written to disk logs.

---

## 🚢 Free Cloud Deployment Guide

### Deploying the Backend (Spring Boot)
1. **Render / Railway / Fly.io** (Free tiers):
   - Push repository to GitHub.
   - Set build command: `cd backend && ./mvnw clean package -DskipTests`
   - Set start command: `java -jar backend/target/beahuman-backend-1.0.0.jar`
   - Set port: `8080`.

### Deploying the Frontend (Angular)
1. **Vercel / Netlify / Cloudflare Pages** (Free):
   - Build command: `npm --prefix frontend run build`
   - Publish directory: `frontend/dist/frontend/browser`
   - Set SPA rewrite rule (`/* -> /index.html`).

---

## 📜 License
Developed with care for open, free, and accessible communication. Free to use for personal, academic, and professional writing.
