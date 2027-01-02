require('dotenv').config();

// Adds the DevOps projects, skills, wording and navy dark theme to a database that already has content.
// Unlike seeder.js it deletes nothing, and it only replaces text and colors that are still the old
// default, so edits made in the admin panel are kept. Safe to run more than once.
const { pool, connectDB } = require('./config/db');
const Project = require('./models/Project');
const Skill = require('./models/Skill');
const Profile = require('./models/Profile');
const { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS } = require('./siteDefaults');
const { devopsProjects, devopsSkills } = require('./devopsContent');

const OLD_PROFILE = {
  role_badge:
    'WEB DEVELOPER • 2+ YEARS PROFESSIONAL EXP',
  hero_description:
    'Engineering high-performance web products with Next.js, React, Node.js, and Python. Focused on fluid 60fps micro-interactions, clean system architecture, and accessible user interfaces.',
  about_heading:
    'I build scalable, interactive, and user-focused web experiences.',
  discipline:
    'Frontend Architecture & Full-Stack',
  core_focus:
    'SSR, App Router, REST APIs, Micro-interactions',
};

// Position in about_paragraphs -> old default text.
const OLD_PARAGRAPHS = {
  0: 'I am a Web Developer with 2+ years of professional engineering experience, specializing in the modern JavaScript and Python ecosystems. My focus is at the intersection of robust system design and delightful, polished user interfaces.',
  2: 'I care deeply about software craftsmanship: zero layout shifts, accessible semantic HTML, modular component architecture, and fluid transitions that make digital products feel alive without compromising speed.',
};

const OLD_COPY = {
  seoTitle:
    'Vinish Purohit — Web Developer & Frontend Engineer (2+ Years)',
  seoDescription:
    'Portfolio of Vinish Purohit, a Web Developer with 2+ years of professional experience specializing in Next.js, React, Node.js, TypeScript, Python, and modern modular architectures.',
  skillsSub:
    'Carefully chosen tools and frameworks engineered for developer ergonomics, scale, and high-performance user interfaces.',
  contactBody:
    'Whether you are looking to build a high-performance web application, scale your backend services, or add a frontend specialist to your team — my inbox is open.',
};

const OLD_COLORS = {
  background: '#08090d',
  surface: '#0f1118',
  elevated: '#161924',
  text: '#f8fafc',
  secondary: '#94a3b8',
  muted: '#8290a6',
  textAccent: '#818cf8',
  accent: '#6366f1',
  accentSecondary: '#06b6d4',
  success: '#10b981',
};

const replaceOldDefaults = (target, oldValues, newValues, label) => {
  for (const [key, oldValue] of Object.entries(oldValues)) {
    if (target[key] === oldValue) {
      target[key] = newValues[key];
      console.log(`Updated ${label}.${key}`);
    } else if (target[key] && target[key] !== newValues[key]) {
      console.log(`Kept your edited ${label}.${key}`);
    }
  }
};

const run = async () => {
  await connectDB();

  const titles = new Set((await Project.find()).map((project) => project.title));
  for (const project of devopsProjects) {
    if (titles.has(project.title)) continue;
    await Project.create(project);
    console.log(`Added project: ${project.title}`);
  }

  const skills = await Skill.find();
  const names = new Set(skills.map((skill) => skill.name));
  let sortOrder = Math.max(-1, ...skills.map((skill) => skill.sortOrder));
  for (const skill of devopsSkills) {
    if (names.has(skill.name)) continue;
    sortOrder += 1;
    await Skill.create({ ...skill, sortOrder });
    console.log(`Added skill: ${skill.name}`);
  }

  // Empty fields already fall back to the new defaults in siteDefaults.js.
  const profile = await Profile.findOne();
  if (profile) {
    replaceOldDefaults(profile, OLD_PROFILE, DEFAULT_PROFILE, 'profile');
    if (profile.about_paragraphs) {
      replaceOldDefaults(profile.about_paragraphs, OLD_PARAGRAPHS, DEFAULT_PROFILE.about_paragraphs, 'about_paragraphs');
    }
    if (profile.site_settings?.copy) {
      replaceOldDefaults(profile.site_settings.copy, OLD_COPY, DEFAULT_SITE_SETTINGS.copy, 'copy');
    }
    if (profile.site_settings?.colors) {
      replaceOldDefaults(profile.site_settings.colors, OLD_COLORS, DEFAULT_SITE_SETTINGS.colors, 'colors');
    }
    await Profile.save(profile);
  }
};

run()
  .then(() => console.log('Done'))
  .catch((error) => {
    console.error('Update failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
