import { MetadataRoute } from 'next';
import { brand } from '@/config/brand';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: brand.url, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${brand.url}/pricing`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${brand.url}/sign-in`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.5 },
    { url: `${brand.url}/sign-up`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.5 },
  ];
}
