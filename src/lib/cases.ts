import type { Project } from "./projects.ts";

export const KINDS = ["Platform", "Language", "Live event", "Operations", "Personal"] as const;

// What the detail pages add to a project. Title, description, tags, links and
// image always come from the database, so /admin edits keep working.
// Everything here was checked against the project's repo or its live page:
// dates are commit dates, numbers are product facts, never usage claims.
export type Case = {
  slug: string;
  kind: (typeof KINDS)[number];
  start: string; // first commit, YYYY-MM-DD
  accent: string;
  role: string;
  lead: string;
  needs: string;
  steps: [title: string, text: string][];
  log: [date: string, text: string][];
  facts: [n: number, suffix: string, label: string][];
};

// Keyed by image file name: titles are editable, screenshots rarely change.
export const CASES: Record<string, Case> = {
  pluspresenter: {
    slug: "pluspresenter",
    kind: "Live event",
    start: "2026-10-23",
    accent: "var(--violet)",
    role: "Solo developer",
    lead: "A presentation console for live services and events, operated from the browser.",
    needs: "The operator has to see what is live and what comes next, while the audience and the people on stage each need a different picture from the same slide.",
    steps: [
      ["Separate audience and stage outputs", "The audience sees the slide. The stage display can add the next lines, notes, a timer and messages from the operator."],
      ["Video output without screen sharing", "A companion app for macOS and Windows renders each output itself and sends it to OBS over the local network as NDI."],
      ["Files stay on the computer", "PowerPoint and PDF files are converted in the browser. Presentations and media are kept locally, and only settings sync with the account."],
    ],
    log: [
      ["2026-10-23", "First release: console, slide editor and reusable themes"],
      ["2026-10-24", "NDI outputs and a Burmese Bible beside the Korean one"],
      ["2026-10-26", "Stage layout editor and automatic saving to a local folder"],
      ["2026-11-07", "Windows installer for the companion app"],
      ["2026-11-11", "Member accounts with synchronized settings"],
      ["2026-11-13", "PowerPoint and PDF import"],
      ["2026-12-19", "Entrance and exit transitions for each object"],
    ],
    facts: [[2, "", "Bible translations, Burmese and Korean"], [300, "", "slides per imported file"], [2, "", "desktop platforms for NDI output"]],
  },
  mims: {
    slug: "mims",
    kind: "Operations",
    start: "2026-10-22",
    accent: "var(--mint)",
    role: "Main developer",
    lead: "One system for missionary administration and finance, built to replace separate Excel files.",
    needs: "Staff need to know what is due next, see how a record looked on any past date, and give each role access only to the information it needs.",
    steps: [
      ["History instead of overwriting", "Assignments, locations and support are stored with their dates, so a report can show the situation on any chosen day."],
      ["Deadlines on one dashboard", "Ending assignments, reviews, sabbaticals, returns and insurance are collected in one place and sorted by the days left."],
      ["A checked move from Excel", "Existing records are imported from a standard workbook. Every row is validated and previewed before anything is saved."],
    ],
    log: [
      ["2026-10-22", "Project started with shared development rules"],
      ["2026-11-12", "Data model, calculation rules, API and sign-in"],
      ["2026-12-03", "Missionary list, search and detail screens"],
      ["2026-12-21", "Administration and finance modules connected"],
      ["2026-12-23", "Reports by reference date, advanced search and Excel export"],
      ["2026-12-24", "Monthly finance, deadline dashboard and a new interface"],
    ],
    facts: [[7, "", "user roles with separate permissions"], [12, "", "task lists on the dashboard"], [4, "", "deadline ranges, from 30 to 365 days"]],
  },
  bmfmediahub: {
    slug: "bmf-media-hub",
    kind: "Operations",
    start: "2026-11-04",
    accent: "var(--coral)",
    role: "Solo developer",
    lead: "A private workspace where three video teams review and approve their work.",
    needs: "Large video drafts, feedback tied to each review, and a final approval limited to the right people, all inside an invite-only workspace.",
    steps: [
      ["Access control in the database", "Row Level Security separates what admins, leads and members can see and do, and a test suite checks those rules."],
      ["Direct uploads for large video", "Files of up to 5 GB go from the browser straight to private storage. Preview copies are removed after 30 days."],
      ["A mobile review experience", "A bottom tab bar, 44px touch targets and a player-first review screen make approvals practical on a phone."],
    ],
    log: [
      ["2026-11-04", "First release: projects, reviews and private file storage"],
      ["2026-11-19", "Mobile layout, English and Korean interface, faster loading"],
      ["2026-11-26", "Saved comments for quicker reviews"],
      ["2026-12-02", "Password reset that works across devices"],
    ],
    facts: [[3, "", "roles, enforced in the database"], [5, " GB", "maximum upload size"], [30, " days", "preview retention"]],
  },
  bmfweb: {
    slug: "bmf-website",
    kind: "Platform",
    start: "2026-11-17",
    accent: "var(--amber)",
    role: "Solo developer",
    lead: "A community website with membership, volunteering and content management built in.",
    needs: "One site for three audiences: visitors looking for service times and sermons, members managing their groups, and leaders running their own teams, in three languages.",
    steps: [
      ["Role-based areas", "Guests, members and ministry leaders each get their own view. Leaders review applications for their own team only."],
      ["Automated content", "Sermons are pulled from YouTube playlists, and the gallery syncs photos from the community's Facebook page every day."],
      ["Translation management", "English, Korean and Myanmar text is edited in the admin panel, with no code change."],
    ],
    log: [
      ["2026-11-17", "First release: public site, accounts, volunteer system and admin"],
      ["2026-11-18", "Three languages, sermon playlists and Facebook gallery sync"],
      ["2026-12-21", "Cached public pages to reduce database load"],
    ],
    facts: [[3, "", "languages"], [6, "", "access levels, from guest to super admin"], [10, "", "cell groups set up"]],
  },
  marvelroulette: {
    slug: "marble-studio",
    kind: "Live event",
    start: "2026-12-09",
    accent: "var(--violet)",
    role: "Solo developer",
    lead: "A physics-based prize draw that runs as a live race for an audience.",
    needs: "A draw decided by real physics, readable with hundreds of marbles, and showing the same winner on every screen.",
    steps: [
      ["Results decided by physics", "Marbles collide, bounce and race. The winner is the first to cross the finish line, never chosen in advance."],
      ["Synchronized displays", "One simulation runs in a Web Worker and drives both the control window and the audience screens."],
      ["A broadcast-style finish", "The camera zooms in 3.4 times and the race slows down as the leader approaches the line."],
    ],
    log: [
      ["2026-12-09", "First release, followed by ten courses"],
      ["2026-12-10", "Dedicated audience display for a second monitor"],
      ["2026-12-13", "Clean video output for ProPresenter"],
    ],
    facts: [[999, "", "marbles in one race"], [10, "", "courses"], [1000, "", "results stored, with CSV export"]],
  },
  winarena: {
    slug: "win-arena",
    kind: "Live event",
    start: "2026-09-18",
    accent: "var(--pink)",
    role: "Solo developer",
    lead: "Mobile voting for team video contests, limited to one ballot per student.",
    needs: "Students vote from their phones, often at the same moment. Each ballot must count exactly once, and results must stay private until they are announced.",
    steps: [
      ["Duplicate votes blocked at every layer", "The interface, the server and the database each enforce one ballot per person, tested with simultaneous submissions."],
      ["Roster import from Excel", "Admins upload an existing spreadsheet, review a preview with flagged errors, then confirm."],
      ["Video submission and approval", "Team leaders upload their entry, an admin approves it, and it plays inside the voting page."],
    ],
    log: [
      ["2026-09-18", "First release: rosters, team videos and voting"],
      ["2026-10-16", "Multiple contests, individual missions and configurable ballots"],
      ["2026-10-30", "Teacher accounts across several contests"],
    ],
    facts: [[1, "", "ballot per student"], [3, "", "choices per ballot, adjustable"], [4, "", "languages"]],
  },
  wintrans: {
    slug: "win-trans",
    kind: "Language",
    start: "2026-09-18",
    accent: "var(--sky)",
    role: "Main developer",
    lead: "Real-time multilingual captions for presentations and meetings, in the browser.",
    needs: "Captions have to keep pace with natural speech, recover from an unstable connection, and serve many languages without the cost rising with every listener.",
    steps: [
      ["Translation that scales by language", "Each language in use is translated once and shared with everyone reading it, so audience size does not add translation cost."],
      ["Continuous speech recognition", "Recognition streams have a time limit. A new one opens before the last one ends and picks up from the last confirmed sentence."],
      ["Recovery after a lost connection", "When a phone reconnects, it receives only the lines it missed."],
    ],
    log: [
      ["2026-09-18", "Development started"],
      ["2026-10-12", "PDF slides synchronized with the captions"],
      ["2026-11-24", "New landing page and a glossary for fixed terms"],
      ["2026-12-03", "Spoken translation alongside the captions"],
      ["2026-12-23", "Meeting mode: video, screen sharing and translated captions on one screen"],
    ],
    facts: [[215, "", "languages offered"], [6, " digits", "or a QR code to join"], [30, " lines", "recovered after a dropout"]],
  },
  winkorea: {
    slug: "win-korea",
    kind: "Platform",
    start: "2026-06-23",
    accent: "var(--mint)",
    role: "Solo developer",
    lead: "Study, work and visa support for international students and job seekers in Korea.",
    needs: "Visitors arrive with different goals and different languages. Each one needs a clear route to the right information or consultant, with their documents kept private.",
    steps: [
      ["A clear route for each goal", "Study, employment and visa services each have their own section, with universities, job openings and requirements."],
      ["Consultation built in", "Visitors can request a consultation from across the site and continue the conversation in chat."],
      ["Full content management", "Staff manage notices, activities, universities and résumés from the admin panel."],
    ],
    log: [
      ["2026-06-23", "First release, front end and back end"],
      ["2026-07-16", "Employment section: openings, visas and résumé registration"],
      ["2026-08-11", "Block editor for activity posts"],
      ["2026-09-08", "Email verification and password reset"],
      ["2026-11-18", "E-7 visa success stories on the home page"],
    ],
    facts: [[12, "", "partner universities listed"], [4, "", "services: study, jobs, K-content, business"], [350, "+", "commits"]],
  },
  winkoreavisa: {
    slug: "win-visa",
    kind: "Operations",
    start: "2026-08-18",
    accent: "var(--sky)",
    role: "Solo developer",
    lead: "Visa paperwork prepared from a single set of student details.",
    needs: "International students repeat the same details across many forms, and staff check them by hand. The system prepares and verifies the documents. Submission to immigration stays with the staff and the student.",
    steps: [
      ["Automated form filling", "One set of answers completes the official Korean application form and exports it as a print-ready PDF."],
      ["Passport verification with OCR", "Details read from the passport image are compared with what the student entered, and differences are flagged for staff."],
      ["Personal data protection", "Sensitive data is encrypted, masked in lists, and every staff access is logged."],
    ],
    log: [
      ["2026-08-18", "First release: form renderer, student intake and staff review"],
      ["2026-08-19", "Passport verification with OCR"],
      ["2026-08-20", "Document corrections by students"],
      ["2026-12-10", "Configurable department list for D-10 applications"],
    ],
    facts: [[34, "", "is the official form number it completes"], [3, "", "application types supported"], [440, "+", "commits"]],
  },
  nbridge: {
    slug: "n-bridge",
    kind: "Platform",
    start: "2026-05-07",
    accent: "var(--amber)",
    role: "Solo developer",
    lead: "Seat booking, approval and door access for a student center, in one system.",
    needs: "A student center in Busan needed booking, approval and entry to work as one process, for both Korean and international students.",
    steps: [
      ["Booking on a live floor plan", "Students reserve seats on a map of the actual space, alone or in a group. Admins edit the layout by drag and drop."],
      ["Digital keys over KakaoTalk", "An approved booking issues a temporary key for the smart lock and sends it to the guest's phone."],
      ["Operations in one dashboard", "Approvals, members and visit records are managed together, with Excel export."],
    ],
    log: [
      ["2026-05-07", "First release of the booking system"],
      ["2026-05-08", "Korean and English interface, push notifications"],
      ["2026-10-06", "Individual digital keys for every guest in a room booking"],
      ["2026-10-17", "Visit reports exported to Excel"],
      ["2026-11-11", "Instructor accounts and visitor keys"],
    ],
    facts: [[5, "", "people per group booking"], [14, " hours", "of daily opening, 08:00 to 22:00"], [2, "", "languages"]],
  },
  easytongyeok: {
    slug: "easy-tongyeok",
    kind: "Language",
    start: "2026-05-23",
    accent: "var(--violet)",
    role: "Solo developer",
    lead: "Real-time multilingual interpretation on the web, with no special equipment.",
    needs: "Live interpretation usually means booths, transmitters and receivers. Here, interpreters broadcast from a browser and listeners use their own phones, with no app or account.",
    steps: [
      ["Instant access by QR code", "Listeners scan a code, choose a language and hear the interpreter live on their phone."],
      ["Uninterrupted language switching", "Audio stays active while a listener moves to another language, including on iPhone."],
      ["Scheduling for organizers", "Admins open rooms for several languages at once, schedule them ahead, or repeat them weekly."],
    ],
    log: [
      ["2026-05-23", "First release, with organizations and departments"],
      ["2026-05-31", "Language switching during a live session"],
      ["2026-06-14", "Redesigned interpreter and listener screens"],
      ["2026-09-17", "Session analytics for organizers"],
      ["2026-11-21", "Improved interpretation audio quality"],
    ],
    facts: [[76, "", "languages"], [0, "", "apps to install"], [3, "", "admin levels"]],
  },
  project1: {
    slug: "memory-mingle",
    kind: "Platform",
    start: "2023-07-29",
    accent: "var(--pink)",
    role: "Front end, in a team",
    lead: "A private photo album platform for groups of friends.",
    needs: "Friends create a group, invite each other, and build a shared album that stays private to its members.",
    steps: [
      ["Album groups", "I built the pages for creating a group and browsing its albums."],
      ["Search", "I built the search page."],
      ["Team collaboration", "Four people contributed to the front end. 247 of the commits are mine."],
    ],
    log: [
      ["2023-07-29", "Repository created"],
      ["2023-09-27", "Last update"],
    ],
    facts: [[4, "", "front-end contributors"], [247, "", "commits by me"], [2, " months", "from first to last push"]],
  },
  project2: {
    slug: "first-portfolio",
    kind: "Personal",
    start: "2025-11-04",
    accent: "var(--amber)",
    role: "Solo developer",
    lead: "My first portfolio, designed and built in React.",
    needs: "A clear introduction, a place to present projects, and a simple way to get in touch.",
    steps: [
      ["Focused structure", "Home, projects, about and contact, each with one purpose."],
      ["Reusable components", "Built in React from small, shared components."],
      ["A foundation for the next version", "The site you are on now adds a database, an API and an admin panel."],
    ],
    log: [["2025-11-04", "Repository created"]],
    facts: [],
  },
  project3: {
    slug: "this-site",
    kind: "Personal",
    start: "2025-11-06",
    accent: "var(--acc)",
    role: "Solo developer",
    lead: "This website: a full-stack portfolio with its own content management.",
    needs: "A portfolio I can update without touching code, with an interface that shows how I approach interaction.",
    steps: [
      ["Content management", "Projects are stored in PostgreSQL and managed from a password-protected admin panel."],
      ["Interactive cursors", "Animated cursors select, mark and comment on the content as you scroll. They can be switched off in the header."],
      ["Lightweight motion", "Page transitions and drawing effects use CSS and a small amount of custom JavaScript, with one library for smooth scrolling."],
    ],
    log: [
      ["2025-11-06", "First version"],
      ["2025-12-02", "Contact form"],
      ["2026-09-14", "Four private projects added"],
      ["2026-12-01", "Rebuilt with Next.js and TypeScript, with an API and an admin panel"],
      ["2026-12-24", "New design, case studies and interactive cursors"],
    ],
    facts: [[7, "", "interactive cursors"], [1, "", "database table"], [1, "", "animation library, for scrolling"]],
  },
};

const fileOf = (p: Pick<Project, "image">) => p.image?.match(/([^/]+)\.\w+$/)?.[1] ?? "";
export const caseOf = (p: Pick<Project, "image">): Case | undefined => (Object.hasOwn(CASES, fileOf(p)) ? CASES[fileOf(p)] : undefined);
export const slugOf = (p: Pick<Project, "id" | "image">) => caseOf(p)?.slug ?? String(p.id);
export const yearOf = (p: Pick<Project, "image">) => caseOf(p)?.start.slice(0, 4);
// "WIN TRANS — 실시간 다국어 자막 플랫폼" -> ["WIN TRANS", "실시간 다국어 자막 플랫폼"]
export const nameOf = (p: Pick<Project, "title">) => p.title.split(" — ") as [string, string?];
export const firstSentence = (s: string) => s.split(/(?<=[.!?])\s/)[0];
// A link to a repository is not a live site.
export const isLive = (p: Pick<Project, "demoUrl">) => !!p.demoUrl && new URL(p.demoUrl).hostname !== "github.com";
export const month = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
