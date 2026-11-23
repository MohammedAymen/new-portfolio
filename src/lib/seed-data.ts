/**
 * Seed data for Mohamed Ayman Salem's portfolio.
 *
 * All content is sourced from his verified CV (uploaded) and the master
 * prompt. Metrics and claims are taken from the CV; nothing is invented.
 * Numbers that could not be independently verified are omitted.
 *
 * The Personal AI Agent endpoint is the one documented in the master prompt:
 * https://mohamed10ayman24-personal-ai-agent.hf.space/ask
 */

import { stringifyArray } from "@/lib/api-helpers";

export const seedData = {
  profile: {
    id: "profile",
    name: "Mohamed Ayman Salem",
    title: "Software Engineer | Backend & AI Engineer",
    bio:
      "Software engineer with a Computer Science background and four years of competitive programming in C++. I build reliable backend systems and ship AI features that earn their place in production — RAG pipelines, LLM-based extraction and classification, multi-provider fallback, and automated evaluation. I have taken a client's AI platform from the first requirements call to a deployed service and led a 200+ student volunteer tech team.",
    heroHeadline: "Hello, I'm Mohamed Ayman Salem.",
    heroSubline:
      "I build software systems that solve real problems — from backend architectures and intelligent applications to AI-powered products. My focus is on writing practical, reliable software and turning complex ideas into working solutions.",
    email: "mohamed10ayman24@gmail.com",
    phone: "+20 01273670200",
    linkedin: "https://www.linkedin.com/in/mohamed-aymen-750236225",
    github: "https://github.com/MohammedAymen",
    portfolio: null,
    profileImage: null,
    location: "Port Said, Egypt — open to relocation",
    availability: "Open to new opportunities",
    resumeUrl: null,
    resumeLabel: "Mohamed_Ayman_Salem_CV.pdf",
  },
  settings: {
    id: "site",
    chatbotEnabled: true,
    chatbotEndpoint: "https://mohamed10ayman24-personal-ai-agent.hf.space/ask",
    chatbotWelcomeTitle: "Hi, I'm Mohamed's AI assistant",
    chatbotWelcomeBody:
      "Ask me anything about Mohamed's projects, skills, experience, or engineering decisions. I'm trained on his CV, GitHub, and LinkedIn.",
    suggestedQuestions: stringifyArray([
      "Tell me about Mohamed.",
      "What are his strongest software engineering skills?",
      "What backend projects has he built?",
      "Explain his RAG architecture.",
      "Tell me about CVMatch.",
      "What makes his projects technically interesting?",
      "What is his experience with FastAPI?",
      "Show me his GitHub projects.",
    ]),
    defaultTheme: "system",
    seoTitle: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    seoDescription:
      "Software Engineer building reliable backend systems, intelligent applications, and AI-powered products. Python, FastAPI, RAG, and production-grade deployments.",
    socialImage: null,
    footerText: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    githubUsername: "MohammedAymen",
  },
  projects: [
    {
      title: "CVMatch — AI Job Matcher",
      slug: "cvmatch",
      shortDescription:
        "End-to-end pipeline that parses a CV and GitHub repos, scrapes live job listings, filters by semantic similarity, and scores fit with a multi-provider LLM returning structured JSON.",
      detailedDescription:
        "CVMatch is an AI-powered job-matching system that ingests a candidate's CV and GitHub repositories into ChromaDB, scrapes live job listings with Playwright, filters them by embedding similarity, then scores each one with an LLM that returns a structured JSON verdict (score, decision, skill gaps with severity). Qualified matches sync to Notion. The system was built end-to-end with a RAG Triad evaluation harness — context relevance, groundedness, and answer relevance — measured by an LLM judge against a golden test set, run repeatedly to detect stability issues.",
      problem:
        "Manual job filtering is slow and inconsistent. A candidate wants a short, ranked list of roles they are genuinely qualified for, with the specific skill gaps they need to close.",
      solution:
        "A deterministic pipeline: parse → embed → scrape → filter → score → sync. Each step is observable and the LLM step returns structured JSON instead of free text so downstream logic can act on it.",
      features: stringifyArray([
        "CV + GitHub repositories parsed and embedded into ChromaDB",
        "Playwright-based live job scraping",
        "Embedding-similarity filtering with sentence-transformers",
        "LLM scoring returning structured JSON: score, decision, skill gaps with severity",
        "Qualified matches sync to Notion",
        "Multi-provider LLM fallback (Groq → Gemini → local Qwen via Ollama)",
        "Retries and cooldowns on provider failures",
        "RAG Triad evaluation with LLM judge and golden test set",
        "Stability testing through repeated runs",
      ]),
      architecture:
        "FastAPI service layered as: ingest → embed → retrieve → score → sync. ChromaDB is the vector store. The LLM layer is behind a provider abstraction with retries, cooldowns, and an /ai/stats endpoint exposing provider usage and failure state. loguru handles structured logging across the pipeline.",
      challenges:
        "The RAG Triad evaluation surfaced five real bugs — including retrieval silently dropping relevant evidence. The fix was hybrid dense + keyword retrieval, which restored coverage without inflating noise.",
      results:
        "5 retrieval/scoring bugs found and fixed through evaluation; hybrid dense + keyword retrieval deployed; provider usage and failure state observable through /ai/stats.",
      technologies: stringifyArray([
        "Python",
        "FastAPI",
        "ChromaDB",
        "sentence-transformers",
        "Groq",
        "Gemini",
        "Ollama",
        "Playwright",
        "PyMuPDF",
        "Notion API",
        "Docker",
        "pytest",
      ]),
      category: "AI / ML",
      status: "published",
      featured: true,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: null,
      githubUrl: "https://github.com/MohammedAymen/CVMATCH",
      docsUrl: null,
      order: 1,
    },
    {
      title: "Personal AI Assistant — RAG Chatbot",
      slug: "personal-ai-agent",
      shortDescription:
        "Multilingual (Arabic/English) RAG chatbot over CV, LinkedIn, and GitHub data, with per-session memory, IP rate limiting, and secure admin endpoints. Deployed via Docker to Hugging Face Spaces and embedded live in this portfolio.",
      detailedDescription:
        "A RAG-powered personal assistant that ingests professional information from a CV, LinkedIn, and GitHub into a FAISS vector store and answers visitor questions in Arabic or English. The assistant keeps per-session conversation memory, applies IP-based rate limiting, and exposes secure admin endpoints for reindexing and inspecting state. It is deployed via Docker with GitHub Actions CI/CD to Hugging Face Spaces, and is the same assistant that powers the chatbot widget in this portfolio.",
      problem:
        "Visitors to a portfolio want fast, specific answers about a candidate's background. A static page cannot answer nuanced questions; a scripted chatbot would be dishonest.",
      solution:
        "A real RAG backend that indexes the candidate's own professional content and answers grounded questions, with a transparent fallback when information is not in the index.",
      features: stringifyArray([
        "RAG pipeline over CV, LinkedIn, and GitHub content",
        "FAISS vector search",
        "Per-session conversation memory",
        "Multilingual (Arabic / English)",
        "IP-based rate limiting",
        "Secure admin endpoints",
        "Docker deployment",
        "GitHub Actions CI/CD",
        "Hugging Face Spaces hosting",
        "Embedded live in the portfolio as the chatbot widget",
      ]),
      architecture:
        "FastAPI service with a FAISS index, embedding step, and a retrieval-augmented prompt. The portfolio chatbot widget POSTs {question, session_id} to the /ask endpoint and receives {answer}. Session state is keyed by session_id.",
      challenges:
        "Keeping answers grounded in the indexed content rather than allowing the LLM to invent experience. The pipeline is constrained to retrieve before generate, and the prompt instructs the model to say when information is not available.",
      results: null,
      technologies: stringifyArray([
        "LangChain",
        "FastAPI",
        "Gemini API",
        "FAISS",
        "Docker",
        "GitHub Actions",
        "Hugging Face Spaces",
      ]),
      category: "AI / ML",
      status: "published",
      featured: true,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: "https://mohamed10ayman24-personal-ai-agent.hf.space",
      githubUrl: "https://github.com/MohammedAymen/personal-ai-agent",
      docsUrl: null,
      order: 2,
    },
    {
      title: "Smart Learning Platform — AI Service",
      slug: "smart-learning-platform",
      shortDescription:
        "Adaptive learning platform delivered as a freelance client project. FastAPI service with personalized learning paths, AI-generated MCQs, live coding assessment, and a context-aware AI tutor with multi-model fallback.",
      detailedDescription:
        "An AI-powered adaptive learning platform built as a freelance client project. Mohamed gathered requirements from the client, designed the AI service architecture in one week, and defined its API endpoints and data flow for the backend team (a backend developer, a UI/UX designer, and a Flutter developer). The service generates personalized learning paths, adaptive MCQs, runs live coding assessments via the Piston API, and routes each request through a context-aware AI tutor that picks the right tool for the job — with automated grading, retries, and multi-model fallback. Deployed to Railway and handed off to the client.",
      problem:
        "An education client needed adaptive, personalized learning at scale — paths that respond to a learner's progress, automatically graded coding assessments, and an AI tutor that knows which tool to call.",
      solution:
        "A FastAPI service exposing a clean API contract to the client's Flutter app. Each request is routed by the AI tutor to the appropriate tool (MCQ generator, coding runner, hint provider), with multi-model fallback so a single provider outage does not break the experience.",
      features: stringifyArray([
        "Personalized learning paths",
        "AI-generated adaptive MCQs",
        "Live coding assessment via Piston API",
        "Context-aware AI tutor with tool routing",
        "Automated grading",
        "Multi-language code evaluation",
        "Retry logic and multi-model fallback",
        "Gemini API integration",
        "Railway deployment",
      ]),
      architecture:
        "FastAPI service with tool-routed AI tutor: incoming requests are classified and dispatched to the right tool (MCQ generator, Piston code runner, hint provider). Multi-model fallback sits behind a provider abstraction. The backend team integrated the API with their Flutter app.",
      challenges:
        "Designing the API contract in one week so three other developers (backend, UI/UX, Flutter) could build in parallel against a stable interface. Multi-model fallback was added so provider outages did not take the platform down.",
      results: "Delivered to the client and deployed on Railway.",
      technologies: stringifyArray([
        "FastAPI",
        "Gemini API",
        "Piston API",
        "Railway",
        "Python",
        "REST APIs",
      ]),
      category: "Backend",
      status: "published",
      featured: true,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: null,
      githubUrl: "https://github.com/MohammedAymen/ai_service",
      docsUrl: null,
      order: 3,
    },
    {
      title: "iDemocracy — Blockchain Voting System",
      slug: "idemocracy-blockchain-voting",
      shortDescription:
        "Graduation project: blockchain-based voting with face recognition, anti-spoofing, and OCR-based ID verification. Services deployed to AWS EC2 behind a unified API.",
      detailedDescription:
        "A graduation project combining blockchain-based voting with identity verification. Voters are authenticated through face recognition with anti-spoofing, and their national ID is verified through a custom-trained Tesseract OCR model for Arabic ID numbers, cross-checked against a database. Verified votes are recorded on a blockchain ledger. The services were deployed to AWS EC2 behind a unified API.",
      problem:
        "Remote voting requires both identity assurance and tamper-evident record-keeping. A single missing piece — spoofing, ID forgery, or vote manipulation — breaks the whole system.",
      solution:
        "A layered pipeline: face recognition with anti-spoofing → OCR-based ID extraction with database cross-check → blockchain record. Each layer is independently verifiable, and the services sit behind a unified API on AWS EC2.",
      features: stringifyArray([
        "Blockchain-based vote records",
        "Face recognition with DeepFace",
        "Anti-spoofing for live presence",
        "OCR-based ID verification (custom-trained Tesseract for Arabic ID numbers)",
        "Database cross-checking",
        "AWS EC2 deployment behind a unified API",
      ]),
      architecture:
        "Three services behind a unified API gateway on AWS EC2: identity (face recognition + anti-spoofing), ID verification (custom Tesseract OCR + database cross-check), and the blockchain ledger. The services were composed into a single verification flow.",
      challenges:
        "Custom-training a Tesseract model to reliably read Arabic ID numbers from photos taken under varied lighting and angles, and combining anti-spoofing with face recognition so a photo of a photo would be rejected.",
      results: null,
      technologies: stringifyArray([
        "Python",
        "OpenCV",
        "Tesseract OCR",
        "DeepFace",
        "AWS EC2",
      ]),
      category: "Backend",
      status: "published",
      featured: false,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: null,
      githubUrl: "https://github.com/MohammedAymen/Matching-IDs",
      docsUrl: null,
      order: 4,
    },
    {
      title: "Skin Lesion Classification — MobileNetV3",
      slug: "skin-lesion-classification",
      shortDescription:
        "Deep learning classifier for 7 skin disease categories. Fine-tuned MobileNetV3Small on 7,000 images with class weights and AdamW, exported a ~4MB FP16 TFLite model.",
      detailedDescription:
        "A team project where Mohamed built the AI model while teammates built the app and backend. The model fine-tunes MobileNetV3Small on roughly 7,000 training images across 7 classes, using augmentation, class weights, AdamW, and early stopping. The final model was exported as a ~4 MB FP16 TFLite artifact for on-device deployment.",
      problem:
        "Skin lesion classification is hard because the dataset is class-imbalanced and the hardest classes (e.g., melanoma) are both the rarest and the most clinically important.",
      solution:
        "Class-weighted loss to rebalance learning, transfer learning from MobileNetV3Small for a small, deployable footprint, and per-class error analysis to understand where the model fails.",
      features: stringifyArray([
        "MobileNetV3Small fine-tuning",
        "7,000 training images across 7 classes",
        "Augmentation and class-weighted loss",
        "AdamW optimizer with early stopping",
        "Per-class error analysis",
        "FP16 TFLite export (~4 MB)",
      ]),
      architecture:
        "Transfer learning on MobileNetV3Small → augmented and class-weighted training → evaluation with macro F1 and per-class confusion → FP16 TFLite export for mobile inference.",
      challenges:
        "Melanoma was the hardest class (F1 0.53) because it is both visually similar to other classes and underrepresented in the data. Class weighting rebalanced the macro score but per-class analysis made the residual weakness explicit.",
      results:
        "81.6% test accuracy, macro F1 0.82, validation AUC 0.985, per-class error analysis (melanoma F1 0.53), ~4 MB FP16 TFLite model exported.",
      technologies: stringifyArray([
        "Python",
        "TensorFlow",
        "Keras",
        "MobileNetV3",
        "TensorFlow Lite",
      ]),
      category: "AI / ML",
      status: "published",
      featured: false,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: null,
      githubUrl: "https://github.com/MohammedAymen/skin-lesion-classification",
      docsUrl: null,
      order: 5,
    },
    {
      title: "Warrior AI Game",
      slug: "warrior-ai-game",
      shortDescription:
        "Interactive game featuring A* pathfinding, grid-based obstacle detection, real-time combat, and a scoring system.",
      detailedDescription:
        "An interactive game where an AI-controlled warrior navigates a grid world using A* pathfinding, avoids obstacles, and engages in real-time combat with a scoring system. Built as a focused exercise in classic game AI and algorithmic problem-solving rather than visual polish.",
      problem:
        "Demonstrate working knowledge of pathfinding and grid-based decision-making in a real-time loop, not just in a textbook.",
      solution:
        "A* with obstacle-aware grid cells, real-time combat resolution, and a scoring system that rewards efficient navigation.",
      features: stringifyArray([
        "A* pathfinding",
        "Grid-based obstacle detection",
        "Real-time combat",
        "Scoring system",
      ]),
      architecture:
        "Game loop with a pathfinding module (A* over a grid), an obstacle map, a combat resolver, and a scoring component.",
      challenges: null,
      results: null,
      technologies: stringifyArray(["Python", "Algorithms", "A* Pathfinding"]),
      category: "Other",
      status: "published",
      featured: false,
      coverImage: null,
      galleryImages: stringifyArray([]),
      videoUrls: stringifyArray([]),
      demoUrl: null,
      githubUrl: "https://github.com/MohammedAymen/Warrior-Game",
      docsUrl: null,
      order: 6,
    },
  ],
  skillCategories: [
    {
      name: "Software Engineering & Programming",
      icon: "code",
      order: 1,
      skills: stringifyArray(["Python", "C++", "OOP", "Data Structures", "Algorithms", "Problem Solving"]),
    },
    {
      name: "Backend Engineering",
      icon: "server",
      order: 2,
      skills: stringifyArray(["FastAPI", "Flask", "REST APIs", "Pydantic", "Async Programming", "Playwright"]),
    },
    {
      name: "AI & Generative AI",
      icon: "sparkles",
      order: 3,
      skills: stringifyArray([
        "LangChain",
        "RAG",
        "FAISS",
        "ChromaDB",
        "Sentence Transformers",
        "Gemini API",
        "Groq API",
        "Ollama",
        "LLM Fallback Systems",
      ]),
    },
    {
      name: "Machine Learning & Computer Vision",
      icon: "brain",
      order: 4,
      skills: stringifyArray(["TensorFlow", "Keras", "OpenCV", "DeepFace", "scikit-learn", "Pandas", "NumPy"]),
    },
    {
      name: "DevOps & Tools",
      icon: "settings",
      order: 5,
      skills: stringifyArray(["Docker", "AWS EC2", "Railway", "Git", "GitHub", "GitHub Actions", "Linux"]),
    },
  ],
  experiences: [
    {
      role: "AI Programming Instructor",
      organization: "iSchool — Digital Egypt Cubs Initiative (DECI)",
      period: "2026 — Present",
      current: true,
      description:
        "Teaching programming fundamentals to roughly 30 students across concurrent groups, introducing AI concepts and classification.",
      bullets: stringifyArray([
        "Teaching programming fundamentals across Levels 1 and 2",
        "Working with concurrent groups of approximately 30 students",
        "Designing practical programming exercises and learning activities",
        "Introducing AI concepts and classification",
      ]),
      order: 1,
    },
    {
      role: "Freelance AI / Backend Developer",
      organization: "Independent Client Project",
      period: "2025",
      current: false,
      description:
        "Gathered requirements, designed the AI service architecture in one week, and defined its API and data flow for the backend team. Built the service end-to-end and handed it off.",
      bullets: stringifyArray([
        "Gathered requirements from the client and defined the AI service architecture in one week",
        "Defined API endpoints and data flow for a backend developer, a UI/UX designer, and a Flutter developer",
        "Built the service (FastAPI, Gemini API, Piston API): learning paths, adaptive MCQs, live coding assessment, AI tutor",
        "Implemented automated grading, retry logic, and multi-model fallback",
        "Deployed to Railway and handed off to the client",
      ]),
      order: 2,
    },
    {
      role: "Data Science Intern",
      organization: "El Masriya Co.",
      period: "2023",
      current: false,
      description:
        "Structured summer internship focused on real-world datasets: data cleaning, feature engineering, EDA, visualization, and ML models.",
      bullets: stringifyArray([
        "Worked with real-world datasets",
        "Data cleaning and feature engineering",
        "Exploratory data analysis and visualization",
        "Built and evaluated ML models",
      ]),
      order: 3,
    },
  ],
  leadership: [
    {
      role: "Team Leader & Python/AI Instructor (Volunteer)",
      organization: "TROSC Student Team",
      period: "2022 — 2024",
      current: false,
      category: "leadership",
      description:
        "Led a 200+ student volunteer team across two consecutive seasons. Personally taught Python and AI, while coordinating instructors, assistant instructors, and mentors across the other technical tracks.",
      bullets: stringifyArray([
        "Led a 200+ student volunteer team across two consecutive seasons.",
        "Personally taught Python and AI to 50+ students.",
        "Organized technical bootcamps covering Python, AI, Flutter, Networking, Backend, and Frontend, coordinating instructors, assistant instructors, and mentors.",
        "Organized Circles for two consecutive years, inviting experienced industry professionals to share their knowledge with students.",
        "Organized a GitHub workshop.",
        "Organized an introductory AI session with an industry engineer, in collaboration with ITI.",
        "Organized a problem-solving competition with the ICPC team at Creativa.",
        "Created and organized Matatah Day, an original team-based competition involving IQ, programming, and problem-solving challenges, where teams solve tasks to discover subsequent locations.",
        "Organized welcome parties for new university students for two consecutive years.",
        "Organized the annual Ramadan GitHub programming challenge.",
        "Published daily technical articles to make technical learning more accessible.",
        "Coordinated collaborations with ITI and Creativa.",
        "Coordinated event cooperation with Techne Summit, including the team's participation in event organization.",
        "Collaborated with student communities including IEEE, Enactus, and ICPC across the Suez Canal region.",
      ]),
      videoUrl: null,
      galleryCategory: "trosc-leadership",
      order: 1,
    },
    {
      role: "3rd Place — Creativa Hackathon",
      organization: "Creativa Entrepreneurship Hackathon",
      period: "Awarded 3rd Place",
      current: false,
      category: "achievement",
      description:
        "Awarded third place in an entrepreneurship hackathon with the Shiftaya project.",
      bullets: stringifyArray([
        "Awarded third place in an entrepreneurship hackathon.",
        "Built and pitched the Shiftaya project.",
      ]),
      videoUrl: null,
      galleryCategory: "creativa-hackathon",
      order: 2,
    },
    {
      role: "GenZ Regional Competition — Bdaya Team",
      organization: "GenZ Competition (Regional Level)",
      period: "Participant",
      current: false,
      category: "achievement",
      description:
        "Participated in the GenZ competition at the regional level as part of the Bdaya team, which I founded.",
      bullets: stringifyArray([
        "Founded the Bdaya team.",
        "Participated in the GenZ competition at the regional level.",
      ]),
      videoUrl: null,
      galleryCategory: "genz-bdaya",
      order: 3,
    },
    {
      role: "Egyptian Collegiate Programming Contest (ECPC)",
      organization: "ECPC",
      period: "2021 — 2024",
      current: false,
      category: "competition",
      description:
        "Participated in ECPC for four consecutive years (2021–2024), building solid algorithms and problem-solving fundamentals through long-term competitive programming.",
      bullets: stringifyArray([
        "Participated in ECPC for four consecutive years (2021–2024).",
        "Built solid fundamentals in algorithms, data structures, and C++.",
        "Practiced team-based problem solving under time pressure.",
      ]),
      videoUrl: null,
      galleryCategory: "ecpc",
      order: 4,
    },
    {
      role: "Canal Channel TV Appearance",
      organization: "Canal Channel",
      period: "Media Appearance",
      current: false,
      category: "media",
      description:
        "Featured in a television interview discussing programming and technology.",
      bullets: stringifyArray([
        "Featured in a television interview on Canal Channel.",
        "Discussed programming and technology topics.",
      ]),
      videoUrl: null,
      galleryCategory: "tv-appearance",
      order: 5,
    },
  ],
  education: [
    {
      institution: "Suez Canal University — Faculty of Computers & Information",
      degree: "B.Sc. Computer Science",
      period: "2020 – 2024",
      grade: "Very Good",
      description: null,
      order: 1,
    },
  ],
  certifications: [
    {
      name: "Machine Learning Specialization",
      issuer: "DeepLearning.AI",
      date: null,
      url: null,
      order: 1,
    },
    {
      name: "Introduction to Git & GitHub",
      issuer: "Google",
      date: null,
      url: null,
      order: 2,
    },
    {
      name: "Get Started with Python",
      issuer: "Google",
      date: null,
      url: null,
      order: 3,
    },
  ],
};
