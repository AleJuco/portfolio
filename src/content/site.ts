// Everything personal on the site lives here (projects have their own file: projects.ts).
import { projects } from "./projects";

// Plain icons for small buttons. They map to Phosphor icons in src/components/ui/Icon.tsx.
export type IconName = "github" | "linkedin" | "eye" | "mail" | "doc" | "arrow-up" | "arrow-left"
  | "camera" | "upload" | "check" | "x" | "lock";

// Hand-drawn panda-style stickers for the menu and badges. Drawn in src/components/art/Sticker.tsx.
export type ArtName = "panda" | "folder" | "camera" | "tools" | "mail" | "mug" | "resume" | "driver";

export const site = {
  name: "Alejandro Imperial",
  role: "Engineering Undergraduate",

  // Hero background slideshow: put photos (jpg/png/webp/avif) in public/<folder>.
  // They play in filename order (name them 01.jpg, 02.jpg… to choose the order).
  // With no photos in the folder, a plain dark backdrop shows instead.
  slideshow: { folder: "hero", seconds: 7 },

  // Round buttons in the top-right corner.
  quickLinks: [
    { label: "About me", href: "https://www.linkedin.com/in/alejandrojucoimperial", icon: "linkedin" },
    { label: "GitHub", href: "https://github.com/AleJuco", icon: "github" },
    { label: "Resume", href: "/resume.pdf", icon: "doc" },
    ] satisfies { label: string; href: string; icon: IconName }[],

  // Right-hand menu. Each `id` must match a section below. `art` is the sticker shown next to it.
  sections: [
    { id: "about", label: "About", detail: "", art: "panda" },
    { id: "projects", label: "Projects", detail: ``, art: "folder" },
    { id: "skills", label: "Skills", detail: "", art: "tools" },
    { id: "contact", label: "Contact", detail: "", art: "mail" },
    { id: "photo-board", label: "Photo Board", detail: "", art: "camera" },
  ] satisfies { id: string; label: string; detail: string; art: ArtName }[],

  cta: { label: "Let's Go!", href: "#about" },

  about:
    "hi, i'm Alejandro, an Integrated Engineering undegrad at the University oF British Columbia",

  // Projects (and their pages) live in src/content/projects.ts.

  skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Node.js", "SQL", "Git", "Figma"],

  contact: { email: "imperial.alejandroj1@gmail.com", blurb: "pls hire me" },

  // Visitors snap a webcam photo; it shows once you approve it. Setup (storage + password) is in the README.
  photoBoard: {
    blurb: "Post yourself twin. I gotta approve it first though.",
    thanks: "Sent! It'll show up on the board once it's approved.",
  },
};
