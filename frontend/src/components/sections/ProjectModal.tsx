'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { GithubIcon } from '@/components/common/Icons';
import { ProjectView } from '@/lib/api';
import ProjectImage from '@/components/common/ProjectImage';
import MagneticButton from '@/components/common/MagneticButton';
import { useSiteCopy } from '@/components/SiteSettings';

interface ProjectModalProps {
  project: ProjectView | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const copy = useSiteCopy();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(project);

  // While open: lock page scroll, keep keyboard focus inside, and close on Escape.
  // Afterwards focus returns to whatever opened the dialog.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !dialogRef.current.contains(active) || active === dialogRef.current;
      if (e.shiftKey && (outside || active === first)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  if (!project) return null;

  return (
    <AnimatePresence>
      <div className="modal-backdrop" onClick={onClose}>
        <motion.div
          ref={dialogRef}
          className="modal-surface"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-dialog-title"
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Close project details"
          >
            <X size={18} />
          </button>

          {/* Header Image */}
          {project.image && (
            <div className="modal-header-hero">
              <ProjectImage
                src={project.image}
                alt={project.title}
                sizes="(max-width: 860px) 100vw, 860px"
                className="modal-header-img"
              />
            </div>
          )}

          {/* Modal Content */}
          <div className="modal-body">
            <h2 id="project-dialog-title" className="modal-title">{project.title}</h2>
            {project.description[0] && <p className="modal-subtitle">{project.description[0]}</p>}

            {/* Quick CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
              {project.links?.live && (
                <MagneticButton
                  as="a"
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <span>{copy.projectLivePreview}</span>
                  <ExternalLink size={14} />
                </MagneticButton>
              )}
              {project.links?.github && (
                <MagneticButton
                  as="a"
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <span>{copy.projectSource}</span>
                  <GithubIcon size={14} />
                </MagneticButton>
              )}
            </div>

            {project.description.length > 1 && (
              <ul className="modal-bullets">
                {project.description.slice(1).map((line, idx) => (
                  <li key={idx} className="modal-bullet-item">
                    {line}
                  </li>
                ))}
              </ul>
            )}

            {/* Tech Stack Used */}
            <h3 className="modal-section-title">{copy.projectTechnologies}</h3>
            <div className="telemetry-tech-pills">
              {project.techs.map((tech) => (
                <span key={tech} className="telemetry-pill">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
