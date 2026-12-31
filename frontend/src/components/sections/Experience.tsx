'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { ExperienceItem } from '@/lib/api';
import { useSiteCopy } from '@/components/SiteSettings';

export default function Experience({ items }: { items: ExperienceItem[] }) {
  const copy = useSiteCopy();

  if (items.length === 0) return null;

  return (
    <section id="experience" className="section-wrapper">
      <div className="container">
        <div className="section-header-block">
          <div className="section-tag">
            <span className="section-tag-dot" />
            <span>{copy.experienceTag}</span>
          </div>
          <h2 className="section-heading-large">
            {copy.experienceHeading}
          </h2>
          <p className="section-subtext">
            {copy.experienceSub}
          </p>
        </div>

        <div className="experience-ledger">
          {items.map((exp, index) => (
            <motion.article
              key={exp._id || exp.id || exp.role}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="experience-entry"
            >
              <div className="experience-top-row">
                <h3 className="experience-role-title">
                  <span>{exp.role}</span>
                  <span style={{ color: 'var(--text-muted)' }}>@</span>
                  <span className="experience-company-pill">
                    {exp.companyUrl ? (
                      <a
                        href={exp.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        {exp.company}
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      exp.company
                    )}
                  </span>
                </h3>

                <div className="experience-meta">
                  {exp.period && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-success)', fontWeight: 600 }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-success)', display: 'inline-block', boxShadow: '0 0 8px var(--accent-success)' }} />
                      {exp.period}
                    </span>
                  )}
                  {exp.location && (
                    <>
                      {exp.period && <span style={{ margin: '0 0.5rem' }}>•</span>}
                      <span>{exp.location}</span>
                    </>
                  )}
                  {exp.type && (
                    <>
                      <span style={{ margin: '0 0.5rem' }}>•</span>
                      <span>{exp.type}</span>
                    </>
                  )}
                </div>
              </div>

              {exp.summary && <p className="experience-summary">{exp.summary}</p>}

              {(exp.achievements || []).length > 0 && (
                <ul className="experience-achievements-list">
                  {(exp.achievements || []).map((item, aIdx) => (
                    <li key={aIdx} className="experience-achievement-item">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {(exp.technologies || []).length > 0 && (
                <div className="experience-tech-tags">
                  {(exp.technologies || []).map((tech) => (
                    <span key={tech} className="experience-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
