import type { SiteContent } from "./types";

/**
 * The site's starting content. The admin panel overrides it one document at a
 * time, and the site falls back to it whenever the database can't be reached.
 *
 * Sources: his CV (jobs, dates, projects, education, memberships), his public
 * LinkedIn page (Chairman's Award), the InCAP interview, and event screens
 * visible in his own photographs (LCB title, family run). See docs/CONTENT.md.
 */
export const defaults: SiteContent = {
  identity: {
    firstLine: "Abu Helal",
    secondLine: "Rashid Reza",
    role: "General Manager (Construction) and Project Director",
    company: "Edison Real Estate",
    location: "Dhaka, Bangladesh",
    email: "adit.eng@gmail.com",
    linkedin: "https://www.linkedin.com/in/abu-helal-rashid-reza-01062057/",
  },
  hero: {
    statement:
      "Civil engineer, project director and former chief operating officer. Seventeen years of getting buildings out of the ground in Bangladesh.",
    text: "He now runs construction at Edison Real Estate, where he directs 160 katha of condominiums at Uttara Diyabari and oversees 11 projects at Jolshiri.",
    portrait: "/images/reza-cutout.webp",
    portraitAlt: "Abu Helal Rashid Reza in a dark suit and glasses, arms folded",
    primaryLabel: "See the buildings",
    primaryLink: "#buildings",
    secondaryLabel: "Connect on LinkedIn",
    secondaryLink: "https://www.linkedin.com/in/abu-helal-rashid-reza-01062057/",
  },
  buildings: {
    heading: "Every building here is drawn to its real storey count",
    text: "These are buildings from his career whose heights are on record. Pick one to see where it stands and who it was built for.",
    items: [
      { name: "Army Officers' Club", place: "Dhaka Cantonment", client: "Bangladesh Army", storeys: 3, basements: 0, count: 1, note: "A multipurpose complex, delivered while he was chief operating officer of AWR Developments.", featured: false },
      { name: "Telecommunications facility", place: "Mirsharai Economic Zone, Chattogram", client: "BTCL, ICT Division", storeys: 4, basements: 0, count: 1, note: "A telecommunications building for the state telephone company.", featured: false },
      { name: "Khurushkul Ashrayan housing", place: "Cox's Bazar", client: "Bangladesh Army", storeys: 5, basements: 0, count: 5, note: "Five residential blocks in the Khurushkul Special Ashrayan Project.", featured: false },
      { name: "Dimla Government Girls' High School", place: "Dimla, Nilphamari", client: "Ministry of Education", storeys: 6, basements: 0, count: 1, note: "An academic building for a public girls' school.", featured: false },
      { name: "Shimanto Tower", place: "Pilkhana, Dhaka", client: "Border Guard Bangladesh", storeys: 10, basements: 0, count: 1, note: "A commercial building at the Border Guard headquarters.", featured: false },
      { name: "Simple Tree Anarkali", place: "Gulshan Avenue, Dhaka", client: "", storeys: 18, basements: 3, count: 1, note: "A LEED-certified commercial tower. He managed its construction as VOLUMEZERO's construction manager.", featured: true },
      { name: "Cox's Bazar residential towers", place: "Cox's Bazar", client: "Cox's Bazar Development Authority", storeys: 15, basements: 0, count: 4, note: "Four residential towers for the city's development authority.", featured: false },
      { name: "Fair-face concrete building", place: "Dhaka", client: "Apan Real Estate", storeys: 10, basements: 1, count: 1, note: "The concrete is the finish, so there is no plaster to hide a bad pour.", featured: false },
    ],
  },
  about: {
    heading: "From the site office to the head office, and back",
    photo: "/images/site-briefing.webp",
    photoAlt: "Reza listening at a full table of site engineers and supervisors",
    paragraphs: [
      "Reza trained as a civil engineer at BUET and started on site in 2009, completing two residential buildings in Baridhara. He then managed the construction of an 18-storey LEED-certified tower on Gulshan Avenue.",
      "In 2016 he moved to the operating side. He spent eight years as chief operating officer of AWR Developments, delivering homes, markets, cyclone shelters and military buildings across the country, and then took the same role at Rangs Properties.",
      "In 2025 he went back to building. At Edison Real Estate he runs construction and directs the Verona condominium project. He now brings both views to a site: how a floor gets cast, and what it does to the budget.",
    ],
  },
  career: {
    heading: "Career",
    roles: [
      { years: "2025 – now", title: "General Manager (Construction) and Project Director", company: "Edison Real Estate", summary: "Directs condominium projects covering 160 katha at Uttara Diyabari, including Verona. Oversees 11 projects at Jolshiri from planning to execution, and building projects across the Uttara zone." },
      { years: "2024 – 2025", title: "Chief Operating Officer", company: "Rangs Properties", summary: "Ran daily operations across supply chain, sales and marketing, and land and logistics. Led the company's move towards sustainable construction practices." },
      { years: "2016 – 2024", title: "Chief Operating Officer", company: "AWR Developments (BD)", summary: "Led residential projects in Gulshan, Bashundhara and Jolshiri, and public works in Dhaka, Chattogram, Sylhet and Cox's Bazar. Clients included the Bangladesh Army and Navy." },
      { years: "2013 – 2016", title: "Construction Manager", company: "VOLUMEZERO", summary: "Managed construction of Simple Tree Anarkali, an 18-storey LEED-certified tower with three basements, and oversaw structural work on the Shahjalal Islami Bank building on Gulshan Avenue." },
      { years: "2009 – 2013", title: "Senior Project Engineer", company: "Apan Builders", summary: "Planned, scheduled and costed projects in Dhaka, and completed two residential buildings in the Baridhara diplomatic zone." },
    ],
  },
  work: {
    heading: "What he does",
    items: [
      { title: "Directs sites", text: "Planning, scheduling, quality checks and safety on several projects at once, from the first drawing review to handover.", photo: "/images/verona-team.webp", photoAlt: "Reza with the Verona project team at night in front of the site hoarding" },
      { title: "Runs operations", text: "Budgets, contracts, procurement and land. Two spells as chief operating officer, with sales and finance as well as engineering.", photo: "/images/at-his-desk.webp", photoAlt: "Reza at his desk with drawings and a laptop" },
      { title: "Brings people up", text: "Coaching for project managers, engineers and site staff at work, and for students and young professionals outside it.", photo: "/images/mentoring.webp", photoAlt: "Reza talking with a circle of young professionals" },
    ],
  },
  register: {
    heading: "More of the record",
    text: "Other projects listed in his CV, grouped by who they were built for.",
    groups: [
      { client: "Private development", projects: ["Verona and other condominiums, Uttara Diyabari", "11 projects, Jolshiri", "Homes in Gulshan and Bashundhara", "Two homes, Baridhara diplomatic zone", "Shahjalal Islami Bank building, Gulshan Avenue"] },
      { client: "Armed forces", projects: ["Shaheed Col Nafiz Auditorium, Bogura", "Divisional headquarters and quarters, Barishal", "National Defence College extension, Mirpur", "BNS Sher-E-Bangla buildings, Patuakhali"] },
      { client: "Public services", projects: ["Modern market complex, Azimpur", "Head post office, Jashore", "Sub post office, Tejgaon", "Divisional hospital extension, Chattogram", "Three cadet houses, Sylhet Cadet College"] },
      { client: "Industry", projects: ["Factory and barracks, BEPZA Economic Zone", "Factory building, Mongla EPZ", "Factories, Mirsharai"] },
    ],
  },
  people: {
    heading: "Nobody was laid off in the pandemic, he told InCAP",
    text: "Reza was chief operating officer of AWR Developments at the time. In the interview he said the company also paid close to full salaries throughout, and he named Simon Sinek's Leaders Eat Last as the book that influenced him most.",
    linkLabel: "Read the InCAP interview",
    link: "https://theincap.com/dynamic-corporate-leader-abu-helal-rashid-reza/",
  },
  community: {
    heading: "Mentoring",
    text: "He is Assistant Director of the Mentor and Industry Connect team at LinkedIn Community Bangladesh, and a member of the PMI Bangladesh Chapter.",
    photos: [
      { photo: "/images/lcb-panel.webp", alt: "Reza speaking into a microphone on a three-person panel", caption: "On the panel at an LCB get-together" },
      { photo: "/images/pmi-speaking.webp", alt: "Reza standing in an audience, asking a question into a microphone", caption: "Speaking from the floor at a professional event" },
      { photo: "/images/lcb-award.webp", alt: "A group on stage in front of two panel posters, one holding a plaque", caption: "From Campus to Career, LCB's offline get-together" },
      { photo: "/images/lcb-honour.webp", alt: "Reza and three others on stage presenting a plaque", caption: "Presenting an award at an LCB event" },
      { photo: "/images/lcb-get-together.webp", alt: "A large group in front of a screen reading Offline Get-together 3.0", caption: "LCB Offline Get-together 3.0" },
    ],
  },
  credentials: {
    heading: "Qualifications",
    education: [
      { title: "Project Management Professional (PMP)", place: "Project Management Institute", years: "2026" },
      { title: "Executive MBA", place: "North South University", years: "2022 – 2024" },
      { title: "BSc in Civil Engineering", place: "BUET", years: "2003 – 2008" },
    ],
    awards: [{ title: "Chairman's Award", place: "Edison Real Estate", years: "2025" }],
    memberships: ["Institution of Engineers, Bangladesh", "PMI Bangladesh Chapter", "Leaders Forum Bangladesh", "BUET Graduates Club", "Club NotreDamians Bangladesh"],
  },
  beyond: {
    heading: "Off site, he runs",
    text: "He finished the 15 km Inspiring Bangladesh Family Run in 2026.",
    photo: "/images/family-run-finish.webp",
    photoAlt: "Reza in running kit with a finisher's medal, giving a victory sign",
  },
  contact: {
    heading: "Let's build something",
    text: "For project, partnership, speaking or mentoring enquiries, send a message here or connect on LinkedIn.",
    thanks: "Thank you. Your message has been saved and Reza will be able to read it.",
  },
  seo: {
    title: "Abu Helal Rashid Reza, PMP | Construction and Real Estate Leader",
    description:
      "Civil engineer and project director at Edison Real Estate, Dhaka. Former COO of Rangs Properties and AWR Developments. See the buildings he has delivered.",
    image: "/images/share.jpg",
    url: "",
  },
  layout: {
    sections: [
      { key: "buildings", visible: true },
      { key: "about", visible: true },
      { key: "work", visible: true },
      { key: "career", visible: true },
      { key: "register", visible: true },
      { key: "people", visible: true },
      { key: "community", visible: true },
      { key: "credentials", visible: true },
      { key: "beyond", visible: true },
      { key: "contact", visible: true },
    ],
    accent: "chalk",
    startIn: "day",
  },
};
