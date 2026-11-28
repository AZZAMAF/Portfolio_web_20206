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

// From the "Sertifikasi" list in the Figma file. Years and credential
// links are filled in from the admin.
export const certificates = [
  { title: "Foundations of User Experience (UX) Design", issuer: "Google", year: "", image: "", link: "" },
  { title: "Start the UX Design Process: Empathize, Define & Ideate", issuer: "Google", year: "", image: "", link: "" },
  { title: "UI/UX Design Mastery", issuer: "Skilvul", year: "", image: "", link: "" },
  { title: "Google UX Design Professional Certificate", issuer: "Google", year: "", image: "", link: "" },
  { title: "UI/UX Professional Academy", issuer: "Digital Talent Scholarship KOMINFO", year: "", image: "", link: "" },
  { title: "Design Thinking", issuer: "IBM", year: "", image: "", link: "" },
  { title: "TOEIC, score 805", issuer: "ETS", year: "", image: "", link: "" },
];

export const experience = [
  {
    title: "Teaching",
    place: "Darojatul Ashfad Islamic Boarding School",
    date: "2022 - 2023",
    text: "Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Darojatul Ashfad Islamic Boarding School, and also teaching about UI/UX design.",
    image: teachingPhoto,
  },
  {
    title: "IDN Mengajar",
    place: "Fatonah Islamic Boarding School",
    date: "TODO",
    text: "Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Fatonah Islamic Boarding School, and also teaching about UI/UX design.",
    image: workshopPhoto,
  },
  {
    title: "Al Hazen Academy",
    place: "Al Hazen Academy",
    date: "TODO",
    text: "I became a teacher for a course called Al Hazen Academy, which runs both online and offline classes.",
    image: mentoringPhoto,
  },
  {
    title: "Social Media Manager and Designer",
    place: "PT Beonet",
    date: "TODO",
    text: "Managed content creation and visual branding to boost engagement and strengthen the company's online presence.",
    image: "",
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

// Each project: `image` is an imported asset or "" (a styled placeholder is
// shown until a real mockup is supplied). `link` opens in a new tab.
export const projects = [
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
