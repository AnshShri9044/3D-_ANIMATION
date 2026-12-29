import mongoose from 'mongoose';
import { isValidHexColor } from '../utils/validators.js';

const hotspotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 240 },
    position: {
      type: [Number],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 3 && arr.every(Number.isFinite),
        message: 'Hotspot position must be an array of 3 numbers [x, y, z].',
      },
    },
  },
  { _id: false }
);

const viewerSettingsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [80, 'Configuration name cannot exceed 80 characters.'],
      default: 'Untitled Preset',
    },
    backgroundColor: {
      type: String,
      required: [true, 'backgroundColor is required.'],
      trim: true,
      lowercase: true,
      validate: {
        validator: isValidHexColor,
        message: 'backgroundColor must be a valid hex color (e.g. #111827).',
      },
    },
    wireframeMode: {
      type: Boolean,
      required: [true, 'wireframeMode is required.'],
      default: false,
    },
    modelUrl: {
      type: String,
      trim: true,
      default: null,
    },
    modelName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: null,
    },
    modelPosition: {
      type: [Number],
      default: [0, 0, 0],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 3 && arr.every(Number.isFinite),
        message: 'modelPosition must be an array of 3 numbers [x, y, z].',
      },
    },
    materialPreset: {
      type: String,
      enum: ['original', 'matte', 'metallic', 'glossy', 'clay'],
      default: 'original',
    },
    materialColor: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      validate: {
        validator: (value) => value === null || value === '' || isValidHexColor(value),
        message: 'materialColor must be a valid hex color or null.',
      },
    },
    environmentPreset: {
      type: String,
      enum: ['none', 'studio', 'sunset', 'warehouse', 'dawn'],
      default: 'studio',
    },
    hotspots: {
      type: [hotspotSchema],
      default: [],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

viewerSettingsSchema.index({ timestamp: -1 });

export const ViewerSettings = mongoose.model('ViewerSettings', viewerSettingsSchema);
