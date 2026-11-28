"""
FastAPI Server for Bangla Handwritten Character Recognition.
Provides:
- POST /api/predict: Multi-model inference + champion consensus
- GET  /api/models: Status and metrics for all 4 vision models
- GET  /api/classes: Complete 50-class catalog with pronunciations
- GET  /api/samples: 1-click test character samples
- GET  /api/health: Health check
- Serves compiled frontend static assets if available
"""

import os
import io
import time
import base64
from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from PIL import Image, ImageDraw, ImageFont

from class_mapping import BANGLA_CLASSES
from preprocessor import preprocess_for_inference, decode_image
from model_manager import MultiModelInferenceEngine, MODEL_SPECS

# Global inference engine
engine: Optional[MultiModelInferenceEngine] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global engine
    print("=" * 60)
    print("🚀 Initializing Multi-Model Engine across all 4 architectures...")
    print("=" * 60)
    engine = MultiModelInferenceEngine()
    print("=" * 60)
    print(f"✨ Engine ready! {len(engine.models)}/4 Models loaded on {engine.device}")
    print("=" * 60)
    yield
    print("🛑 Shutting down engine...")

app = FastAPI(
    title="Bangla Handwriting Recognition API",
    description="Multi-Model Vision Suite (VGG-16, DenseNet-121, MobileNetV3, ResNet-34) with Champion Ensemble",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for local dev and cloud deployment (Vercel, Hugging Face, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    image: str # Base64 encoded string

@app.get("/")
def read_root():
    # If compiled frontend exists, serve it; otherwise return API info
    static_index = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist", "index.html"))
    if os.path.exists(static_index):
        return FileResponse(static_index)
    return {
        "status": "online",
        "service": "Bangla Handwriting Multi-Model Recognition API",
        "models": list(MODEL_SPECS.keys()),
        "docs": "/docs",
        "endpoints": ["/api/predict", "/api/models", "/api/classes", "/api/samples", "/api/health"]
    }

@app.get("/api/health")
def health_check():
    global engine
    active_count = len(engine.models) if engine else 0
    total = active_count if os.environ.get("LOW_MEMORY_MODE", "true").lower() in ("true", "1", "yes") else len(MODEL_SPECS)
    return {
        "status": "healthy" if active_count > 0 else "loading",
        "device": str(engine.device) if engine else "unknown",
        "active_models": active_count,
        "total_expected": total
    }

@app.get("/api/models")
def get_models():
    global engine
    if not engine:
        raise HTTPException(status_code=503, detail="Inference engine not ready")
    return {
        "models": engine.model_status,
        "device": str(engine.device),
        "count": len(engine.models)
    }

@app.get("/api/classes")
def get_classes():
    return {
        "classes": BANGLA_CLASSES,
        "count": len(BANGLA_CLASSES)
    }

SAMPLE_DIR = os.path.join(os.path.dirname(__file__), "sample_images")

def _get_sample_image_base64(folder_id: str) -> Optional[str]:
    """Reads a real handwritten dataset image for the given class folder and returns base64."""
    img_path = os.path.join(SAMPLE_DIR, f"{folder_id}.png")
    if os.path.exists(img_path):
        with open(img_path, "rb") as f:
            encoded = base64.b64encode(f.read()).decode("utf-8")
            return f"data:image/png;base64,{encoded}"
    return None

@app.get("/api/samples")
def get_sample_characters():
    sample_chars = [
        {"folder": "12", "char": "ক", "name": "Ka", "type": "Consonant"},
        {"folder": "1",  "char": "অ", "name": "Shoro O", "type": "Vowel"},
        {"folder": "2",  "char": "আ", "name": "Shoro Aa", "type": "Vowel"},
        {"folder": "34", "char": "ব", "name": "Ba", "type": "Consonant"},
        {"folder": "36", "char": "ম", "name": "Ma", "type": "Consonant"},
        {"folder": "38", "char": "র", "name": "Ra", "type": "Consonant"},
    ]
    
    samples_with_images = []
    for s in sample_chars:
        try:
            b64_img = _get_sample_image_base64(s["folder"])
            samples_with_images.append({**s, "image_base64": b64_img})
        except Exception:
            samples_with_images.append({**s, "image_base64": None})
            
    return {"samples": samples_with_images}

@app.post("/api/predict")
async def predict_character(request: Request):
    global engine
    if not engine or not engine.models:
        raise HTTPException(status_code=503, detail="Models are still loading or unavailable")

    raw_image_data = None
    content_type = request.headers.get("content-type", "")

    if "multipart/form-data" in content_type:
        form = await request.form()
        uploaded_file = form.get("file")
        if uploaded_file and hasattr(uploaded_file, "read"):
            raw_image_data = await uploaded_file.read()
        elif "image" in form:
            raw_image_data = form.get("image")
    elif "application/json" in content_type:
        try:
            body = await request.json()
            raw_image_data = body.get("image")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid JSON body: {str(e)}")
    else:
        # Fallback to direct body reading
        try:
            body = await request.json()
            raw_image_data = body.get("image")
        except Exception:
            raw_image_data = await request.body()

    if not raw_image_data:
        raise HTTPException(status_code=400, detail="No image provided. Pass a file upload or base64 JSON payload.")

    try:
        t_pre = time.time()
        tensor, preview_base64 = preprocess_for_inference(raw_image_data, target_size=224)
        preprocess_ms = round((time.time() - t_pre) * 1000, 1)

        t_inf = time.time()
        results = engine.predict(tensor)
        inference_ms = round((time.time() - t_inf) * 1000, 1)

        return {
            "success": True,
            "champion": results["champion"],
            "models": results["models"],
            "models_count": results["models_count"],
            "preprocess_latency_ms": preprocess_ms,
            "inference_latency_ms": inference_ms,
            "total_latency_ms": round(preprocess_ms + inference_ms, 1),
            "preprocessed_image": preview_base64
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

# Mount static files if frontend build exists
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))

if __name__ == "__main__":
    import uvicorn
    # Automatically adapts to Hugging Face Spaces (port 7860) or local (port 8000)
    default_port = 7860 if os.environ.get("SPACE_ID") else 8000
    port = int(os.environ.get("PORT", default_port))
    uvicorn.run(app, host="0.0.0.0", port=port)
