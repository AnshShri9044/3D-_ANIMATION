import { ViewerSettings } from '../models/ViewerSettings.js';
import { isValidHexColor, normalizeHexColor } from '../utils/validators.js';

/**
 * POST /api/settings
 * Saves viewer configuration to MongoDB.
 */
export async function saveSettings(req, res, next) {
  try {
    const {
      name,
      backgroundColor,
      wireframeMode,
      modelUrl,
      modelName,
      modelPosition,
      materialPreset,
      materialColor,
      environmentPreset,
      hotspots,
      timestamp,
    } = req.body ?? {};

    if (!isValidHexColor(backgroundColor)) {
      return res.status(400).json({
        success: false,
        message: 'backgroundColor is required and must be a valid hex color (e.g. #111827).',
      });
    }

    if (typeof wireframeMode !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'wireframeMode is required and must be a boolean.',
      });
    }

    const parsedTimestamp = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(parsedTimestamp.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'timestamp must be a valid ISO date string.',
      });
    }

    const hasModelPosition = modelPosition !== undefined && modelPosition !== null;
    const isValidPosition =
      Array.isArray(modelPosition) &&
      modelPosition.length === 3 &&
      modelPosition.every((val) => typeof val === 'number' && Number.isFinite(val));

    if (hasModelPosition && !isValidPosition) {
      return res.status(400).json({
        success: false,
        message: 'modelPosition must be an array of 3 finite numbers [x, y, z].',
      });
    }

    const doc = await ViewerSettings.create({
      name: typeof name === 'string' && name.trim() ? name.trim() : 'Untitled Preset',
      backgroundColor: normalizeHexColor(backgroundColor),
      wireframeMode,
      modelUrl: typeof modelUrl === 'string' && modelUrl.trim() ? modelUrl.trim() : null,
      modelName: typeof modelName === 'string' && modelName.trim() ? modelName.trim() : null,
      modelPosition: hasModelPosition ? modelPosition : [0, 0, 0],
      materialPreset: materialPreset || 'original',
      materialColor: materialColor ? normalizeHexColor(materialColor) : null,
      environmentPreset: environmentPreset || 'studio',
      hotspots: Array.isArray(hotspots) ? hotspots : [],
      timestamp: parsedTimestamp,
    });

    return res.status(201).json({
      success: true,
      message: 'Viewer settings saved successfully.',
      data: doc,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/settings
 * Returns all saved viewer configurations sorted by newest first.
 */
export async function getSettings(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const settings = await ViewerSettings.find().sort({ timestamp: -1 }).limit(limit).lean();

    return res.status(200).json({
      success: true,
      count: settings.length,
      data: settings,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/settings/latest
 * Returns the most recently saved viewer configuration.
 */
export async function getLatestSettings(_req, res, next) {
  try {
    const latest = await ViewerSettings.findOne().sort({ timestamp: -1 }).lean();

    if (!latest) {
      return res.status(404).json({
        success: false,
        message: 'No viewer settings found yet.',
      });
    }

    return res.status(200).json({
      success: true,
      data: latest,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/settings/:id
 * Deletes a saved viewer configuration by MongoDB ID.
 */
export async function deleteSettings(req, res, next) {
  try {
    const deleted = await ViewerSettings.findByIdAndDelete(req.params.id).lean();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Viewer settings record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Viewer settings deleted.',
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
}
