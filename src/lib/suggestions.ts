// Ideas shown under four boxes of the form. You can always type something else.
// Add or remove lines here to change the lists.

// Each company had a software or IT internship page for Malaysia when this list
// was made in December 2026. It does not mean that they are hiring today.
export const COMPANIES = [
  "Accenture",
  "AirAsia MOVE",
  "AMD",
  "Avanade",
  "Boostorder",
  "Bosch",
  "CelcomDigi",
  "Dassault Systèmes",
  "Deloitte",
  "Dex Labs",
  "DHL",
  "Experian",
  "Grab",
  "Guidewire",
  "Hiredly",
  "Hong Leong Bank",
  "Infineon",
  "Intel",
  "Keysight",
  "KPMG",
  "Mastercard",
  "Maxis",
  "Maybank",
  "Motorola Solutions",
  "PwC",
  "Shopee",
  "The Access Group",
  "WORQ",
  "Xenber",
];

export const POSITIONS = [
  "Software Engineering Intern",
  "Software Developer Intern",
  "Web Developer Intern",
  "Frontend Developer Intern",
  "Backend Developer Intern",
  "Full Stack Developer Intern",
  "Mobile Developer Intern",
  "AI Engineer Intern",
  "Data Analyst Intern",
  "Data Engineer Intern",
  "Cloud Engineer Intern",
  "DevOps Intern",
  "Cybersecurity Intern",
  "Embedded Software Intern",
  "Firmware Intern",
  "Quality Assurance (QA) Intern",
  "Business Analyst Intern",
  "UI/UX Design Intern",
  "Network Intern",
  "IT Support Intern",
  "IT Intern",
];

// Penang first, then the Klang Valley, then the other states.
export const LOCATIONS = [
  "Bayan Lepas, Penang",
  "Batu Kawan, Penang",
  "Bukit Mertajam, Penang",
  "George Town, Penang",
  "Perai, Penang",
  "Kuala Lumpur",
  "Cyberjaya, Selangor",
  "Petaling Jaya, Selangor",
  "Sepang, Selangor",
  "Shah Alam, Selangor",
  "Subang Jaya, Selangor",
  "Putrajaya",
  "Kulim, Kedah",
  "Alor Setar, Kedah",
  "Kangar, Perlis",
  "Ipoh, Perak",
  "Seremban, Negeri Sembilan",
  "Melaka City, Melaka",
  "Johor Bahru, Johor",
  "Iskandar Puteri, Johor",
  "Kuantan, Pahang",
  "Kuala Terengganu, Terengganu",
  "Kota Bharu, Kelantan",
  "Kota Kinabalu, Sabah",
  "Kuching, Sarawak",
  "Miri, Sarawak",
  "Labuan",
];

// Using the same words each time makes the "What works for me" page useful.
export const SOURCES = [
  "LinkedIn",
  "JobStreet",
  "Indeed",
  "Hiredly",
  "Glints",
  "MyNext",
  "MYFutureJobs",
  "Company website",
  "I emailed the company",
  "University",
  "Career fair",
  "Lecturer",
  "Friend or family",
  "Instagram",
  "Telegram",
];

// Keeps the ideas that contain every word typed, in any order.
export function matching(ideas: string[], typed: string): string[] {
  const words = typed.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return ideas.filter((idea) => words.every((word) => idea.toLowerCase().includes(word)));
}
