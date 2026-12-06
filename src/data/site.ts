// Site-wide navigation and footer links. Edit here; every page updates.

export type PageKey = 'home' | 'how' | 'about' | 'pricing' | 'principles' | 'guide' | 'blog' | 'careers';

export const mainNav: { href: string; label: string; key: PageKey }[] = [
  { href: '/how-it-works', label: 'How it works', key: 'how' },
  { href: '/about', label: 'About', key: 'about' },
  { href: '/pricing', label: 'Pricing', key: 'pricing' },
];

export const footerColumns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { href: '/how-it-works', label: 'How it works' },
      { href: '/principles', label: 'Principles' },
      { href: '/pricing', label: 'Pricing' },
      { href: '#join', label: 'Join the waitlist' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/meeting-guide', label: 'Meeting guide' },
      { href: '/blog', label: 'Blog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/careers', label: 'Careers' },
      { href: '/about#contact', label: 'Contact' },
    ],
  },
];
