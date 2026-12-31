'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, Copy, Check, Send, ArrowUpRight, Sparkles } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/common/Icons';
import MagneticButton from '@/components/common/MagneticButton';
import { EnquiryPayload, downloadResume, submitEnquiry } from '@/lib/api';
import { useSiteCopy } from '@/components/SiteSettings';

export default function Contact({
  email,
  phone,
  github,
  linkedin,
}: {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
}) {
  const [formData, setFormData] = useState<EnquiryPayload>({
    name: '',
    email: '',
    message: '',
    website: '',
  });
  const [status, setStatus] = useState<{ type: string; message: string }>({ type: '', message: '' });
  const copy = useSiteCopy();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');

  const emailAddress = email || '';
  const phoneNumber = phone || '';
  const githubUrl = github || '';
  const linkedinUrl = linkedin || '';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      window.location.href = `mailto:${emailAddress}`;
    }
  };

  const handleResumeDownload = async () => {
    setResumeMessage('');
    try {
      await downloadResume();
    } catch {
      setResumeMessage('Resume is not available right now.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Sending message...' });

    try {
      await submitEnquiry(formData);
      setStatus({
        type: 'success',
        message: copy.contactSuccess || '',
      });
      setFormData({ name: '', email: '', message: '', website: '' });
      setTimeout(() => setStatus({ type: '', message: '' }), 6000);
    } catch (error) {
      setStatus({
        type: 'error',
        // A TypeError means the request never reached the server.
        message: (error instanceof Error && !(error instanceof TypeError) && error.message) || copy.contactError || '',
      });
    }
  };

  return (
    <section id="contact" className="section-wrapper">
      <div className="container">
        {/* Section Header */}
        <div className="section-header-block">
          <div className="section-tag">
            <span className="section-tag-dot" />
            <span>{copy.contactTag}</span>
          </div>
        </div>

        <div className="contact-layout">
          {/* Left Column: Bold Statement & Direct Contact */}
          <div>
            <h2 className="contact-callout-heading">
              {copy.contactHeading} <br />
              <span className="hero-highlight-word">{copy.contactHighlight}</span>
            </h2>

            <p className="section-subtext" style={{ marginBottom: '1.5rem' }}>
              {copy.contactBody}
            </p>

            {/* 1-Click Clipboard Email Row */}
            {emailAddress && (
              <button
                type="button"
                className="contact-quick-copy"
                onClick={handleCopyEmail}
                aria-label={`Copy email address ${emailAddress}`}
                title="Click to copy email address"
                data-cursor="hover"
              >
                <Mail size={20} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span className="quick-email-text">{emailAddress}</span>
                <span className="copy-badge">
                  {copiedEmail ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-success)' }}>
                      <Check size={14} /> {copy.contactCopied}
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Copy size={14} /> {copy.contactCopy}
                    </span>
                  )}
                </span>
              </button>
            )}

            {/* Social & Contact Channels */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1.5rem' }}>
              {githubUrl && (
                <MagneticButton
                  as="a"
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <GithubIcon size={15} />
                  <span>{copy.contactGithub}</span>
                  <ArrowUpRight size={13} />
                </MagneticButton>
              )}

              {linkedinUrl && (
                <MagneticButton
                  as="a"
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <LinkedinIcon size={15} />
                  <span>{copy.contactLinkedin}</span>
                  <ArrowUpRight size={13} />
                </MagneticButton>
              )}

              {phoneNumber && (
                <MagneticButton
                  as="a"
                  href={`tel:${phoneNumber.replace(/\s+/g, '')}`}
                  className="btn btn-secondary btn-sm"
                >
                  <Phone size={15} />
                  <span>{phoneNumber}</span>
                </MagneticButton>
              )}

              <MagneticButton
                as="button"
                type="button"
                onClick={handleResumeDownload}
                className="btn btn-secondary btn-sm"
              >
                <Sparkles size={15} />
                <span>{copy.contactResume}</span>
              </MagneticButton>
            </div>
            <p role="status" style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              {resumeMessage}
            </p>
          </div>

          {/* Right Column: Sleek Form */}
          <div className="contact-form-panel">
            <form onSubmit={handleSubmit} className="form-group-stack">
              {/* Spam trap: people never see this field, but bots fill it in. */}
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="form-trap"
              />
              <div className="form-input-box">
                <label className="form-label" htmlFor="name">
                  {copy.contactName}
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={copy.contactNamePlaceholder}
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="form-control"
                />
              </div>

              <div className="form-input-box">
                <label className="form-label" htmlFor="email">
                  {copy.contactEmail}
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={copy.contactEmailPlaceholder}
                  required
                  maxLength={254}
                  autoComplete="email"
                  className="form-control"
                />
              </div>

              <div className="form-input-box">
                <label className="form-label" htmlFor="message">
                  {copy.contactMessage}
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={copy.contactMessagePlaceholder}
                  required
                  maxLength={5000}
                  className="form-control"
                />
              </div>

              <MagneticButton
                as="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={status.type === 'loading'}
              >
                <span>{status.type === 'loading' ? copy.contactSending : copy.contactSend}</span>
                <Send size={16} />
              </MagneticButton>

              <AnimatePresence>
                {status.message && (
                  <motion.div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8125rem',
                      color: status.type === 'error' ? '#ef4444' : 'var(--accent-success)',
                      textAlign: 'center',
                      marginTop: '0.5rem',
                    }}
                  >
                    {status.message}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
