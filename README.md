# Pneumonia Detection Using Chest X-rays

A full-stack educational project that classifies an uploaded chest X-ray as `NORMAL` or `PNEUMONIA`. The frontend is built with React and Vite. The backend is a Python FastAPI service that uses a traditional machine-learning classifier.

> **Educational use only.** The included dataset has only 12 images. This project is not clinically validated and must not be used to diagnose or make medical decisions.

## How the project works

```mermaid
flowchart LR
    A[Choose chest X-ray] --> B[React frontend]
    B -->|POST /predict<br/>image file| C[FastAPI backend]
    C --> D[Convert to grayscale<br/>resize to 128 x 128]
    D --> E[HOG feature extraction]
    E --> F[Standardize features]
    F --> G[Linear SVM classifier]
    G --> H[NORMAL or PNEUMONIA<br/>plus SVM margin scores]
    H --> B
    I[images/NORMAL and images/NEUMONIA] --> J[Training script]
    J --> D
    J --> E
    J --> F
    J --> G
    G --> K[Saved model artifact]
    K --> C
```

## Algorithm used

This project uses **Histogram of Oriented Gradients (HOG) feature extraction with a linear Support Vector Machine (SVM) classifier**. It does not use a neural network or deep learning.

1. The image is converted to grayscale and resized to 128 × 128 pixels.
2. HOG describes local image edges and their directions. The settings are 9 orientations, 8 × 8 pixel cells, and 2 × 2 cell blocks.
3. `StandardScaler` standardizes the HOG feature values.
4. A linear SVM separates the feature vectors into the two image classes. It uses balanced class weights.
5. The API returns the predicted class and normalized SVM margin scores for both classes. These scores are relative model scores, not calibrated probabilities.

The training script prints a stratified 25% holdout check when the dataset is large enough, then trains the saved model on all available labeled images. With the current 12 images, the holdout contains only three images and its results are not a reliable measure of model quality.

## Project layout

```text
backend/
  app/
    classifier.py       Image preprocessing and HOG features
    main.py             FastAPI health and prediction endpoints
    train.py            Dataset loading and SVM training
  models/               Saved model is created here after training
  requirements.txt      Python dependencies
frontend/
  src/                  React interface
  package.json          Frontend scripts and dependencies
images/
  NORMAL/               Normal X-ray training examples
  NEUMONIA/             Pneumonia X-ray training examples
run_backend.bat         One-command Windows backend launcher
```

The training script accepts either `NEUMONIA/` or `PNEUMONIA/` as the positive class folder. The current dataset has 6 images per class. The file `normal-chest-xray.jpeg` was moved to the `NORMAL` folder because its filename identified it as a normal image. Review all labels against a trusted source before training on additional data.

## Requirements

- Windows with PowerShell for `run_backend.bat`
- Python 3.10 or newer
- Node.js 18 or newer with npm
- Internet access on first backend setup so pip can install the Python packages

## Run the project

### 1. Start the backend

Open PowerShell in the repository root, the folder containing `run_backend.bat`, and run:

```powershell
.\run_backend.bat
```

On first run, the launcher creates `backend/.venv`, installs the Python requirements, trains the model if the model file is missing, and starts the API at `http://127.0.0.1:8000`. Keep this terminal open.

If PowerShell says the batch file cannot be found, first move to the project root:

```powershell
Set-Location "E:\Pneumonia-Detectin-Using-Chest-X-Ray-In-Python"
Test-Path .\run_backend.bat
.\run_backend.bat
```

`Test-Path` should print `True`. If it prints `False`, PowerShell is not in the folder containing the launcher.

### 2. Start the frontend

Open a second terminal in the repository root and run:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`. The frontend sends uploaded images to `http://localhost:8000/predict`.

### 3. Try a prediction

Choose a JPEG, PNG, or WebP chest X-ray up to 10 MB, then select **Analyze X-ray**. The result panel displays the predicted class and the two normalized SVM margin scores.

## Run each backend step manually

If you want to install and start the backend without the launcher, run these commands from the repository root:

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m app.train
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

To retrain after changing the images, stop the API, open a terminal in `backend`, and run:

```powershell
.\.venv\Scripts\python.exe -m app.train
```

Then start the API again. The model file is ignored by Git and is generated locally during training.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Reports whether a trained model is loaded |
| `POST` | `/predict` | Accepts an image in multipart form field `file` and returns its classification |
| `GET` | `/docs` | Opens FastAPI's interactive API documentation |

Example prediction response:

```json
{
  "prediction": "NORMAL",
  "scores": {
    "NORMAL": 0.73,
    "PNEUMONIA": 0.27
  },
  "model": "HOG + SVM",
  "filename": "chest-xray.png"
}
```

The score values sum to 1 and are derived from the SVM margin for display. They are not medically calibrated probabilities.

## Troubleshooting

- **`run_backend.bat` cannot be found:** In PowerShell, change to the repository root with `Set-Location "E:\Pneumonia-Detectin-Using-Chest-X-Ray-In-Python"`, then run `Test-Path .\run_backend.bat`.
- **First launch cannot install requirements:** Check your internet connection, then run `.\run_backend.bat` again. The launcher retries setup when required packages are missing.
- **Frontend reports that the backend is unavailable:** Leave the backend terminal running and check `http://127.0.0.1:8000/health`. It should return `"status":"ready"`.
- **Health reports `model_not_trained`:** From the repository root, run `Set-Location backend` followed by `.\.venv\Scripts\python.exe -m app.train`, then restart the backend.
- **PowerShell blocks `npm`:** Run `npm.cmd install` and `npm.cmd run dev` from the `frontend` folder.

## Data, limitations, and privacy

The included dataset is very small and may not represent different scanners, patient populations, image views, or disease presentations. The model can make incorrect predictions, and its scores should not be interpreted as clinical confidence. Use a larger, well-labeled, representative dataset and appropriate validation for machine-learning study.

Uploaded prediction images are processed in memory by the API and are not saved by the application. Only use images you are authorized to handle. Check dataset licensing and remove identifying information before distributing medical images.

## License

No license is currently specified. Confirm rights to the source code and image dataset before publishing under a license.
