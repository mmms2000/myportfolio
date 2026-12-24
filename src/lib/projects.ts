export type Project = {
  id: number;
  title: string;
  description: string;
  image: string | null;
  tags: string[];
  demoUrl: string | null;
  githubUrl: string | null;
  private: boolean;
};

export type ProjectInput = Omit<Project, "id">;

// Seeds an empty database, and is what the site shows when DATABASE_URL isn't set.
export const SEED: ProjectInput[] = [
  {
    title: "PlusPresenter — 웹 프레젠테이션 송출 콘솔",
    description:
      "A browser-based console for running slides, scripture and media at live services and events. The audience and the stage each get their own output, PowerPoint and PDF files are converted in the browser without an upload, and a companion app for macOS and Windows sends the picture to OBS over the local network as NDI.",
    image: "/projects/pluspresenter.jpg",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "NDI", "Electron", "C++", "PDF.js"],
    demoUrl: "https://pluspresenter.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "MIMS — 선교사 통합 관리 시스템",
    description:
      "An internal system for a church in Korea that brings missionary administration and finance, previously kept in Excel, into one web application. It covers assignments, reviews, sabbaticals, travel requests, insurance, monthly finance and reports, and the dashboard lists what is due next. The screenshot shows sample data only.",
    image: "/projects/mims.jpg",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Cloudflare R2", "Zod", "ExcelJS", "Vitest"],
    demoUrl: null,
    githubUrl: null,
    private: true,
  },
  {
    title: "BMF Media Hub — 영상팀 협업 툴",
    description:
      "An invite-only workspace for a church media team's three sub-teams: projects, draft uploads with comments, final approval and original-file downloads. Permissions for admins, leads and members are enforced in the database with Row Level Security, and large video files go straight to Cloudflare R2.",
    image: "/projects/bmfmediahub.jpg",
    tags: ["Next.js", "TypeScript", "Supabase", "PostgreSQL (RLS)", "Realtime", "Cloudflare R2", "Vercel"],
    demoUrl: "https://bmfmediaflow.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "BMF Website — Busan Myanmar Fellowship",
    description:
      "The official site for a Myanmar community in Busan: a public site in English and Myanmar, a member area, a volunteer system, cell groups, and an admin CMS for news, events, sermons and the gallery.",
    image: "/projects/bmfweb.jpg",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Better Auth", "Drizzle", "Neon Postgres", "Cloudflare R2"],
    demoUrl: "https://busanmyanmarfellowship.com",
    githubUrl: null,
    private: true,
  },
  {
    title: "Marble Studio — 마블 룰렛",
    description:
      "A physics marble-race roulette for picking winners from up to 999 names or numbers across 10 courses. One simulation runs in a Web Worker, so the controller and a popup game screen on a second monitor, linked by BroadcastChannel, always agree on the winner. Includes an automatic slow-motion finish and CSV export of past results.",
    image: "/projects/marvelroulette.jpg",
    tags: ["TypeScript", "Vite", "Matter.js", "Web Worker", "BroadcastChannel"],
    demoUrl: "https://marvelroulette.vercel.app",
    githubUrl: "https://github.com/mmms2000/marvelroulette",
    private: false,
  },
  {
    title: "WIN ARENA — 학생 전용 SNS 챌린지 투표",
    description:
      "A one-person-one-ballot voting system for team video contests: students pick their favorite teams on mobile while admins upload rosters from Excel, manage team videos and watch live turnout. Concurrent submits are guarded so only one ballot ever lands.",
    image: "/projects/winarena.jpg",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "JWT (jose)", "Vercel"],
    demoUrl: "https://winkoreaarena.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "WIN TRANS — 실시간 다국어 자막 플랫폼",
    description:
      "One speaker talks in Korean; listeners read live subtitles in the language they choose. Streams 16kHz PCM to Google Speech-to-Text over WebSocket, translates once per language rather than per listener, and syncs PDF slides alongside the captions.",
    image: "/projects/wintrans.jpg",
    tags: ["Next.js", "TypeScript", "Node.js", "WebSocket", "Google STT", "Cloud Translation", "PDF.js"],
    demoUrl: "https://win-trans.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "WIN KOREA — 외국인 구직·상담 플랫폼",
    description:
      "A lead-funnel platform connecting foreign job seekers in Korea with consultants. Applicants submit a resume and inquiry, staff are assigned, and the case moves through chat consultation to completion. Multilingual by default.",
    image: "/projects/winkorea.jpg",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "React Query", "Zustand", "Spring Boot", "PostgreSQL", "Redis"],
    demoUrl: "https://winkorea.net",
    githubUrl: null,
    private: true,
  },
  {
    title: "WIN KOREA Visa — 비자 서류 준비 시스템",
    description:
      "An internal tool that collects international students' documents once, verifies them once, and reuses them everywhere — auto-filling the Korean immigration integrated application form (별지 제34호) as a print-ready PDF.",
    image: "/projects/winkoreavisa.jpg",
    tags: ["React", "Vite", "TypeScript", "Tailwind CSS", "Spring Boot", "Java 21", "PostgreSQL", "PDFBox"],
    demoUrl: "https://winkoreavisa.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "N.Bridge Center — 좌석·룸 예약 및 출입 관리",
    description:
      "A full-stack reservation and access system for a student support center in Busan. Students book seats or rooms on a live floor map and receive a digital door key over KakaoTalk; admins manage approvals, members, and visit statistics.",
    image: "/projects/nbridge.jpg",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "React Query", "Zustand", "Spring Boot", "PostgreSQL", "FCM", "i18n"],
    demoUrl: "https://nbridge.vercel.app",
    githubUrl: null,
    private: true,
  },
  {
    title: "Easy 통역 — 실시간 라이브 통역 서비스",
    description:
      "Real-time live interpretation for multilingual services. Listeners scan a QR code and hear their language instantly — no app, no login — across 76 languages, with seamless language switching mid-stream. Interpreters broadcast straight from the browser.",
    image: "/projects/easytongyeok.jpg",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "WebRTC", "Spring Boot", "PostgreSQL"],
    demoUrl: "https://easytongyeok.org",
    githubUrl: null,
    private: true,
  },
  {
    title: "Memory Mingle",
    description:
      "A shared photo album platform that allows close friends to create and share memorable moments together. I was responsible for developing the album group creation and display pages, as well as the search page.",
    image: "/projects/project1.jpg",
    tags: ["React", "styledComponent", "React-Router", "Recoil", "React-Query"],
    demoUrl: "https://github.com/MemoryMingle/FE.git",
    githubUrl: "https://github.com/MemoryMingle/FE.git",
    private: false,
  },
  {
    title: "Personal Portfolio Website",
    description:
      "A responsive and modern portfolio website built to showcase my projects, skills, and experience as a frontend developer. It features a dynamic theme toggle, smooth scroll animations, and reusable React components for scalability.",
    image: "/projects/project2.jpg",
    tags: ["React", "Tailwind CSS", "JavaScript", "Lucide-React", "Vercel"],
    demoUrl: "https://mosesmyatminshwe.vercel.app",
    githubUrl: null,
    private: false,
  },
  {
    title: "My Portfolio Website",
    description:
      "This site: a full-stack Next.js portfolio with a Postgres-backed project list and a password-protected /admin to add, edit, delete and reorder projects. AI agents move around the page and comment on it while you read.",
    image: "/projects/project3.jpg",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "REST API", "Vercel"],
    demoUrl: "https://mosesmyatminshwe-woad.vercel.app/",
    githubUrl: "https://github.com/mmms2000/myportfolio",
    private: false,
  },
];

type Parsed = { ok: true; value: ProjectInput } | { ok: false; error: string };

// http(s) only - anything else (javascript:, data:) in an href is an XSS hole
function link(v: unknown, field: string, allowPath = false): string | null {
  if (v == null || v === "") return null;
  if (typeof v !== "string") throw `${field} must be a string`;
  const s = v.trim();
  if (!s) return null;
  if (allowPath && s.startsWith("/") && !s.startsWith("//")) return s;
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    throw `${field} must be a full URL (https://...)`;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw `${field} must start with http:// or https://`;
  return s;
}

// Validates an untrusted request body into a ProjectInput.
export function parseProject(body: unknown): Parsed {
  try {
    if (!body || typeof body !== "object") throw "Body must be a JSON object";
    const b = body as Record<string, unknown>;

    const title = typeof b.title === "string" ? b.title.trim() : "";
    if (!title) throw "Title is required";
    if (title.length > 200) throw "Title is too long (200 max)";

    const description = typeof b.description === "string" ? b.description.trim() : "";
    if (description.length > 2000) throw "Description is too long (2000 max)";

    const rawTags = typeof b.tags === "string" ? b.tags.split(",") : b.tags ?? [];
    if (!Array.isArray(rawTags) || rawTags.some((t) => typeof t !== "string")) throw "Tags must be a list of strings";
    const tags = rawTags.map((t: string) => t.trim()).filter(Boolean);
    if (tags.length > 20 || tags.some((t) => t.length > 40)) throw "Up to 20 tags, 40 characters each";

    return {
      ok: true,
      value: {
        title,
        description,
        image: link(b.image, "Image", true),
        tags,
        demoUrl: link(b.demoUrl, "Site URL"),
        githubUrl: link(b.githubUrl, "GitHub URL"),
        private: b.private === true,
      },
    };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}
