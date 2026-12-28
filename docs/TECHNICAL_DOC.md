# Prism3D — Technical Documentation

**Project:** 3D Product Viewer Web Application (MERN + Three.js)  
**Repository:** https://github.com/AnshShri9044/3D-_ANIMATION  
**Live Demo:** https://3-d-animation-rouge.vercel.app/  
**PDF Version:** [Prism3D_Technical_Document.pdf](./Prism3D_Technical_Document.pdf) (3 pages)  
**Author:** Full Stack Developer Test Assignment  

---

## 1. Overview

Prism3D is a full-stack web application that enables users to inspect, customize, annotate, and persist configurations for interactive `.glb` and `.gltf` 3D product models. It ships with a built-in procedural Studio Monitor 3D model so evaluators can interact with the viewer immediately before uploading custom assets.

### Key Capabilities
- **Mandatory:** GLB/GLTF loading via Three.js, `OrbitControls` (rotate, zoom, pan), ambient + directional lighting, model upload API (local disk storage returning a generated file URL), background color picker, wireframe toggle, and MongoDB-backed save/fetch viewer settings APIs.
- **Bonus:** Material finish presets (Original, Matte, Metallic, Glossy, Clay) with color tinting, HDRI environment presets (`studio`, `sunset`, `warehouse`, `dawn`, `none`), and interactive 3D hotspot annotations persisted with viewer presets.

---

## 2. System Architecture

```mermaid
flowchart LR
    User["User Browser"]
    subgraph Frontend["Frontend (React + Vite + R3F)"]
        UI["Control Panel & Header"]
        Viewer["Three.js / R3F Canvas\n(GLTFLoader, OrbitControls, HDRI)"]
        ApiClient["API Service (fetch)"]
    end
    subgraph Backend["Backend (Node.js + Express)"]
        Routes["Express REST API\n/api/models & /api/settings"]
        Multer["Multer Upload Middleware\n(.glb/.gltf validation)"]
        Static["Static Asset Server\n/uploads/* (glTF MIME headers)"]
    end
    Storage[("Local Disk Storage\nserver/uploads/")]
    DB[("MongoDB Atlas\nviewerSettings collection")]

    User <--> UI
    User <--> Viewer
    UI --> Viewer
    UI --> ApiClient
    ApiClient -- "POST /api/models/upload (multipart)" --> Multer
    Multer --> Storage
    Multer -- "201 + generated URL" --> ApiClient
    Viewer -- "GET /uploads/<file>.glb" --> Static
    Static --> Storage
    ApiClient -- "POST / GET / DELETE /api/settings" --> Routes
    Routes <--> DB
```

---

## 3. Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 18.3.1 + Vite 6.0.0 | Fast modular SPA with HMR, dev proxy, and clean production bundling |
| **3D Engine** | Three.js 0.170.0 + React Three Fiber 8.17.10 + Drei 9.117.3 | Declarative WebGL scene, `OrbitControls`, `Environment`, `ContactShadows`, `Html` annotations |
| **UI Icons** | Lucide React 0.460.0 | Lightweight crisp iconography |
| **Backend** | Node.js (ESM) + Express 4.21.2 | REST API, CORS configuration, static asset serving, centralized error handling |
| **File Upload** | Multer 1.4.5-lts.1 | Multipart `.glb`/`.gltf` ingestion, extension whitelist, 50 MB file-size limit |
| **Database** | MongoDB + Mongoose 8.9.5 | Schema validation, indexing on `timestamp`, CRUD persistence |
| **Deployment** | Vercel (Client) + Render (API) + MongoDB Atlas | Zero-ops cloud hosting for demo submission |

---

## 4. Folder Structure

```text
3D project/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js               # Dev proxy for /api and /uploads
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  # State orchestration, API integration, toast feedback
│       ├── index.css                # Responsive dark studio theme
│       ├── services/
│       │   └── api.js               # Typed fetch wrapper for backend endpoints
│       ├── utils/
│       │   └── constants.js         # Swatches, material presets, HDRI presets
│       └── components/
│           ├── Header.jsx           # Status badge, model metadata, reset & save actions
│           ├── ControlPanel.jsx     # Tabbed inspector (Scene, Model, Pins, Saved)
│           ├── ErrorBoundary.jsx    # Graceful recovery for WebGL/model errors
│           ├── Toast.jsx            # Non-blocking notifications
│           └── viewer/
│               ├── SceneCanvas.jsx      # R3F Canvas, lights, HDRI, shadows, OrbitControls
│               ├── GltfModel.jsx        # GLTFLoader, auto-center/scale, material overrides
│               ├── SampleModel.jsx      # Procedural studio speaker product model
│               └── HotspotMarkers.jsx   # Interactive 3D annotation pins
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── uploads/                     # Uploaded .glb/.gltf files (.gitkeep tracked)
│   └── src/
│       ├── server.js                # Entry point: dotenv, DB connect, HTTP listen
│       ├── app.js                   # Express middleware, CORS, /uploads static server
│       ├── config/
│       │   └── db.js                # Mongoose connection helper
│       ├── models/
│       │   └── ViewerSettings.js    # MongoDB schema & validation rules
│       ├── controllers/
│       │   ├── modelController.js   # Upload response URL builder & file listing
│       │   └── settingsController.js# Save, list, latest & delete settings handlers
│       ├── routes/
│       │   ├── modelRoutes.js
│       │   └── settingsRoutes.js
│       ├── middleware/
│       │   ├── upload.js            # Multer disk storage, ext filter, size limit
│       │   └── errorHandler.js      # Centralized Multer/Mongoose/CORS/JSON errors
│       └── utils/
│           └── validators.js        # Hex color & filename sanitization helpers
├── docs/
│   ├── TECHNICAL_DOC.md
│   └── Prism3D_Technical_Document.pdf
├── .gitignore
└── README.md
```

---

## 5. Backend API Reference

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health & MongoDB connection state | `200 OK` |
| `POST` | `/api/models/upload` | Upload `.glb`/`.gltf` via `multipart/form-data` (field: `model`) | `201 Created` |
| `GET` | `/api/models` | List uploaded 3D model files with generated URLs | `200 OK` |
| `POST` | `/api/settings` | Save `{ backgroundColor, wireframeMode, timestamp, ... }` | `201 Created` |
| `GET` | `/api/settings` | Fetch saved viewer configurations (newest first) | `200 OK` |
| `GET` | `/api/settings/latest` | Fetch the most recent saved configuration | `200 OK` |
| `DELETE` | `/api/settings/:id` | Delete a saved preset by MongoDB `_id` | `200 OK` |

### Sample Request — `POST /api/settings`
```json
{
  "name": "Studio Dark",
  "backgroundColor": "#13161d",
  "wireframeMode": false,
  "modelUrl": "http://localhost:5000/uploads/product-1735280000000-a1b2c3d4.glb",
  "modelName": "product.glb",
  "materialPreset": "metallic",
  "materialColor": "#38bdf8",
  "environmentPreset": "studio",
  "hotspots": [
    {
      "id": "pin-1735280001000",
      "label": "Aluminum Shell",
      "description": "Anodized CNC-milled enclosure",
      "position": [0.42, 1.12, 0.58]
    }
  ],
  "timestamp": "2026-12-27T08:00:00.000Z"
}
```

---

## 6. Important Technical Decisions

1. **Direct `GLTFLoader` inside `useEffect` (over `useGLTF`)**  
   Gives deterministic upload/loading progress percentages, explicit GPU resource disposal (`geometry.dispose()`, `material.dispose()`) when switching assets, and clean error recovery for invalid or corrupt files without locking React Suspense boundaries.
2. **Automatic Bounding-Box Normalization**  
   Arbitrary `.glb`/`.gltf` files vary wildly in unit scale and pivot origin. On load, each model's `Box3` is measured, scaled uniformly so its largest dimension fits `2.4` world units, centered horizontally, and seated at `y = 0` to rest naturally on the contact shadow plane.
3. **Non-Destructive Material Overrides**  
   Each mesh's original material is cloned on load and its base color/metalness/roughness/map are cached in `userData.__originalMaterial`. Toggling wireframe or switching between Matte/Metallic/Glossy/Clay cleanly reverts back to `Original` without mutating textures or losing fidelity.
4. **Explicit glTF MIME Types & Cross-Origin Headers**  
   `/uploads` serves `.glb` as `model/gltf-binary` and `.gltf` as `model/gltf+json` with `Cross-Origin-Resource-Policy: cross-origin`, ensuring deployed Vercel frontends can fetch assets hosted on Render without browser CORS or CORB blocks.
5. **Graceful Local Preview Fallback**  
   If the backend API is temporarily unreachable (e.g., cold start), dropping a local `.glb` file still previews immediately via `URL.createObjectURL` with clear status messaging in the header badge.
6. **Layered Validation & Error Handling**  
   Both frontend and backend validate file extensions (`.glb`/`.gltf`), hex colors, and booleans; Mongoose schema validation enforces data integrity; a single centralized Express error middleware normalizes Multer, Mongoose, CORS, and malformed JSON responses.

---

## 7. Deployment Instructions

### A. MongoDB Atlas (Database)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write privileges.
3. Under **Network Access**, allow connections from your Render server (or `0.0.0.0/0` for demo evaluation).
4. Copy the connection string (`mongodb+srv://...`).

### B. Render (Backend API)
1. Create a new **Web Service** connected to your GitHub repo.
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add environment variables:
   - `MONGODB_URI`: Atlas connection string
   - `CLIENT_ORIGIN`: Your deployed Vercel URL (e.g., `https://prism3d.vercel.app`)
   - `PUBLIC_BASE_URL`: Your Render URL (e.g., `https://prism3d-api.onrender.com`)
   - `MAX_FILE_SIZE_MB`: `50`

> **Production Note on Storage:** Render's free tier uses an ephemeral filesystem, so uploaded `.glb` files persist only until the next container restart/redeploy. For permanent production storage, swap Multer's `diskStorage` in `server/src/middleware/upload.js` with AWS S3 / Cloudflare R2 / Cloudinary using the exact same controller contract.

### C. Vercel (Frontend)
1. Import the GitHub repository in [Vercel](https://vercel.com).
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add environment variable:
   - `VITE_API_BASE_URL`: Your Render backend URL (no trailing slash, e.g., `https://prism3d-api.onrender.com`)
4. Deploy, then copy the live Vercel URL back into Render's `CLIENT_ORIGIN` environment variable.
