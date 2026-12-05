import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://kanban-board-job.vercel.app';
const dist = path.join(__dirname, 'dist');
const indexHtml = path.join(dist, 'index.html');

const ROUTE_META = {
  privacy: {
    title: 'Privacy Policy | Tracksey',
    description:
      'How Tracksey protects your job search data, Google Drive OAuth tokens, and local storage privacy.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/privacy`,
  },
  terms: {
    title: 'Terms of Service | Tracksey',
    description: 'Terms of Service for Tracksey — Job Application & Career Consistency Hub.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/terms`,
  },
  'job-applications': {
    title: 'Job Applications Board | Tracksey',
    description: 'Manage your Kanban job application pipeline in Tracksey.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/job-applications`,
  },
  board: {
    title: 'Job Applications Board | Tracksey',
    description: 'Manage your Kanban job application pipeline in Tracksey.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/job-applications`,
  },
  applications: {
    title: 'Applications | Tracksey',
    description: 'Manage your Kanban job application pipeline in Tracksey.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/job-applications`,
  },
  learnings: {
    title: 'Daily Learnings & Streaks | Tracksey',
    description: 'Log daily engineering learnings and maintain your consistency streak in Tracksey.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/learnings`,
  },
  dsa: {
    title: 'DSA Practice & Revision | Tracksey',
    description: 'Track DSA problems, spaced repetition reviews, and coding consistency in Tracksey.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/dsa`,
  },
  profile: {
    title: 'Career Hub & Settings | Tracksey',
    description: 'Manage your Tracksey resume versions, storage sync, and public portfolio settings.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/profile`,
  },
  clipper: {
    title: 'Quick Job Clipper | Tracksey',
    description: 'Clip job postings directly to your Tracksey Kanban board.',
    robots: 'noindex, nofollow',
    canonical: `${SITE_URL}/clipper`,
  },
  u: {
    title: 'Verified Career Portfolio | Tracksey',
    description: 'Verified proof-of-work, DSA consistency streak, and engineering learnings on Tracksey.',
    robots: 'index, follow',
    canonical: `${SITE_URL}/u`,
  },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteMeta(baseHtml, meta) {
  if (!meta) return baseHtml;
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeRobots = escapeHtml(meta.robots);
  const safeCanonical = escapeHtml(meta.canonical);

  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${safeRobots}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${safeCanonical}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`);
}

if (fs.existsSync(indexHtml)) {
  const baseHtml = fs.readFileSync(indexHtml, 'utf8');

  // 1. Copy index.html to 404.html for static CDNs fallback
  fs.copyFileSync(indexHtml, path.join(dist, '404.html'));

  // 2. Pre-generate physical directories and HTML files with route-specific SEO tags
  const routes = ['job-applications', 'board', 'applications', 'learnings', 'profile', 'privacy', 'terms', 'dsa', 'clipper', 'u'];
  routes.forEach((route) => {
    const routeDir = path.join(dist, route);
    if (!fs.existsSync(routeDir)) {
      fs.mkdirSync(routeDir, { recursive: true });
    }
    const routeHtml = injectRouteMeta(baseHtml, ROUTE_META[route]);
    fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml, 'utf8');
    fs.writeFileSync(path.join(dist, `${route}.html`), routeHtml, 'utf8');
    fs.writeFileSync(path.join(routeDir, '404.html'), routeHtml, 'utf8');
  });

  // 2b. Pre-generate physical directories for known portfolio showcase slugs
  const knownSlugs = ['kvarunchandra', 'varun', 'portfolio'];
  knownSlugs.forEach((slug) => {
    const slugDir = path.join(dist, 'u', slug);
    if (!fs.existsSync(slugDir)) {
      fs.mkdirSync(slugDir, { recursive: true });
    }
    const slugHtml = injectRouteMeta(baseHtml, {
      title: `${slug} — Verified Career Portfolio | Tracksey`,
      description: `View ${slug}'s verified proof-of-work, DSA consistency streak, and engineering learnings on Tracksey.`,
      robots: 'index, follow',
      canonical: `${SITE_URL}/u/${slug}`,
    });
    fs.writeFileSync(path.join(slugDir, 'index.html'), slugHtml, 'utf8');
    fs.writeFileSync(path.join(dist, 'u', `${slug}.html`), slugHtml, 'utf8');
  });

  // 3. Ensure vercel.json is present in dist
  const vercelConfig = {
    cleanUrls: true,
    rewrites: [
      {
        source: '/u/(.*)',
        destination: '/index.html',
      },
      {
        source: '/(.*)',
        destination: '/index.html',
      },
    ],
  };
  fs.writeFileSync(path.join(dist, 'vercel.json'), JSON.stringify(vercelConfig, null, 2));

  console.log('[Postbuild] Generated 404.html and SEO-tagged static route fallbacks for:', routes.join(', '));

  // 4. Synchronize fresh bundle to desktop_app/src-tauri/dist for the PC application
  const desktopDist = path.resolve(__dirname, '../../desktop_app/src-tauri/dist');
  try {
    if (fs.existsSync(path.dirname(desktopDist))) {
      fs.cpSync(dist, desktopDist, { recursive: true, force: true });
      console.log('[Postbuild] Synced fresh frontend build to desktop_app/src-tauri/dist');
    }
  } catch (syncErr) {
    console.warn('[Postbuild] Note syncing to desktop dist:', syncErr.message);
  }
} else {
  console.warn('[Postbuild] index.html not found in dist. Skipping fallback generation.');
}
