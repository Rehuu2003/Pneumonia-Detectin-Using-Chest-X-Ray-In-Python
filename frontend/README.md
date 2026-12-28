# PneumoScan — Frontend (React + Tailwind CSS)

A simple, clean, and professional frontend for **Pneumonia Detection Using Chest X-Ray**.

## Features

- **Drag & Drop X-Ray Upload** (JPEG, PNG, WebP, up to 10 MB)
- **Built-in Radiograph Viewer** with contrast boost, grayscale invert, and zoom controls
- **4 Sample Radiographs** copied from `../images/` for quick one-click testing
- **Clear Prediction Results** with verdict badge, confidence score, and probability breakdown bars
- **Demo Mode & Live Python API Mode** — works out of the box with simulated results and connects directly to your FastAPI/Flask ML backend via the top-right settings button
- **Session Scan History** and downloadable plain-text report

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite (default: `http://localhost:5173`).

## Connecting Your Python ML Backend

Click **Demo Mode** in the top-right corner, switch to **Live Python API**, and enter your endpoint URL (e.g. `http://localhost:8000/predict`).

You can also set a default URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/predict
```

### Expected API Contract

- **Method:** `POST`
- **Body:** `multipart/form-data` with field name `file`
- **Response JSON (any of these formats work):**

```json
{
  "prediction": "PNEUMONIA",
  "confidence": 0.94,
  "probabilities": {
    "normal": 0.06,
    "pneumonia": 0.94
  }
}
```

> Make sure your Python server enables CORS for `http://localhost:5173`.

### Example FastAPI Endpoint

```python
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()
    # Replace with your trained model inference:
    prob_pneumonia = 0.92
    prob_normal = 1.0 - prob_pneumonia
    return {
        "prediction": "PNEUMONIA" if prob_pneumonia >= 0.5 else "NORMAL",
        "confidence": max(prob_pneumonia, prob_normal),
        "probabilities": {
            "normal": prob_normal,
            "pneumonia": prob_pneumonia,
        },
    }
```

## Disclaimer

This interface is for educational and research demonstration only and is not intended for clinical diagnosis or medical decision-making.
