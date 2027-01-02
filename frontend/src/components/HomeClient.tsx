'use client';

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { MotionConfig } from 'framer-motion';
import ScrollProgress from '@/components/common/ScrollProgress';
import NetworkBackdrop from '@/components/common/NetworkBackdrop';
import CustomCursor from '@/components/common/CustomCursor';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Skills from '@/components/sections/Skills';
import Experience from '@/components/sections/Experience';
import Projects from '@/components/sections/Projects';
import Contact from '@/components/sections/Contact';
import { loadPortfolio, PortfolioData } from '@/lib/portfolio';
import { SiteAppearance, SiteSettingsProvider } from '@/components/SiteSettings';

// Dynamic import with ssr: false for WebGL Three.js canvas
const HyperspeedLoader = dynamic(
  () => import('@/components/common/HyperspeedLoader'),
  { ssr: false }
);

// The inline script in layout.tsx decides before first paint whether the intro plays.
let introWanted: boolean | null = null;
const readIntroWanted = () => {
  introWanted ??= document.documentElement.hasAttribute('data-intro');
  return introWanted;
};
const noSubscription = () => () => {};

export default function HomeClient({
  initialData,
  currentYear,
}: {
  initialData: PortfolioData | null;
  currentYear: number;
}) {
  const [data, setData] = useState(initialData);
  const [failed, setFailed] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const wantsIntro = useSyncExternalStore(noSubscription, readIntroWanted, () => false);

  useEffect(() => {
    if (data) return;
    loadPortfolio().then(setData).catch(() => setFailed(true));
  }, [data]);

  const finishIntro = useCallback(() => {
    introWanted = false;
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {
      // Storage can be blocked. The intro then plays again next time.
    }
    setIntroDone(true);
  }, []);

  if (!data?.profile.site_settings) {
    return (
      <main className="page-status" role="status">
        {failed || data ? (
          <>
            <h1>This page could not load</h1>
            <p>The server is not responding right now. Please try again in a moment.</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Try again
            </button>
          </>
        ) : (
          <p>Loading…</p>
        )}
      </main>
    );
  }

  const { profile, projects, skills, experiences } = data;

  return (
    <SiteSettingsProvider value={data.profile.site_settings}>
      <SiteAppearance />
      <MotionConfig reducedMotion="user">
        <div className="intro-cover" aria-hidden="true" />
        <div className="portfolio-app">
          <NetworkBackdrop />
          {wantsIntro && !introDone && <HyperspeedLoader onComplete={finishIntro} />}

          <ScrollProgress />
          <CustomCursor />
          <Navbar displayName={profile.display_name} availability={profile.availability} />

          <main>
            <Hero
              techs={skills.map((skill) => skill.name).filter(Boolean)}
              content={{
                roleBadge: profile.role_badge,
                headlineBefore: profile.headline_before,
                headlineHighlight: profile.headline_highlight,
                headlineAfter: profile.headline_after,
                description: profile.hero_description,
                engineerName: profile.engineer_name,
                discipline: profile.discipline,
                experienceLabel: profile.experience_label,
                coreFocus: profile.core_focus,
              }}
            />
            <About
              heading={profile.about_heading}
              paragraphs={profile.about_paragraphs}
              stats={profile.stats}
            />
            <Skills skills={skills} />
            <Experience items={experiences} />
            <Projects projects={projects} currentYear={currentYear} />
            <Contact
              email={profile.email}
              phone={profile.phone}
              github={profile.github}
              linkedin={profile.linkedin}
            />
          </main>

          <Footer displayName={profile.display_name} currentYear={currentYear} />
        </div>
      </MotionConfig>
    </SiteSettingsProvider>
  );
}
