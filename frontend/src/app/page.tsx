import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import { loadPortfolio, PortfolioData } from '@/lib/portfolio';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 60;

const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

async function getPortfolio(): Promise<PortfolioData | null> {
  try {
    return await loadPortfolio({ next: { revalidate: 60 } });
  } catch (error) {
    // On a live server, throwing makes Next.js keep serving the last good page.
    // During a build there is no such page, so the browser loads the data instead.
    if (process.env.NODE_ENV === 'production' && !isBuild) throw error;
    console.warn('Portfolio data was not available:', error);
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const profile = (await getPortfolio())?.profile;
  const copy = profile?.site_settings?.copy;
  const title = copy?.seoTitle || profile?.display_name || 'Portfolio';
  const description = copy?.seoDescription || profile?.hero_description || '';
  return {
    title,
    description,
    authors: profile?.engineer_name ? [{ name: profile.engineer_name }] : undefined,
    alternates: { canonical: '/' },
    openGraph: { title, description, url: '/', type: 'website', locale: 'en_US' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function Home() {
  const data = await getPortfolio();
  const profile = data?.profile;
  const jsonLd = profile && {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.engineer_name || profile.display_name,
    url: SITE_URL,
    jobTitle: 'Full-Stack Web Developer & DevOps',
    description: profile.site_settings?.copy?.seoDescription || profile.hero_description,
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
    knowsAbout: data.skills.map((skill) => skill.name),
  };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <HomeClient initialData={data} currentYear={new Date().getFullYear()} />
    </>
  );
}
