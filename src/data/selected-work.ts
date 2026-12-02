import { getCollection } from 'astro:content';

const featured = (await getCollection('projects'))
  .filter((entry) => entry.data.tier === 'flagship')
  .sort((a, b) => a.data.order - b.data.order)
  .slice(0, 2);