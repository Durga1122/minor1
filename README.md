# FruitSight AI

Next.js 16 application with a local SQLite + disk-backed API for uploading, validating, analyzing, saving, and inspecting fruit quality scans, connected server-to-server to the PyTorch `FruitAttentionCNN` FastAPI service.

## Workspace Layout

- **Next.js web app:** `D:\minor\FruitSight`
- **Python FastAPI model service & weights:** `D:\minor\minor`

## Prerequisites

- **Node.js 24+** (uses built-in `node:sqlite`) and `npm`
- **Python 3.10+** with the inference dependencies in `D:\minor\minor\requirements.txt` (`fastapi`, `uvicorn`, `python-multipart`, `pillow`, `numpy`, `torch`, `torchvision`)
- Pre-trained model artifacts in `D:\minor\minor\backend\` (`fruit_attention_cnn_full.pt`, `best_fruit_attention_cnn.pth`, `model_metadata.json`)

## Setup & Run (Two Terminals)

### Terminal 1 — Start the Python Model Service (`D:\minor\minor`)

```powershell
cd D:\minor\minor
pip install -r requirements.txt
python backend_api.py
```

The FastAPI service starts on `http://127.0.0.1:8000`. All model artifact paths resolve relative to `D:\minor\minor`, so you can also launch it from another working directory (for example `uvicorn backend_api:app --app-dir D:\minor\minor --host 127.0.0.1 --port 8000`).

### Terminal 2 — Start the FruitSight Web App (`D:\minor\FruitSight`)

1. Ensure `D:\minor\FruitSight\.env.local` (gitignored) configures external mode:

```env
FRUITSIGHT_ANALYSIS_MODE=external
FRUITSIGHT_MODEL_API_URL=http://127.0.0.1:8000/predict
FRUITSIGHT_MODEL_TIMEOUT_MS=20000
```

2. Install dependencies and start Next.js:

```powershell
cd D:\minor\FruitSight
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```powershell
cd D:\minor\FruitSight
npm run build
npm run start
```

## Model Integration Notes & Limitations

- **Supported classes (16 total):** `Fresh` and `Rotten` across 8 fruit types (`Apple`, `Banana`, `Grape`, `Guava`, `Jujube`, `Orange`, `Pomegranate`, `Strawberry`).
- **Automatic fruit & freshness classification:** The CNN classifies fruit type and freshness directly from the uploaded image across all 16 classes. The fruit selector on `/inspect-fruit` reflects the 8 trained fruit labels for clarity and Demo Fallback mode; it is **not** used by the trained PyTorch model.
- **App-level grade translation:** The model predicts freshness (`Fresh` vs `Rotten`), not formal USDA or commercial grades. FruitSight explicitly translates `Fresh` → `passed` (`Extra Fancy (Grade A)`) and `Rotten` → `culled` (`Culled (Grade B)`) at the application layer.
- **Grad-CAM & unsupported segmentation metrics:** `/predict` generates a `224×224` Grad-CAM overlay hooked on `layer4[-1]`, which FruitSight saves on disk (`./data/uploads/<scanId>-gradcam.png`) and stores as a URL in SQLite. Pixel-level segmentation metrics (`iou`, `areaMm2`, `centroid`) are not produced by this classifier and are left unset rather than invented.
- **Server-to-server architecture:** Next.js `/api/scans` forwards uploaded images to `FRUITSIGHT_MODEL_API_URL` from the server; model files and credentials are never sent to the browser.

## Environment Variables

See `.env.example` for all supported options:

| Variable | Default | Description |
| --- | --- | --- |
| `FRUITSIGHT_DB_PATH` | `./data/fruitsight.db` | Path to the local SQLite database file |
| `FRUITSIGHT_UPLOAD_DIR` | `./data/uploads` | Local directory for uploaded fruit images and Grad-CAM overlays |
| `FRUITSIGHT_MAX_UPLOAD_MB` | `25` | Maximum upload file size in MB |
| `FRUITSIGHT_ANALYSIS_MODE` | `demo` (when no URL set) | Set to `demo` to force demo fallback or `external` to require `FRUITSIGHT_MODEL_API_URL` |
| `FRUITSIGHT_MODEL_API_URL` | unset | HTTP endpoint (`POST multipart/form-data`) for the FastAPI `/predict` service (`http://127.0.0.1:8000/predict`) |
| `FRUITSIGHT_MODEL_API_KEY` | unset | Optional Bearer token sent server-to-server to `FRUITSIGHT_MODEL_API_URL` |
| `FRUITSIGHT_MODEL_TIMEOUT_MS` | `15000` | Timeout in milliseconds for the external model request |

## API Endpoints

- `POST /api/scans` — Validate uploaded image (MIME + magic bytes + dimensions), forward to the configured analysis provider, store image & Grad-CAM PNG on disk, and save scan metadata in SQLite.
- `GET /api/scans` — List saved scans with optional `search`, `cultivar`, and `status` filters.
- `GET /api/scans/[id]` — Retrieve a single saved scan by `id` or `specimenId`.
- `DELETE /api/scans/[id]` — Delete a saved scan and its uploaded/Grad-CAM image files.
- `GET /api/uploads/[filename]` — Serve a locally stored uploaded image or Grad-CAM PNG.
- `GET /api/health` — Verify SQLite, upload storage, and active analysis mode.
