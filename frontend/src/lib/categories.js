import {
  Terminal, BrainCircuit, Cog, Briefcase, CandlestickChart, Stethoscope, Scale,
  BookOpenText, Megaphone, Palette, Leaf, Sigma, HeartHandshake, GraduationCap,
  ShieldCheck, Globe2, FlaskConical, Users,
} from 'lucide-react';

/**
 * The desktop "applications". Each one is a career field. An opportunity is
 * assigned to exactly one app by `categorize()` in ./opportunities.js, first
 * by title keywords (so e.g. "Mathcounts" lands in Math even though its stored
 * field is "STEM"), then by its stored `field`.
 *
 * `hue` drives the icon gradient and the accent used on cards in that field.
 */
export const CATEGORIES = [
  { slug: 'computer-science', shape: 'monitor', name: 'Computer Science', short: 'Code', full: 'Computer Science & Software Engineering', Icon: Terminal, from: '#475569', to: '#1e293b', glyph: '#bfdbfe', accent: '#475569', blurb: 'Coding programs, software internships, hackathons and computing olympiads.' },
  { slug: 'ai', shape: 'orb', name: 'AI & Machine Learning', short: 'AI Lab', full: 'Artificial Intelligence & Machine Learning', Icon: BrainCircuit, from: '#4f46e5', to: '#312e81', glyph: '#ffffff', accent: '#4338ca', blurb: 'Programs where you build, study, or research intelligent systems.' },
  { slug: 'engineering', shape: 'box', name: 'Engineering', short: 'Engineer', full: 'Engineering', Icon: Cog, from: '#2563eb', to: '#1d4ed8', glyph: '#ffffff', accent: '#2563eb', blurb: 'Aerospace, robotics, mechanical and electrical engineering opportunities.' },
  { slug: 'business', shape: 'folder', name: 'Business', short: 'Business', full: 'Business & Entrepreneurship', Icon: Briefcase, from: '#1e3a8a', to: '#0f2257', glyph: '#ffffff', accent: '#1e40af', blurb: 'Consulting, entrepreneurship, corporate programs and business clubs.' },
  { slug: 'finance', shape: 'doc', name: 'Finance', short: 'Finance', full: 'Finance & Economics', Icon: CandlestickChart, from: '#2563eb', to: '#1d4ed8', glyph: '#ffffff', accent: '#2563eb', blurb: 'Banking, investing, accounting and economics programs.' },
  { slug: 'medicine', shape: 'orb', name: 'Medicine', short: 'Medicine', full: 'Healthcare & Medicine', Icon: Stethoscope, from: '#3b82f6', to: '#1e40af', glyph: '#ffffff', accent: '#1d4ed8', blurb: 'Hospital research, public health, and pre-med programs.' },
  { slug: 'law', shape: 'book', name: 'Law & Government', short: 'Law', full: 'Law & Government', Icon: Scale, from: '#1e3a8a', to: '#0f2257', glyph: '#ffffff', accent: '#1e40af', blurb: 'Legal advocacy, mock trial, and government internships.' },
  { slug: 'research', shape: 'book', name: 'Research & Academia', short: 'Research', full: 'Research & Academia', Icon: BookOpenText, from: '#4f46e5', to: '#312e81', glyph: '#ffffff', accent: '#4338ca', blurb: 'Pre-college programs, academic research, and scholar programs.' },
  { slug: 'communications', shape: 'orb', name: 'Media & Comms', short: 'Media', full: 'Marketing & Communications', Icon: Megaphone, from: '#3b82f6', to: '#1e40af', glyph: '#ffffff', accent: '#1d4ed8', blurb: 'Journalism, reporting, science writing and media programs.' },
  { slug: 'design', shape: 'box', name: 'Design & Arts', short: 'Studio', full: 'Design & Creative Arts', Icon: Palette, from: '#4f46e5', to: '#312e81', glyph: '#ffffff', accent: '#4338ca', blurb: 'Museums, film, music, fashion and visual design.' },
  { slug: 'environment', shape: 'orb', name: 'Environment', short: 'Earth', full: 'Environmental Science & Sustainability', Icon: Leaf, from: '#2563eb', to: '#1d4ed8', glyph: '#ffffff', accent: '#2563eb', blurb: 'Conservation, climate, and sustainability programs.' },
  { slug: 'math-data', shape: 'doc', name: 'Math & Data', short: 'Math', full: 'Mathematics & Data Science', Icon: Sigma, from: '#1e3a8a', to: '#0f2257', glyph: '#ffffff', accent: '#1e40af', blurb: 'Math competitions, quantitative programs, and data science.' },
  { slug: 'psychology', shape: 'orb', name: 'Psychology', short: 'Psych', full: 'Psychology & Social Sciences', Icon: HeartHandshake, from: '#4f46e5', to: '#312e81', glyph: '#ffffff', accent: '#4338ca', blurb: 'Psychology, sociology, and social science research.' },
  { slug: 'education', shape: 'folder', name: 'Education', short: 'Teach', full: 'Education & Teaching', Icon: GraduationCap, from: '#3b82f6', to: '#1e40af', glyph: '#ffffff', accent: '#1d4ed8', blurb: 'Teaching, tutoring, and learning programs.' },
  { slug: 'cybersecurity', shape: 'shield', name: 'Cybersecurity', short: 'Cyber', full: 'Cybersecurity', Icon: ShieldCheck, from: '#475569', to: '#1e293b', glyph: '#bfdbfe', accent: '#475569', blurb: 'Security research, capture-the-flag, and defense programs.' },
  { slug: 'policy', shape: 'orb', name: 'Policy & Global', short: 'Policy', full: 'Public Policy & International Relations', Icon: Globe2, from: '#1e3a8a', to: '#0f2257', glyph: '#ffffff', accent: '#1e40af', blurb: 'Think tanks, international organizations, debate and Model UN.' },
  { slug: 'science', shape: 'box', name: 'Natural Sciences', short: 'Science', full: 'Natural Sciences & STEM', Icon: FlaskConical, from: '#2563eb', to: '#1d4ed8', glyph: '#ffffff', accent: '#2563eb', blurb: 'National labs, museums, aquariums, and science olympiads.' },
  { slug: 'leadership', shape: 'folder', name: 'Leadership & Service', short: 'Lead', full: 'Leadership & Community Service', Icon: Users, from: '#3b82f6', to: '#1e40af', glyph: '#ffffff', accent: '#1d4ed8', blurb: 'Leadership forums, service corps, and youth leadership awards.' },
];

export const CATEGORY_BY_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

/** Stored `field` → app slug. */
export const FIELD_TO_CATEGORY = {
  CS: 'computer-science',
  Tech: 'computer-science',
  AI: 'ai',
  Engineering: 'engineering',
  Business: 'business',
  'Leadership/Business': 'leadership',
  'Community Service': 'leadership',
  Finance: 'finance',
  Medicine: 'medicine',
  Healthcare: 'medicine',
  Law: 'law',
  Research: 'research',
  Journalism: 'communications',
  Design: 'design',
  Arts: 'design',
  Environment: 'environment',
  Education: 'education',
  Policy: 'policy',
  Science: 'science',
  STEM: 'science',
};

/** Title keyword rules, checked in order before the field map. */
export const KEYWORD_RULES = [
  [/cyber|infosec|capture the flag/i, 'cybersecurity'],
  [/psycholog|social science|sociolog/i, 'psychology'],
  [/\bmath|mathcounts|wolfram/i, 'math-data'],
  [/\bAI\b|machine learning|artificial intelligence/i, 'ai'],
  [/congressional internship|white house|state department|mock trial/i, 'law'],
];

export const categoryForLegacyField = (field) => FIELD_TO_CATEGORY[field] || null;
