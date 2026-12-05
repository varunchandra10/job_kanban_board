import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://kanban-board-job.vercel.app';

interface RouteSeoMeta {
  title: string;
  description: string;
  robots: string;
  canonicalPath: string;
}

const ROUTE_SEO_MAP: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'Tracksey | Job Applications, Learning & Consistency Tracker',
    description:
      'Tracksey — Track + Consistency. Modern Kanban board for job applications, interview pipeline, daily learnings, and engineering prep.',
    robots: 'index, follow',
    canonicalPath: '/',
  },
  '/privacy': {
    title: 'Privacy Policy | Tracksey',
    description:
      'How Tracksey protects your job search data, Google Drive OAuth tokens, and local storage privacy.',
    robots: 'index, follow',
    canonicalPath: '/privacy',
  },
  '/terms': {
    title: 'Terms of Service | Tracksey',
    description:
      'Terms of Service for Tracksey — Job Application & Career Consistency Hub.',
    robots: 'index, follow',
    canonicalPath: '/terms',
  },
  '/job-applications': {
    title: 'Job Applications Board | Tracksey',
    description: 'Manage your Kanban job application pipeline in Tracksey.',
    robots: 'noindex, nofollow',
    canonicalPath: '/job-applications',
  },
  '/learnings': {
    title: 'Daily Learnings & Streaks | Tracksey',
    description: 'Log daily engineering learnings and maintain your consistency streak in Tracksey.',
    robots: 'noindex, nofollow',
    canonicalPath: '/learnings',
  },
  '/dsa': {
    title: 'DSA Practice & Revision | Tracksey',
    description: 'Track DSA problems, spaced repetition reviews, and coding consistency in Tracksey.',
    robots: 'noindex, nofollow',
    canonicalPath: '/dsa',
  },
  '/profile': {
    title: 'Career Hub & Settings | Tracksey',
    description: 'Manage your Tracksey resume versions, storage sync, and public portfolio settings.',
    robots: 'noindex, nofollow',
    canonicalPath: '/profile',
  },
  '/clipper': {
    title: 'Quick Job Clipper | Tracksey',
    description: 'Clip job postings directly to your Tracksey Kanban board.',
    robots: 'noindex, nofollow',
    canonicalPath: '/clipper',
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const RouteSeoSync: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    let meta = ROUTE_SEO_MAP[cleanPath];

    if (!meta && cleanPath.startsWith('/u/')) {
      const slug = cleanPath.slice(3);
      meta = {
        title: `${slug} — Verified Career Portfolio | Tracksey`,
        description: `View ${slug}'s verified proof-of-work, DSA consistency streak, and engineering learnings on Tracksey.`,
        robots: 'index, follow',
        canonicalPath: cleanPath,
      };
    }

    if (!meta) {
      meta = ROUTE_SEO_MAP['/'];
    }

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', meta.robots);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', `${SITE_URL}${meta.canonicalPath}`);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${SITE_URL}${meta.canonicalPath}`);
  }, [pathname]);

  return null;
};
