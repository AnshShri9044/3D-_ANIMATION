# 3D Product Viewer (MERN + Three.js)

A full-stack 3D Product Viewer web application built with **React**, **Three.js (React Three Fiber)**, **Node.js**, **Express**, and **MongoDB**.

- **Live Demo:** https://3-d-animation-rouge.vercel.app/
- **Technical Document (PDF):** [docs/Prism3D_Technical_Document.pdf](./docs/Prism3D_Technical_Document.pdf)

## Features

### Mandatory
- Load and render `.glb` / `.gltf` 3D models with auto-centering & scaling
- Interactive `OrbitControls` (rotate, zoom, pan) and ambient + directional lighting
- Local 3D model upload backed by Express + Multer (returns generated file URL)
- Background color picker
- Wireframe mode toggle
- Save & fetch viewer configurations (`backgroundColor`, `wireframeMode`, `timestamp`, `modelUrl`) in MongoDB

### Bonus
- Material finish overrides (original, matte, metallic, glossy, custom tint)
- HDRI environment presets (`studio`, `sunset`, `warehouse`, `dawn`, `none`)
- Interactive 3D hotspots / annotations (add, view, clear)

## Project Structure

```text
3D project/
├── client/          # React + Vite + Three.js (React Three Fiber) frontend
├── server/          # Node.js + Express + MongoDB + Multer backend
├── docs/            # Technical documentation & architecture diagram
└── README.md
```

## Quick Start

See [docs/TECHNICAL_DOC.md](./docs/TECHNICAL_DOC.md) for architecture details, API docs, and deployment instructions.

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # add your MongoDB URI
npm run dev
```

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
