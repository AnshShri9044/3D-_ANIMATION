import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOADS_DIR } from '../middleware/upload.js';

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/+$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto');
  const protocol = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol;
  return `${protocol}://${req.get('host')}`;
}

/**
 * POST /api/models/upload
 * Accepts a multipart/form-data request with field name "model" containing a .glb or .gltf file.
 */
export function uploadModel(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No 3D model file provided. Please attach a .glb or .gltf file under field "model".',
    });
  }

  const baseUrl = getPublicBaseUrl(req);
  const relativePath = `/uploads/${req.file.filename}`;
  const modelUrl = `${baseUrl}${relativePath}`;

  return res.status(201).json({
    success: true,
    message: '3D model uploaded successfully.',
    data: {
      url: modelUrl,
      path: relativePath,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      extension: path.extname(req.file.originalname).toLowerCase(),
      uploadedAt: new Date().toISOString(),
    },
  });
}

/**
 * GET /api/models
 * Lists uploaded .glb/.gltf models stored on disk.
 */
export async function listModels(req, res, next) {
  try {
    const entries = await fs.readdir(UPLOADS_DIR, { withFileTypes: true });
    const baseUrl = getPublicBaseUrl(req);

    const modelFiles = entries.filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return ext === '.glb' || ext === '.gltf';
    });

    const models = await Promise.all(
      modelFiles.map(async (entry) => {
        const filePath = path.join(UPLOADS_DIR, entry.name);
        const stat = await fs.stat(filePath);
        return {
          filename: entry.name,
          url: `${baseUrl}/uploads/${entry.name}`,
          path: `/uploads/${entry.name}`,
          size: stat.size,
          extension: path.extname(entry.name).toLowerCase(),
          uploadedAt: stat.birthtime.toISOString(),
        };
      })
    );

    models.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    return res.status(200).json({
      success: true,
      count: models.length,
      data: models,
    });
  } catch (err) {
    return next(err);
  }
}
