import { Compass, Bookmark, Sparkles, Microscope, Trophy, UserRound, Handshake, Info, Award, GraduationCap } from 'lucide-react';

/*
 * System applications: pages of the site presented as apps. Used by the
 * taskbar, Start panel, top bar and mobile tab bar so navigation is defined
 * once. `auth: true` marks routes behind sign-in.
 */
export const SYSTEM_APPS = {
  discover: { id: 'discover', shape: 'orb', name: 'Discover', to: '/discover', Icon: Compass, from: '#2563eb', to2: '#1d4ed8', auth: true, desc: 'Browse every opportunity' },
  research: { id: 'research', shape: 'box', name: 'Research', to: '/discover?type=research', Icon: Microscope, from: '#4f46e5', to2: '#312e81', auth: true, desc: 'Labs & research programs' },
  competitions: { id: 'competitions', shape: 'shield', name: 'Competitions', to: '/discover?type=competition', Icon: Trophy, from: '#1e3a8a', to2: '#0f2257', auth: true, desc: 'Olympiads, challenges & hackathons' },
  fellowships: { id: 'fellowships', shape: 'orb', name: 'Fellowships', to: '/discover?type=fellowship', Icon: Award, from: '#4f46e5', to2: '#312e81', auth: true, desc: 'Fellowship programs' },
  scholarships: { id: 'scholarships', shape: 'book', name: 'Scholarships', to: '/discover?type=scholarship', Icon: GraduationCap, from: '#1e3a8a', to2: '#0f2257', auth: true, desc: 'Scholarship programs' },
  match: { id: 'match', shape: 'orb', name: 'Match', to: '/match', Icon: Sparkles, from: '#3b82f6', to2: '#1e40af', auth: true, desc: 'Get personalized picks' },
  saved: { id: 'saved', shape: 'doc', name: 'Saved', to: '/saved', Icon: Bookmark, from: '#2563eb', to2: '#1d4ed8', auth: true, desc: 'Your bookmarked opportunities' },
  account: { id: 'account', shape: 'orb', name: 'Account', to: '/account', Icon: UserRound, from: '#475569', to2: '#1e293b', auth: true, desc: 'Dashboard, profile & settings' },
  partners: { id: 'partners', shape: 'folder', name: 'Partners', to: '/partners', Icon: Handshake, from: '#3b82f6', to2: '#1e40af', desc: 'Our partner network' },
  about: { id: 'about', shape: 'doc', name: 'About', to: '/about', Icon: Info, from: '#475569', to2: '#1e293b', desc: 'Our mission & founder' },
};

export const TASKBAR_PINS = ['discover', 'research', 'competitions', 'match', 'saved', 'account'];
export const TOPBAR_LINKS = [
  { label: 'Discover', to: '/discover' },
  { label: 'Research', to: '/discover?type=research' },
  { label: 'Competitions', to: '/discover?type=competition' },
  { label: 'Match', to: '/match' },
  { label: 'Partners', to: '/partners' },
  { label: 'About', to: '/about' },
];
