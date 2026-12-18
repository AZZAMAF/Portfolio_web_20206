/* ============================================================
   SEED DATA (FR-26)
   This was src/data/content.js, the content source of the static
   site. Content now lives in Postgres and is edited in /admin;
   `npm run db:seed` imports this file into an empty database.

   Image fields are file names in ./assets. Lines marked "TODO"
   are placeholders: the seed skips them or saves the item as an
   unpublished draft, so they never reach the public site.
   ============================================================ */

const teachingPhoto = "teaching.png";
const mentoringPhoto = "mentoring.png";
const workshopPhoto = "workshop.png";

export const site = {
  name: "Abdullah Azzam Firdaus",
  shortName: "Azzam",
  lastName: "Firdaus",
  logoText: "AAF",
  heroBadge: { years: "3 Years", label: "Experience" },
  heroTagline: "Web developer and visual designer. I turn Figma designs into clean, responsive React interfaces.",
  cvFile: "cv.pdf",
  heroPhoto: "hero-photo.png",
  heroPhotoAlt: "Portrait of Abdullah Azzam Firdaus",
};

export const navItems = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Service", href: "#service" },
  { label: "Project", href: "#project" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const marqueeItems = ["WEB DEV", "WEB DESIGN", "UI/UX", "DEPLOYMENT"];

export const about = {
  title: "About",
  text: "I'm Abdullah Azzam Firdaus, a web developer and visual designer from Serang. I turn ideas into clean, responsive interfaces, from Figma designs to working code in React, with a focus on usability and consistent visual storytelling.",
  skills: [
    "Figma",
    "UI/UX",
    "HTML5",
    "CSS3",
    "JavaScript (ES6+)",
    "React.js",
    "Git & GitHub",
  ],
};

export const services = [
  {
    number: "01",
    title: "Design",
    text: "UI/UX, posters, and social media visuals built in Figma, from typography and auto layout to components and variants. Designed the Petingemil brand interface.",
  },
  {
    number: "02",
    title: "Frontend",
    text: "Responsive interfaces with HTML5, CSS3, JavaScript (ES6+), and React.js, turning Figma designs into clean, mobile-first pages.",
  },
  {
    number: "03",
    title: "Coaching",
    text: "Taught Design Fundamentals at SMP IT Darajatul Ashfad, mentored students on app interfaces, and ran a one-week UI/UX and front-end workshop.",
  },
];

// Certificates. The first four come with azzam's certificate files and are
// published; the rest are from the "Sertifikasi" list in the Figma file and
// stay drafts until an image is uploaded in the admin.
// The seed adds any certificate whose title is not in the database yet.
export const certificates = [
  {
    title: "IBM SkillsBuild National Hackathon 2026",
    issuer: "Hacktiv8 x IBM SkillsBuild",
    year: "2026",
    image: "certificates/ibm-hackathon-2026.jpg",
    alt: "Certificate of Participation, IBM SkillsBuild National Hackathon 2026, awarded to Abdullah Azzam Firdaus",
    link: "",
    published: true,
  },
  {
    title: "AI Agent for Programming",
    issuer: "IBM SkillsBuild University Education",
    year: "2026",
    image: "certificates/ibm-ai-agent-programming.jpg",
    alt: "Certificate of Accomplishment, IT - AI Agent for Programming, IBM SkillsBuild and Hacktiv8, awarded to Abdullah Azzam Firdaus",
    link: "",
    published: true,
  },
  {
    title: "OPSWAT Cybersecurity Fundamentals Associate",
    issuer: "OPSWAT Academy",
    year: "2026",
    image: "certificates/opswat-ocfa.jpg",
    alt: "OPSWAT Cybersecurity Fundamentals Associate (OCFA) certificate for Azzam Firdaus",
    link: "https://learn.opswatacademy.com/certificate/LF-TeXPL6Q",
    published: true,
  },
  {
    title: "Introduction to Critical Infrastructure Protection",
    issuer: "OPSWAT Academy",
    year: "2026",
    image: "certificates/opswat-icip.jpg",
    alt: "OPSWAT Introduction to Critical Infrastructure Protection (ICIP) certificate for Azzam Firdaus",
    link: "https://learn.opswatacademy.com/certificate/VJQFhQwZcw",
    published: true,
  },
  { title: "Foundations of User Experience (UX) Design", issuer: "Google", year: "", image: "", link: "", published: false },
  { title: "Start the UX Design Process: Empathize, Define & Ideate", issuer: "Google", year: "", image: "", link: "", published: false },
  { title: "UI/UX Design Mastery", issuer: "Skilvul", year: "", image: "", link: "", published: false },
  { title: "Google UX Design Professional Certificate", issuer: "Google", year: "", image: "", link: "", published: false },
  { title: "UI/UX Professional Academy", issuer: "Digital Talent Scholarship KOMINFO", year: "", image: "", link: "", published: false },
  { title: "Design Thinking", issuer: "IBM", year: "", image: "", link: "", published: false },
  { title: "TOEIC, score 805", issuer: "ETS", year: "", image: "", link: "", published: false },
];

export const experience = [
  {
    title: "Teaching",
    place: "Darojatul Ashfad Islamic Boarding School",
    date: "2022 - 2023",
    text: "Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Darojatul Ashfad Islamic Boarding School, and also teaching about UI/UX design.",
    image: teachingPhoto,
    highlights: [
      { label: "Program", value: "IDN Mengajar" },
      { label: "Taught", value: "UI/UX design" },
    ],
  },
  {
    title: "IDN Mengajar",
    place: "Fatonah Islamic Boarding School",
    date: "TODO",
    text: "Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Fatonah Islamic Boarding School, and also teaching about UI/UX design.",
    image: workshopPhoto,
    highlights: [
      { label: "My role", value: "Proposal, design & opening" },
      { label: "Taught", value: "UI/UX design" },
    ],
  },
  {
    title: "Al Hazen Academy",
    place: "Al Hazen Academy",
    date: "TODO",
    text: "I became a teacher for a course called Al Hazen Academy, which runs both online and offline classes.",
    image: mentoringPhoto,
    highlights: [
      { label: "Role", value: "Course teacher" },
      { label: "Format", value: "Online & offline classes" },
    ],
  },
  {
    title: "Social Media Manager and Designer",
    place: "PT Beonet",
    date: "TODO",
    text: "Managed content creation and visual branding to boost engagement and strengthen the company's online presence.",
    image: "",
    highlights: [
      { label: "Scope", value: "Content & visual branding" },
      { label: "Goal", value: "Engagement & online presence" },
    ],
  },
];

export const servicesSection = {
  seeMoreLabel: "See more",
  seeMoreHref: "#experience",
};

export const experienceSection = {
  label: "Career Path",
  title: "Experience",
  prevLabel: "Previous experience",
  nextLabel: "Next experience",
};

// Each project: `image` is a file in seed/assets or "" (a styled placeholder
// is shown until a real mockup is supplied). `link` is the live site and
// `repo` the source code; the card opens `link` first in a new tab.
// Projects marked `addIfMissing` are also added to an existing database on
// the next db:seed when no project has their slug yet.
export const projects = [
  {
    title: "Sushiman",
    category: "Landing Page",
    text: "A Japanese food delivery landing page built with HTML, CSS and JavaScript on Vite, with scroll animations from AOS. A bold split hero pairs a sushi illustration with a serif headline and clear order buttons.",
    image: "projects/sushiman.jpg",
    alt: "Sushiman landing page hero: chopsticks holding salmon nigiri on a red panel beside the headline Feel the taste of Japanese Food",
    link: "https://shushi-project-ma6u.netlify.app",
    repo: "https://github.com/AZZAMAF/Shushi-project",
    addIfMissing: true,
  },
  {
    title: "Retro TV Todo List",
    category: "Website",
    text: "A retro TV themed todo list built with React, Vite and Tailwind while learning React. Switch between Man and Woman themes, pick your mood, and enjoy a DVD-style loading screen.",
    image: "projects/retro-tv-todo.jpg",
    alt: "Retro TV Todo List in its Man theme (space background, red TV) and Woman theme (pink flowers, maroon TV)",
    link: "https://todolist-web-beutiful.netlify.app",
    repo: "https://github.com/AZZAMAF/my-todo-app",
    addIfMissing: true,
  },
  {
    title: "Peti Ngemil",
    category: "Web Design",
    text: "Brand interface for the Petingemil snack shop, designed in Figma with a reusable component library and consistent visual identity.",
    image: "",
    link: "",
  },
  {
    title: "E-Commerce",
    category: "Website",
    text: "Visual assets and a responsive front-end for an online store, built from Figma designs into clean, mobile-first pages.",
    image: "",
    link: "",
  },
];

export const portfolioSection = {
  titleLead: "Let's have a look at",
  titleAccent: "my portfolio",
  emptyText: "No projects in this category yet. Check back soon.",
  seeMoreLabel: "See more",
};

export const projectCategories = [
  "All",
  "Web Design",
  "Landing Page",
  "Poster",
  "Website",
];

export const contactSection = {
  titleLead: "Have an Awesome Project Idea?",
  titleAccent: "Let's Discuss",
  inputLabel: "Email address",
  inputPlaceholder: "Enter Email Address",
  submitLabel: "Send",
  sendingLabel: "Sending...",
  successText: "Thanks! I'll get back to you soon.",
  errorInvalid: "Please enter a valid email address.",
  errorFailed: "Something went wrong. Please email me directly.",
  // Paste a Formspree endpoint (https://formspree.io/f/xxxx) here to receive
  // submissions. While empty, Send opens the visitor's email app instead.
  formEndpoint: "",
  highlights: [
    { icon: "star", text: "Figma to React workflow" },
    { icon: "award", text: "Teaching and mentoring" },
    { icon: "shield", text: "Responsive, mobile-first" },
  ],
};

export const footer = {
  title: "Let's Connect",
  hireLabel: "Hire me",
  navTitle: "Navigation",
  contactTitle: "Contact",
  socialLabel: "Social links",
  socials: [
    { name: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/abdullah-azzam-firdaus-326447250/" },
    { name: "GitHub", icon: "github", href: "https://github.com/AZZAMAF" },
    { name: "WhatsApp", icon: "whatsapp", href: "https://wa.me/6281319329015" },
    { name: "Email", icon: "mail", href: "mailto:aafazzam@gmail.com" },
  ],
};

export const contact = {
  email: "aafazzam@gmail.com",
  phone: "+6281319329015",
  linkedin: "https://www.linkedin.com/in/abdullah-azzam-firdaus-326447250/",
  ctaTitle: "Looking for a Web Developer or Designer? Let's Discuss.",
  footerBio: "Web developer and visual designer from Serang, Indonesia. I turn Figma designs into clean, responsive React interfaces that are easy to use and easy to maintain.",
  copyright: "© 2026 Abdullah Azzam Firdaus. All rights reserved.",
};
