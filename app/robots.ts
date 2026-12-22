import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/portfolio', '/sign-in'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
