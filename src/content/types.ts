export interface Building {
  name: string; place: string; client: string; storeys: number; basements: number;
  count: number; note: string; featured: boolean;
}
export interface Role { years: string; title: string; company: string; summary: string }
export interface Qualification { title: string; place: string; years: string }

export interface SiteContent {
  identity: { firstLine: string; secondLine: string; role: string; company: string; location: string; email: string; linkedin: string };
  hero: {
    statement: string; text: string; portrait: string; portraitAlt: string;
    primaryLabel: string; primaryLink: string; secondaryLabel: string; secondaryLink: string;
  };
  buildings: { heading: string; text: string; items: Building[] };
  about: { heading: string; photo: string; photoAlt: string; paragraphs: string[] };
  career: { heading: string; roles: Role[] };
  work: { heading: string; items: { title: string; text: string; photo: string; photoAlt: string }[] };
  register: { heading: string; text: string; groups: { client: string; projects: string[] }[] };
  people: { heading: string; text: string; linkLabel: string; link: string };
  community: { heading: string; text: string; photos: { photo: string; alt: string; caption: string }[] };
  credentials: { heading: string; education: Qualification[]; awards: Qualification[]; memberships: string[] };
  beyond: { heading: string; text: string; photo: string; photoAlt: string };
  contact: { heading: string; text: string; thanks: string };
  seo: { title: string; description: string; image: string; url: string };
  layout: { sections: { key: string; visible: boolean }[]; accent: string; startIn: string };
}
export type DocKey = keyof SiteContent;
