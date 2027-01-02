// Shared by seeder.js (fresh database) and addDevopsContent.js (existing database).
// The site lists the newest project first, so the last one here is shown at the top.
const devopsProjects = [
  {
    title: 'Python Analytics Platform (DevOps)',
    description: [
      'Containerised Python data analytics platform: Django and pandas reporting with isolated dev, UAT and production Docker environments, each started with one make command.',
      'Orchestrated PostgreSQL, Redis, RabbitMQ, S3-compatible storage, the API, Celery workers and the Next.js admin with Docker Compose, using health checks so a deploy waits until services are ready.',
      'Isolated dev, UAT and production with separate env files, volumes, ports and generated secrets, so all three can run side by side on one machine.',
      'Built production images that run as a non-root user, with Gunicorn for the API and a multi-stage standalone build for Next.js.',
      'Moved heavy pandas reports to Celery background jobs that store CSV and Excel files in object storage and email them, with Redis-cached dashboards.',
      'Added a cricket analytics module that imports ball-by-ball ODI data, rates player form and runs 5,000-round Monte Carlo match simulations.',
    ],
    techs: ['Docker', 'Python', 'Django', 'pandas', 'Celery', 'Docker Compose', 'RabbitMQ', 'Redis', 'PostgreSQL', 'S3 Storage', 'Gunicorn', 'Makefile', 'Next.js 16'],
    links: { live: '', github: '' },
    image: '/images/projects/python-analytics.jpg',
    isFeatured: true,
    showGithub: false,
  },
  {
    title: 'Bean & Brooks Coffee Store',
    description: [
      'Online coffee store for India with a content-managed storefront, an admin panel, shared multi-channel inventory and real-time visitor analytics.',
      'Packaged the web app, API, background worker, PostgreSQL, Redis and S3-compatible storage as one Docker Compose stack, with separate staging and production files.',
      'Set up a GitLab CI/CD job that deploys production through the Dokploy API only when a release is explicitly marked for deployment.',
      'Built an event pipeline where Redis counts visitors live with HyperLogLog while a worker writes raw events and daily totals to PostgreSQL.',
      'Designed a single stock ledger per SKU with low-stock alerts, and automatic release of stock held by unpaid orders.',
    ],
    techs: ['Next.js 16', 'Node.js', 'Docker', 'GitLab CI/CD', 'PostgreSQL', 'Express 5', 'TypeScript', 'Redis', 'Dokploy', 'S3 Storage', 'Firebase Auth', 'Tailwind CSS 4'],
    links: { live: '', github: '' },
    image: '/images/projects/bean-and-brooks.jpg',
    isFeatured: true,
    showGithub: false,
  },
  {
    title: 'LMS Platform (In Progress)',
    description: [
      'Full-stack learning management system with live video classrooms, course booking, payments and certificates, shipped through an automated CI/CD pipeline to AWS EC2.',
      'Built a four-stage GitLab CI/CD pipeline (check, test, build, deploy) with automatic staging deploys and a manual approval step for production.',
      'Automated SSH deploys to AWS EC2 with host key verification, one deploy at a time per environment, and a version number for every release shown by the health endpoint.',
      'Wrote multi-stage Docker images that run as a non-root user with health checks, and Compose stacks for dev, UAT, staging and production.',
      'Developed a modular NestJS backend with a PostgreSQL schema per domain, Redis sessions and locks, and a RabbitMQ event outbox.',
      'Integrated LiveKit video classrooms, real-time Socket.IO updates and API messages in six languages.',
    ],
    techs: ['NestJS', 'Next.js 16', 'AWS EC2', 'Docker', 'GitLab CI/CD', 'TypeScript', 'PostgreSQL', 'Redis', 'RabbitMQ', 'LiveKit', 'Socket.IO', 'S3 Storage'],
    links: { live: '', github: '' },
    image: '/images/projects/lms-platform.jpg',
    isFeatured: true,
    showGithub: false,
  },
];

const devopsSkills = [
  { name: 'AWS EC2', level: 'Intermediate', focus: 'Ubuntu servers, Security groups, Key-based SSH deploys', category: 'devops' },
  { name: 'GitLab CI/CD', level: 'Proficient', focus: 'Staged pipelines, Protected branches, Manual production gates', category: 'devops' },
  { name: 'Dokploy & Traefik', level: 'Proficient', focus: 'Self-hosted deploys, Reverse proxy, Automatic HTTPS', category: 'devops' },
  { name: 'Celery & RabbitMQ', level: 'Proficient', focus: 'Background jobs, Scheduled tasks, Message queues', category: 'backend' },
  { name: 'pandas', level: 'Proficient', focus: 'Data analysis, KPI reports, CSV and Excel exports', category: 'backend' },
];

module.exports = { devopsProjects, devopsSkills };
