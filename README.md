# Pneumonia Detection from Chest X-rays

A small full-stack educational project that classifies chest X-ray images as `NORMAL` or `PNEUMONIA`. The backend uses a traditional machine-learning pipeline: Histogram of Oriented Gradients (HOG) features with a linear Support Vector Machine (SVM). It does not use a neural network.

> **Medical safety:** This project is a learning demonstration only. The included dataset has just 12 images, so its predictions and holdout metrics are not clinically meaningful. Do not use it for diagnosis, treatment, or medical decisions.

## Project structure

```text
backend/              FastAPI service, HOG/SVM training code, dependencies
frontend/             React + Vite user interface
images/
  NORMAL/             Labeled normal X-ray images
  NEUMONIA/           Labeled pneumonia X-ray images
```

The training script accepts either `PNEUMONIA/` or the existing `NEUMONIA/` spelling for the positive class. The provided dataset currently contains 6 images in each class. The file `normal-chest-xray.jpeg` was moved from the pneumonia folder to `NORMAL/` because its filename explicitly identified it as a normal image. Please verify labels against a trusted source before using this data for any further work.

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer and npm

## 1. Set up and train the backend

On Windows, from the repository root, start everything needed for the backend with one command:

```powershell
.\run_backend.bat
```

The launcher creates a virtual environment, installs dependencies when needed, trains the model if no model artifact exists, and starts the API. Leave that terminal open while using the frontend. The manual setup below is useful when you want to run each step separately.

From the repository root, create and activate a virtual environment, then install the Python dependencies.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Train the classifier. By default, it reads the repository's `images/` directory and saves the model to `backend/models/pneumonia_svm.joblib`.

```powershell
python -m app.train
```

The script prints a small stratified holdout evaluation and then trains the final model on all available images. The holdout result is only a smoke check because the dataset is extremely small. For a meaningful model, collect a larger, representative, properly split dataset before interpreting performance.

Start the API from the `backend` folder.

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API endpoints:

- `GET http://localhost:8000/health` reports whether a model artifact is available.
- `POST http://localhost:8000/predict` accepts an image as multipart form field `file`.
- `http://localhost:8000/docs` provides interactive API documentation.

## 2. Start the frontend

In a second terminal, from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The frontend calls `http://localhost:8000` by default. To change the API base URL, copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_API_URL`.

## Classifier details

Each image is converted to grayscale, resized to 128 × 128 pixels, and transformed into a HOG descriptor. A scikit-learn pipeline standardizes the descriptors and fits a linear SVM with class-balanced weights. The API returns the predicted class and normalized SVM margin scores. These scores are not calibrated probabilities or medical confidence values.

## Dataset and privacy

Keep training images in `images/NORMAL/` and `images/PNEUMONIA/` (the existing `images/NEUMONIA/` folder is supported too). Supported image formats are JPEG, PNG, and WebP. The API accepts images up to 10 MB. It processes the uploaded image in memory and does not save prediction uploads.

Use only images you are authorized to handle. Remove personal or identifying information from medical images before sharing the repository. Dataset licensing and provenance should be documented before public distribution.

## Development checks

Build the frontend with:

```powershell
cd frontend
npm run build
```

The backend can be syntax checked from the `backend` directory with:

```powershell
python -m compileall app
```

## License

No license is currently specified. Add a license only after confirming rights to the source code and image dataset.
