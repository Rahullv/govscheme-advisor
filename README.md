# 🇮🇳 भारत सेवा — AI-Powered Government Scheme Advisor

A full-stack RAG application that helps Indian citizens discover relevant government schemes using natural language queries, multilingual support, eligibility checking, and more.

---

## 📁 Project Structure

```
govscheme/
├── backend/
│   ├── db/
│   │   └── store.js              # In-memory user + analytics store
│   ├── middleware/
│   │   └── auth.js               # JWT middleware
│   ├── routes/
│   │   ├── schemes.js            # POST /ask, POST /filter, GET /health
│   │   ├── auth.js               # POST /auth/register|login, GET /auth/me
│   │   ├── saved.js              # GET/POST/DELETE /save
│   │   ├── admin.js              # GET /admin/stats, POST /admin/click
│   │   └── features.js           # /eligibility /compare /recommend /explain /guide /suggest
│   ├── services/
│   │   ├── rag.js                # Core RAG pipeline
│   │   └── features.js           # AI feature functions
│   ├── utils/
│   │   ├── gemini.js             # Gemini embeddings + LLM
│   │   ├── pinecone.js           # Pinecone client
│   │   └── schemeParser.js       # Parse schemes.txt
│   ├── ingest.js                 # One-time data ingestion script
│   ├── server.js                 # Express app entry point
│   ├── package.json
│   └── .env                      # API keys (fill this in)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── SearchSuggestions.jsx
│   │   │   ├── FilterSidebar.jsx
│   │   │   ├── SchemeCard.jsx
│   │   │   ├── SchemeResults.jsx
│   │   │   ├── LanguageSelector.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── ExplainModal.jsx
│   │   │   └── GuideModal.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── LangContext.jsx
│   │   ├── pages/
│   │   │   ├── EligibilityPage.jsx
│   │   │   ├── RecommendPage.jsx
│   │   │   ├── ComparePage.jsx
│   │   │   ├── SavedPage.jsx
│   │   │   └── AdminPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── data/
    └── schemes.txt               # 60+ government schemes dataset
```

---

## ⚙️ Prerequisites

- **Node.js** v18+
- **Google Gemini API key** → https://aistudio.google.com/
- **Pinecone account + API key** → https://app.pinecone.io/

---

## 🚀 Setup

### 1. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment variables

Edit **`backend/.env`**:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=schemes-index
JWT_SECRET=change-this-to-a-long-random-string
ADMIN_KEY=admin-bharat-2024
PORT=5000
```

### 3. Create Pinecone Index

In your [Pinecone Dashboard](https://app.pinecone.io/):

| Setting    | Value         |
|------------|---------------|
| Name       | `schemes-index` |
| Dimensions | `768`         |
| Metric     | `cosine`      |
| Cloud      | AWS / GCP (any) |

### 4. Run data ingestion (ONE TIME ONLY)

```bash
cd backend
node ingest.js
```

This will:
- Parse all 60 schemes from `data/schemes.txt`
- Generate Gemini `text-embedding-004` vectors (768-dim)
- Upsert all vectors + metadata into Pinecone
- Takes ~3–6 minutes

Expected output:
```
✅ Ingestion complete! 60/60 schemes indexed.
```

### 5. Start the backend

```bash
cd backend
npm start          # production
# or
npm run dev        # hot-reload with nodemon
```

API runs at: **http://localhost:5000**

### 6. Start the frontend

```bash
cd frontend
npm run dev
```

App runs at: **http://localhost:3000**

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/ask` | — | RAG question answering (`language: en\|hi`) |
| POST | `/filter` | — | Filter by category/level |
| GET | `/health` | — | Health check |
| POST | `/eligibility` | — | Check eligibility by profile |
| POST | `/compare` | — | Compare 2–4 schemes |
| POST | `/recommend` | — | Auto-recommend by profile |
| POST | `/explain` | — | ELI5 scheme explanation |
| POST | `/guide` | — | Step-by-step application guide |
| GET | `/suggest?q=` | — | Search query suggestions |
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/auth/me` | JWT | Current user profile |
| GET | `/save` | JWT | List saved schemes |
| POST | `/save` | JWT | Save a scheme |
| DELETE | `/save` | JWT | Remove saved scheme |
| GET | `/admin/stats` | Admin key | Analytics dashboard |
| POST | `/admin/click` | — | Record apply-link click |

### POST `/ask` example

```json
// Request
{ "question": "What schemes are available for small farmers?", "language": "en" }

// Response
{
  "success": true,
  "results": [
    {
      "scheme": "PM Kisan Samman Nidhi",
      "category": "farmer",
      "level": "central",
      "description": "...",
      "eligibility": "...",
      "benefits": "...",
      "apply_link": "https://pmkisan.gov.in"
    }
  ]
}
```

### POST `/eligibility` example

```json
// Request
{
  "profile": {
    "age": 38,
    "income": 120000,
    "gender": "Female",
    "occupation": "Farmer",
    "state": "Uttar Pradesh",
    "category": "OBC"
  }
}
```

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 🔍 Natural language search | Ask in plain English or Hindi |
| 🌍 Multilingual | English + Hindi (Devanagari) responses |
| 🎯 Eligibility checker | Profile-based scheme matching |
| 🤖 Auto-recommend | AI suggests schemes for your profile |
| ⚖️ Compare schemes | Side-by-side comparison table |
| 💬 Explain Simply | ELI5 explanations for rural users |
| 📋 Application guide | Step-by-step how-to-apply guide |
| 🔍 Search suggestions | Typeahead query suggestions |
| 🔐 JWT Auth | Register, login, protected routes |
| ⭐ Save schemes | Bookmark schemes (requires login) |
| 📊 Admin dashboard | Query analytics, click tracking |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS 3 |
| HTTP | Axios |
| Backend | Node.js + Express |
| Embeddings | Gemini `text-embedding-004` (768-dim) |
| LLM | Gemini `gemini-1.5-flash` |
| Vector DB | Pinecone |
| Auth | JWT (`jsonwebtoken`) |

---

## ⚠️ Troubleshooting

**Ingestion fails / rate limit error**
→ Increase delay in `ingest.js`: change `delay(150)` to `delay(500)`

**Pinecone dimension mismatch**
→ Ensure index was created with **768 dimensions**

**Empty results from `/ask`**
→ Run `node ingest.js` first. Verify data in Pinecone dashboard.

**CORS error in browser**
→ Vite proxy in `vite.config.js` handles this in dev. Ensure backend is on port 5000.

**JWT errors on `/save`**
→ Include `Authorization: Bearer <token>` header. Token is returned from `/auth/login`.

---

## 📝 License

MIT — For educational and informational purposes. Always verify scheme details at official government portals before applying.
