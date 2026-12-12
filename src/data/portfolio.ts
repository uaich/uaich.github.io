export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  employmentType: string;
  period: string;
  duration: string;
  location: string;
  workMode: string;
  highlightMetric: string;
  summary: string;
  bullets: string[];
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  status: string;
  repoUrl?: string;
  metrics: string[];
  summary: string;
  architectureHighlights: string[];
  stack: string[];
  featuredLabMode?: "rag" | "moim" | "pca";
}

export interface SkillGroup {
  category: string;
  code: string;
  items: string[];
}

export const PROFILE = {
  name: "Urjit Aich",
  handle: "uaich",
  title: "ML Researcher & Full-Stack Systems Engineer",
  university: "Purdue University",
  degree: "B.S. in Computer Science",
  gradWindow: "Aug 2024 – Dec 2027",
  hometown: "Denver, CO",
  campus: "West Lafayette, IN",
  coordinates: "39.7392° N, 104.9903° W → 40.4237° N, 86.9212° W",
  email: "urjit.aich@gmail.com",
  linkedin: "https://www.linkedin.com/in/urjitaich",
  github: "https://github.com/uaich",
  bio: "Computer Science undergraduate at Purdue University (Class of '27) from Denver, Colorado. I build production-oriented LLM/RAG pipelines, optimize localized model inference, and architect full-stack applications with interactive 3D and geospatial interfaces.",
  heroStats: [
    { value: "100+", label: "Papers Reviewed & Trained", accent: "cyan" as const },
    { value: "<30s", label: "Patent RAG Extraction (vs 2–3 hrs)", accent: "gold" as const },
    { value: "50+", label: "Research Scientists Adopted", accent: "cyan" as const },
    { value: "1,000+", label: "Users Supported in Production", accent: "gold" as const },
  ],
  languages: [
    { name: "English", level: "Profile Language" },
    { name: "Bengali", level: "Native or Bilingual Proficiency" },
    { name: "Assamese", level: "Full Professional Proficiency" },
  ],
  connectedTools: ["GitHub Copilot", "Replit Agent", "Wispr Flow", "Adobe Express"],
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "purdue-ra",
    role: "Research Assistant",
    organization: "Purdue University",
    employmentType: "Academic Research",
    period: "Jun 2025 – Nov 2025",
    duration: "6 mos",
    location: "West Lafayette, Indiana",
    workMode: "On-site",
    highlightMetric: "100+ Papers · Localized LLM Parallelization",
    summary:
      "Parallelized localized Large Language Model workflows and studied AI's quantitative impact across entry-level computing labor markets.",
    bullets: [
      "Conducted a systematic literature review of 100+ research papers to help train and calibrate LLM output quality.",
      "Optimized runtime performance and parallelized a localized Large Language Model (LLM), measurably increasing data parsing accuracy.",
      "Identified correlational relationships showing how AI adoption shifts various job markets, highlighting skewness toward entry-level computing roles.",
    ],
    skills: ["Large Language Models", "Parallel Processing", "Full-Stack Development", "Object-Oriented Programming (OOP)"],
  },
  {
    id: "data-mine-ml",
    role: "Machine Learning Researcher",
    organization: "The Data Mine – Purdue University",
    employmentType: "Part-time",
    period: "Aug 2024 – May 2025",
    duration: "10 mos",
    location: "Indianapolis, Indiana",
    workMode: "Hybrid",
    highlightMetric: "2–3 hrs → <30s · Adopted by 50+ Scientists",
    summary:
      "Engineered a high-throughput patent extraction RAG pipeline and automated table parser adopted across cross-functional R&D teams.",
    bullets: [
      "Developed an automated parsing RAG architecture for critical patent data extraction using Python, LLaMA, and NLP frameworks, compressing manual review workflows from 2–3 hours to under 30 seconds.",
      "Built and deployed an automated table finder module, cutting technical document reading time by more than 50%.",
      "Presented system technical capabilities to internal stakeholders, resulting in adoption by a cross-functional team of 50+ research scientists.",
    ],
    skills: ["Python", "LLaMA", "RAG Architecture", "NLP Frameworks", "Full-Stack Development", "Software Development"],
  },
  {
    id: "mines-intern",
    role: "Software Engineer Intern",
    organization: "Colorado School of Mines",
    employmentType: "Internship",
    period: "May 2022 – Jul 2022",
    duration: "3 mos",
    location: "Golden, Colorado",
    workMode: "Hybrid",
    highlightMetric: "1,000+ Users · +20% Performance & Delivery",
    summary:
      "Shipped UI and full-stack data structures on a 5-person agile team for a volunteer-matching platform serving over a thousand users.",
    bullets: [
      "Worked with a 5-person team to build an application supporting 1,000+ users seeking volunteer opportunities, increasing core platform performance and feature delivery speeds by 20%.",
      "Collaborated within an agile 5-person project team to synthesize frontend and backend data structures, reducing release lifecycle bottlenecks.",
      "Designed the user interface for seamless frontend-to-backend integration across core user flows.",
    ],
    skills: ["Full-Stack Development", "Software Development", "UI Design", "Agile Collaboration"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "docpilot",
    title: "DocPilot",
    subtitle: "Enterprise Document Q&A Service & Evaluation Harness",
    period: "2026",
    status: "Open Source · Public Repo",
    repoUrl: "https://github.com/uaich/docpilot",
    metrics: ["69-Case × 7-Config Eval", "98.5% Test Coverage", "Zero-Key Offline Mode"],
    summary:
      "Production-oriented RAG service answering operational logistics questions over messy multi-format corpora (scanned OCR PDFs, DOCX tables, Markdown runbooks, CSV rate cards) with inline citations and prompt-injection defense.",
    architectureHighlights: [
      "Hybrid retrieval combining FAISS dense vector search with code-aware BM25Okapi and Reciprocal Rank Fusion (RRF) + CrossFeatureReranker.",
      "Automatic VersionConflict resolution prioritizing the newest effective_date and version while flagging superseded SOP rates.",
      "Defense-in-depth prompt-injection scanner, <untrusted_document> prompt isolation, and calibrated low-confidence abstention (< 0.28).",
      "FastAPI (/ingest, /ask, /health), strict mypy typing, structured JSON telemetry, and pluggable Mock / OpenAI / Gemini LLM backends.",
    ],
    stack: ["Python", "FastAPI", "FAISS", "BM25", "Pydantic v2", "Docker", "pytest"],
    featuredLabMode: "rag",
  },
  {
    id: "moim",
    title: "MOIM",
    subtitle: "University Community, Maps & 3D Carpool Platform",
    period: "Nov 2025 – Present",
    status: "Full-Stack Startup Build",
    metrics: ["3D Interactive Car Seats", "Supabase RLS Auth", "Google Maps Explorer"],
    summary:
      "Full-stack campus community platform uniting event discovery, group discussions, geospatial pickup/dropoff routing, and interactive Three.js 3D carpool seat selection.",
    architectureHighlights: [
      "Interactive Three.js 3D vehicle silhouettes (Hatchback, Sedan, SUV, Minivan) with raycasted seat picking, X-Ray toggle, and 2D fallback.",
      "Next.js 16 App Router frontend backed by Zod-validated API routes and dual MoimRepository (Supabase PostgreSQL + InMemory CI mode).",
      "Google Maps Explorer with route polylines, LocationPicker pins, and calibrated SVG coordinate fallback.",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "Three.js", "Supabase", "Express", "Google Maps"],
    featuredLabMode: "moim",
  },
  {
    id: "ai-eng-portfolio",
    title: "AI Engineering Portfolio",
    subtitle: "LLM Client Abstractions, Sampling & Token Systems",
    period: "2026",
    status: "Open Source · Public Repo",
    repoUrl: "https://github.com/uaich/ai-eng-portfolio",
    metrics: ["OpenAI + Ollama Parity", "Streaming & Sampling", "Pytest Verified"],
    summary:
      "Modular AI engineering codebase implementing provider-agnostic LLM completion and streaming pipelines across local Ollama models (llama3.2:3b) and hosted OpenAI-compatible APIs.",
    architectureHighlights: [
      "Unified configuration & client wrapper supporting zero-cost local inference via Ollama and cloud endpoints via environment overrides.",
      "Structured extraction, sampling parameter exploration, token management utilities, and deterministic fake test doubles.",
    ],
    stack: ["Python", "OpenAI SDK", "Ollama", "pytest", "uv"],
  },
  {
    id: "tuition-prediction",
    title: "Tuition Prediction App",
    subtitle: "Statistical Modeling & Cost-of-Living Regression",
    period: "May 2025",
    status: "Applied ML & Statistics",
    metrics: ["70%+ Prediction Accuracy", "High R² Determination"],
    summary:
      "Predictive analytics application estimating university tuition costs from regional housing expenses, cost-of-living indices, and socioeconomic predictors.",
    architectureHighlights: [
      "Feature correlation analysis and multivariate regression modeling demonstrating strong determination coefficients.",
      "Interactive exploratory data pipeline built with Python and Pandas.",
    ],
    stack: ["Python", "Pandas", "Scikit-learn", "PCA", "Statistics"],
    featuredLabMode: "pca",
  },
  {
    id: "stock-lstm",
    title: "Stock Market Prediction App",
    subtitle: "LSTM Time-Series Forecasting Capstone",
    period: "Aug 2023 – May 2024",
    status: "Mines Mentorship",
    metrics: ["LSTM Sequence Model", "100+ Audience Presentation"],
    summary:
      "Long Short-Term Memory neural network pipeline trained on historical market data with weekly technical documentation under Colorado School of Mines faculty mentorship.",
    architectureHighlights: [
      "Time-series sliding window preprocessing and sequence modeling across multi-ticker historical datasets.",
      "Presented empirical methodology and live model findings on stage to 100+ attendees.",
    ],
    stack: ["Python", "PyTorch", "LSTM", "NumPy", "Matplotlib"],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Core Languages",
    code: "LANG // 01",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "C", "SQL (PostgreSQL)", "R", "x86 Assembly"],
  },
  {
    category: "AI, ML & Data",
    code: "ML // 02",
    items: [
      "PyTorch",
      "LLaMA / Local LLMs",
      "RAG & Hybrid Search",
      "FAISS & BM25",
      "Scikit-learn",
      "PCA",
      "Pandas",
      "NumPy",
      "OpenCV",
      "Matplotlib",
      "Apache Spark",
      "Streamlit",
    ],
  },
  {
    category: "Full-Stack & 3D Web",
    code: "WEB // 03",
    items: ["React", "Next.js", "Three.js / WebGL", "Node.js", "Express.js", "FastAPI", "Tailwind CSS", "Material-UI", "JUnit"],
  },
  {
    category: "Cloud, Data & DevOps",
    code: "INFRA // 04",
    items: ["PostgreSQL", "Supabase", "Docker", "Kubernetes", "Git & GitHub", "Google Cloud Platform", "AWS", "NoSQL"],
  },
];
