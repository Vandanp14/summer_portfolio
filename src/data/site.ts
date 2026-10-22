export const site = {
  name: 'Vandan Patel',
  positioning:
    'Software engineer building production systems — React, Elixir, Python, and the AWS underneath.',
  email: 'patelvandan024@gmail.com',
  location: 'Oswego, NY',
  links: {
    github: 'https://github.com/Vandanp14',
    linkedin: 'https://www.linkedin.com/in/vpatel1410',
    resume:
      'https://drive.google.com/file/d/1XZIbed6pfAnyLFdAvmiSdF7pIH8kbQ9J/view?usp=sharing',
  },
  proof: ['Fanatics', 'SUNY Oswego', '4 shipped products', '380+ tests'],
} as const;

export const navLinks = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;
