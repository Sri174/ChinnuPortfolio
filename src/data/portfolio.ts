export interface Project {
  id: string;
  title: string;
  description: string;
  image?: string;
  technologies: string[];
  category: string;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  highlights?: string[];
  screenshots?: { image: string; caption: string }[];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface Certification {
  title: string;
  issuer: string;
}

export const profile = {
  name: "VEERACHINNU M",
  firstName: "Veerachinnu",
  title: "AI & Data Science Student",
  email: "veerachinnumanikandan1@gmail.com",
  phone: "+91 9159573303",
  location: "India",
  githubUrl: "https://github.com/Sri174",
  linkedinUrl: "https://www.linkedin.com/in/veerachinnu-manikandan-19a75826b/",
  twitterUrl: "https://twitter.com/VeerachinnuM",
  resumeUrl: "/Resume Chinnu.pdf",
  imageUrl: "/profile.png",
  roles: [
    "AI/ML Developer",
    "Generative AI Engineer",
    "Full Stack Developer",
    "AI Automation",
  ],
  about:
    "AI & ML Developer with strong expertise in Generative AI, Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), Python, React, and Full Stack Development. Experienced in designing and developing enterprise AI solutions, including ERP AI chatbots, intelligent inventory forecasting systems, document automation, and AI-powered SaaS applications.",
  achievement:
    'In June 2024, I earned recognition as a World Record Holder for participating in a 24-Hour Non-Stop Continuous Programming Codeathon organized by Suguna Innovation Institute named "Coderush" and certified by Kalam World Records (ISO 9001:2015).',
};

export const projects: Project[] = [
  {
    id: "reno-aura",
    title: "Reno AURA",
    description:
      "A retail ERP copilot that answers questions about sales and stock, forecasts demand, and helps teams decide what to reorder.",
    image: "/reno-aura-dashboards.png",
    technologies: ["React", "Vite", "Recharts", "Python", "FastAPI", "OpenAI API", "SQLGlot", "MySQL", "pandas", "DuckDB"],
    category: "AI/ML",
    featured: true,
    highlights: [
      "Built a streaming text-to-SQL assistant that resolves product and branch names, validates read-only queries with SQLGlot, and limits results to authorized branches.",
      "Developed demand forecasts and reorder plans that account for lead time and safety stock. Inventory views identify aging stock, estimate lost sales, and suggest transfers between warehouses and outlets.",
      "Built React dashboards for comparing sales and margins across branches, with Excel and PDF exports and scheduled email briefings.",
    ],
    screenshots: [
      { image: "/reno-aura-home.png", caption: "Workspace entry points for dashboards and chat" },
      { image: "/reno-aura-chat.png", caption: "Chat prompts for investigating slow-moving stock, pricing, and sales trends" },
      { image: "/reno-aura-dashboards.png", caption: "Dashboard directory for sales, margin, and stock analysis" },
    ],
  },
  {
    id: "p1",
    title: "Futureself AI",
    description:
      "Inspires students by visualizing their future selves in dream professions using Stable Diffusion xl. Dual journeys (ages 5–10 and 11–17) with a personality quiz, camera/upload input, and a personalized, shareable result card.",
    image: "/futureself.png",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Shadcn UI", "Genkit", "Stable Diffusion XL"],
    category: "AI/ML",
    githubUrl: "https://github.com/Sri174/FutureSelfaii.git",
    liveUrl: "https://mvafutureself.netlify.app/",
    featured: true,
  },
  {
    id: "p_invoice_json",
    title: "Invoice to JSON Converter",
    description:
      "Built an intelligent document processing system that automatically extracts invoice information and converts it into structured JSON format. Utilized OCR, NLP, and LLM-based extraction techniques to improve accuracy across multiple invoice formats.",
    image: "/invoice-to-json.png",
    technologies: ["Python", "OCR", "Transformers", "LLMs", "FastAPI", "MySQL"],
    category: "AI/ML",
    featured: true,
    liveUrl: "https://invoice-to-json-ai.onrender.com/",
  },
  {
    id: "p_ai_chatbot",
    title: "AI Chatbot for ERP",
    description:
      "Developed an AI-powered conversational assistant integrated with the ERP platform. Enabled users to retrieve reports, query business data, navigate ERP modules, and receive intelligent recommendations through natural language interactions.",
    image: "/chatbot.png",
    technologies: ["Python", "LLMs", "RAG", "Vector Database", "FastAPI", "RenoSQL Coder (Custom model)"],
    category: "AI/ML",
    featured: true,
  },
  {
    id: "p_url_pdf",
    title: "URL to PDF Application",
    description:
      "Developed a web application that converts website URLs into downloadable PDF documents while preserving layout, styling, and content structure. Designed for business reporting and document archival purposes.",
    image: "/url-to-pdf.png",
    technologies: ["Python", "FastAPI", "PDF Generation Libraries"],
    category: "Software / Web Development",
    featured: true,
  },
  {
    id: "p_crm",
    title: "CRM Application",
    description:
      "Developed a Customer Relationship Management system for managing customer interactions, sales pipelines, lead tracking, and business workflows. Focused on improving operational efficiency and user experience.",
    technologies: ["Python", "MySQL", "FastAPI"],
    category: "Software",
    featured: true,
  },
  {
    id: "p_erp",
    title: "ERP Management System",
    description:
      "Contributed to the development of a comprehensive ERP platform for managing inventory, sales, procurement, finance, and employee operations. Integrated AI-powered automation features into various modules.",
    technologies: ["React", "Python", "MySQL", "FastAPI", "XGBoost", "Linear regression"],
    category: "Software / Enterprise Solutions",
    featured: true,
  },
  {
    id: "p2",
    title: "Z7i Website Frontend",
    description:
      "Responsive, user‑friendly frontend for Z7i website with modern web practices and accessibility.",
    image: "/z7i.png",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    category: "Web Development",
    githubUrl: "https://bitbucket.org/z7i-web/frontend/src/main/",
    liveUrl: "https://z7i.in/",
    featured: true,
  },
  {
    id: "p4",
    title: "Dreamscape Room Builder AI",
    description:
      "AI-powered room builder frontend that uses machine learning to visualize and design interior spaces with intelligent suggestions and real-time preview capabilities.",
    image: "/dream.png",
    technologies: ["React", "TypeScript", "Tailwind CSS", "AI/ML", "Web Development"],
    category: "AI/ML",
    githubUrl: "https://github.com/Sri174/dreamscape-room-builder-ai.git",
    liveUrl: "https://dreamscape-room-builder-ai-rn7y.vercel.app/",
    featured: true,
  },
  {
    id: "p6",
    title: "Payroll Desktop App",
    description:
      "Payroll application built with Python (Tkinter) featuring employee management and report generation.",
    image: "/payroll.png",
    technologies: ["Python", "Tkinter"],
    category: "Software",
    githubUrl: "https://github.com/Sri174/PayrollMva.git",
    featured: false,
  },
  {
    id: "p7",
    title: "LMS Report Generator",
    description:
      "A complete report generation system for Learning Management Systems (LMS) that ingests Excel files, parses them into SQLite, applies business rules, and outputs payroll-ready analytics. Features include automated calculations, attendance summaries, detailed month-wise breakdowns, and CSV exports. Built with a Streamlit frontend for an intuitive experience.",
    image: "/Lms.png",
    technologies: ["Python", "Streamlit", "SQLite", "Pandas", "Openpyxl", "XlsxWriter"],
    category: "Software",
    githubUrl: "https://github.com/Sri174/LMS_Report_Generator",
    liveUrl: "https://lmsreportgenerator.streamlit.app/",
    featured: false,
  },
  {
    id: "p8",
    title: "Virtual AI Interior Designer",
    description:
      "Intelligent interior design assistant that uses artificial intelligence to provide personalized design recommendations and visualizations for your space.",
    image: "/VAII.png",
    technologies: ["React", "AI/ML", "Python", "Design"],
    category: "AI/ML",
    githubUrl: "https://github.com/Sri174/Virtual_AI_Interior.git",
    featured: false,
  },
];

export const skillGroups: Record<string, string[]> = {
  "AI & Data": [
    "Machine Learning",
    "Deep Learning",
    "Natural Language Processing (NLP)",
    "Large Language Models (LLMs)",
    "Generative AI",
    "Prompt Engineering",
    "Model Training",
    "Model Fine-Tuning",
    "OCR Systems",
    "RAG (Retrieval-Augmented Generation)",
    "OpenCV and Gen-AI APIs",
    "Data Analysis – Pandas, NumPy",
  ],
  Programming: ["Python", "JavaScript", "TypeScript", "Java", "C++", "SQL", "HTML", "CSS"],
  "Web Development": ["React.js", "MERN Stack", "HTML5", "CSS3", "Tailwind CSS"],
  "Backend & Frameworks": ["FastAPI", "Flask", "Django", "Node.js", "Streamlit", "REST APIs"],
  Databases: ["MySQL", "PostgreSQL", "SQLite", "MongoDB", "Firebase Firestore", "Vector Databases"],
  "Tools & Platforms": [
    "TensorFlow",
    "PyTorch",
    "Scikit-Learn",
    "Transformers",
    "OpenCV",
    "Stable Diffusion",
    "Gen-AI APIs",
    "NumPy",
    "Pandas",
    "Tableau",
    "Git",
    "GitHub",
    "Google Colab",
    "VS Code",
    "Figma",
    "Canva",
    "Microsoft Office",
    "XlsxWriter",
    "OpenPyXL",
    "MetaMask",
    "Antigravity",
  ],
  "Cloud & DevOps": [
    "Docker",
    "Oracle Cloud (OCI)",
    "Google Cloud – Vertex AI Prompt Design",
    "Google Generative AI",
    "IPFS",
  ],
  "Enterprise Solutions": [
    "ERP Systems",
    "CRM Development",
    "Business Process Automation",
    "Intelligent Document Processing",
    "Workflow Automation",
  ],
  "Blockchain & Web3": ["Solidity", "Hardhat", "Ethereum"],
  Deployment: ["Vercel", "Netlify", "Render", "Railway"],
  "OS / Platforms": ["Windows", "Ubuntu (Basic)", "Linux (Basic)"],
  "Soft Skills": [
    "Leadership & Team Management",
    "Problem Solving",
    "Public Speaking & Mentoring",
    "Communication & Collaboration",
    "Time Management",
    "Critical & Logical thinking",
    "Attention to Detail",
    "Creativity & Innovation",
  ],
};

/** Short labels used on the rotating 3D skill sphere. */
export const orbitSkills: string[] = [
  "Python",
  "TypeScript",
  "React",
  "FastAPI",
  "LLMs",
  "RAG",
  "Generative AI",
  "PyTorch",
  "TensorFlow",
  "OpenCV",
  "Transformers",
  "OCR",
  "Node.js",
  "MySQL",
  "PostgreSQL",
  "Vector DB",
  "Docker",
  "Git",
  "Java",
  "C++",
  "SQL",
  "Pandas",
  "NumPy",
  "Streamlit",
  "Django",
  "Tailwind",
  "MongoDB",
  "Prompt Eng.",
];

export const experiences: Experience[] = [
  {
    role: "AI & ML Developer",
    company: "Reno Infomatics Pvt. Ltd.",
    period: "Jul 2026 - Present",
    description:
      "AI & ML Developer with strong expertise in Generative AI, Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), Python, React, and Full Stack Development. Experienced in designing and developing enterprise AI solutions, including ERP AI chatbots, intelligent inventory forecasting systems, document automation, and AI-powered SaaS applications.",
  },
  {
    role: "AI/ML Developer Intern",
    company: "Reno Infomatics Pvt. Ltd.",
    period: "Dec 2025 – Jun 2026",
    description:
      "Developed and fine-tuned AI/ML models for enterprise ERP solutions.\nBuilt intelligent document processing systems for automated data extraction and validation.\nWorked on Invoice-to-JSON conversion pipelines using OCR, NLP, and Large Language Models.\nDesigned and trained custom machine learning models for structured data extraction from invoices and business documents.\nDeveloped AI-powered chatbot solutions integrated with ERP systems for automated user assistance and business process support.\nContributed to CRM and ERP application development by implementing AI-driven features and workflow automation.\nOptimized model performance through data preprocessing, feature engineering, evaluation, and continuous fine-tuning.\nCollaborated with cross-functional teams to deploy scalable AI solutions for real-world business operations.",
  },
  {
    role: "Technical Mentor",
    company: "Chronosphere, Burhanpur (Madhya Pradesh)",
    period: "Jul 2025 – Oct 2025",
    description:
      "Completed a 3-month Technical Internship as a Learning Management Engineer and Full-stack development team at Chronosphere, Burhanpur (Madhya Pradesh), gaining hands-on experience in managing, optimizing, and supporting learning management systems.",
  },
];

export const certifications: Certification[] = [
  { title: "Generative AI", issuer: "Microsoft" },
  { title: "Oracle Cloud Infrastructure Foundations", issuer: "Oracle" },
  { title: "Data Analyst (RSDCA)", issuer: "RSDCA" },
  { title: "Prompt Design in Vertex AI (Badge)", issuer: "Google Cloud" },
  { title: "Journey to Cloud: Envisioning Your Solution", issuer: "IBM SkillBuild" },
  { title: "Career Essentials in Generative AI", issuer: "Microsoft & LinkedIn" },
  { title: "Introduction to Agile Methodology", issuer: "Infosys Springboard" },
  { title: "Continuous Integration & Delivery (CI/CD) – DevOps", issuer: "Infosys Springboard" },
  { title: "MERN Stack", issuer: "Naan Mudhalvan" },
  { title: "Android App Development", issuer: "Naan Mudhalvan" },
];

export const navItems = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certificates" },
  { id: "contact", label: "Contact" },
];
