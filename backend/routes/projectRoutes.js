const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const asyncHandler = require('express-async-handler');
const adminAuth = require('../middleware/adminAuth');
const { receiveFile, saveImage, deleteUpload } = require('../lib/imageUpload');

// @desc    Get all projects
// @route   GET /api/projects
router.get('/', asyncHandler(async (req, res) => {
  res.json(await Project.find());
}));

// @desc    Create a project
// @route   POST /api/projects
router.post('/', adminAuth, asyncHandler(async (req, res) => {
  const { title, description, techs, live_link, github_link, show_github, is_featured, image } = req.body;
  const createdProject = await Project.create({
    title,
    description,
    techs,
    live_link,
    github_link,
    showGithub: show_github === undefined ? true : show_github === true || show_github === 'true',
    image,
    isFeatured: is_featured,
  });
  res.status(201).json(createdProject);
}));

// @desc    Delete a project
// @route   DELETE /api/projects/:id
router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  const project = await Project.remove(req.params.id);
  if (project) {
    if (project.image) deleteUpload(project.image);
    res.json({ message: 'Project removed' });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
}));

// @desc    Get single project
// @route   GET /api/projects/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (project) {
    res.json(project);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
}));

// @desc    Update a project
// @route   PUT /api/projects/:id
router.put('/:id', adminAuth, receiveFile('image'), asyncHandler(async (req, res) => {
  const { title, description, techs, live_link, github_link, show_github, is_featured } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const patch = {};
  if (title) patch.title = title;
  if (description) patch.description = description;
  if (techs) patch.techs = techs;
  if (live_link !== undefined) patch.live_link = live_link;
  if (github_link !== undefined) patch.github_link = github_link;
  if (show_github !== undefined) patch.showGithub = show_github === true || show_github === 'true';
  if (is_featured !== undefined) patch.isFeatured = is_featured === 'true' || is_featured === true;

  if (req.file) {
    const image = saveImage(req.file.buffer);
    if (!image) return res.status(400).json({ message: 'Only JPG, PNG, GIF, WebP and AVIF images are allowed' });
    if (project.image) deleteUpload(project.image);
    patch.image = image;
  }

  res.json(await Project.update(req.params.id, patch));
}));

module.exports = router;
