import { site } from './site';

export const contactChannels = [
  { label: 'Email', value: site.email, href: 'mailto:' + site.email, external: true },
  { label: 'GitHub', value: 'github.com/Vandanp14', href: site.links.github, external: true },
  { label: 'LinkedIn', value: 'linkedin.com/in/vpatel1410', href: site.links.linkedin, external: true },
  { label: 'Resume', value: 'One page, PDF', href: site.links.resume, external: true },
];