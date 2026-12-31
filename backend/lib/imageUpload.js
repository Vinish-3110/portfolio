const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '../uploads');
const MAX_BYTES = 12 * 1024 * 1024;

// The type comes from the file contents, never from the name or the browser.
const imageExtension = (buffer) => {
  if (!buffer || buffer.length < 12) return null;
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (/^GIF8[79]a$/.test(buffer.toString('latin1', 0, 6))) return '.gif';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return '.webp';
  if (/^ftypavi[fs]$/.test(buffer.toString('latin1', 4, 12))) return '.avif';
  return null;
};

const isPdf = (buffer) => buffer?.toString('latin1', 0, 5) === '%PDF-';

const receiveFile = (field) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BYTES, files: 1 },
  }).single(field);

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (!err) return next();
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'File must be under 12 MB' : err.message;
      return res.status(400).json({ message });
    });
  };
};

const saveImage = (buffer) => {
  const extension = imageExtension(buffer);
  if (!extension) return null;
  fs.mkdirSync(uploadsDir, { recursive: true });
  const filename = `image-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${extension}`;
  fs.writeFileSync(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
};

const deleteUpload = (fileUrl) => {
  if (!fileUrl || !fileUrl.includes('/uploads/')) return;
  try {
    // basename keeps a crafted URL from reaching outside the uploads folder.
    const filename = path.basename(fileUrl.split('/uploads/')[1]);
    if (filename) fs.rmSync(path.join(uploadsDir, filename), { force: true });
  } catch (err) {
    console.error('Failed to delete old file:', err);
  }
};

module.exports = { receiveFile, saveImage, deleteUpload, isPdf, imageExtension };
