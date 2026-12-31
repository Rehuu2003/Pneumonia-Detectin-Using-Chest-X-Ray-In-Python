"""FastAPI endpoints for the HOG + SVM chest X-ray classifier."""

import os
from pathlib import Path

import joblib
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .classifier import image_features

BACKEND_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = Path(os.getenv("MODEL_PATH", BACKEND_DIR / "models" / "pneumonia_svm.joblib"))
MAX_UPLOAD_BYTES = 10 * 1024 * 1024

app = FastAPI(title="Pneumonia X-ray Classifier", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(","),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

_model = None


def get_model():
    global _model
    if _model is None and MODEL_PATH.exists():
        _model = joblib.load(MODEL_PATH)
    return _model


@app.get("/health")
def health():
    model = get_model()
    return {
        "status": "ready" if model is not None else "model_not_trained",
        "model_loaded": model is not None,
        "model": "HOG + SVM" if model is not None else None,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPEG, PNG, or WebP image.")
    payload = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(payload) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 10 MB limit.")
    if not payload:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")

    try:
        features = image_features(payload).reshape(1, -1)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    model = get_model()
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model artifact is missing. Train it with `python -m app.train` from the backend folder.",
        )

    prediction = str(model.predict(features)[0])
    # Convert the signed binary SVM margin to a normalized display score.
    # These are relative scores, not calibrated clinical probabilities.
    margin = float(np.ravel(model.decision_function(features))[0])
    positive_score = float(1.0 / (1.0 + np.exp(-np.clip(margin, -30, 30))))
    scores = {
        str(model.classes_[0]): 1.0 - positive_score,
        str(model.classes_[1]): positive_score,
    }
    return {
        "prediction": prediction,
        "scores": scores,
        "model": "HOG + SVM",
        "filename": Path(file.filename or "xray").name,
    }


if __name__ == "__main__":
    import uvicorn

    if not MODEL_PATH.exists():
        from .train import main as train_model

        train_model()

    uvicorn.run(f"{__package__}.main:app", host="127.0.0.1", port=8000, reload=True)
