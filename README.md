# Pneumonia Detection Using Chest X-rays

This educational project classifies an uploaded chest X-ray as `NORMAL` or `PNEUMONIA`. The frontend uses React and Vite. The Python FastAPI backend runs a traditional machine-learning model.

> This project is for education only. Its dataset contains 12 images and is too small for reliable medical use. Do not use its predictions for diagnosis or treatment decisions.

## Project workflow

```mermaid
flowchart LR
    A[Chest X-ray upload] --> B[React frontend]
    B -->|POST /predict| C[FastAPI backend]
    C --> D[Grayscale and resize<br/>128 x 128 pixels]
    D --> E[HOG feature extraction]
    E --> F[StandardScaler]
    F --> G[Linear SVM]
    G --> H[NORMAL or PNEUMONIA<br/>and SVM margin scores]
    H --> B
    I[images/NORMAL and images/NEUMONIA] --> J[Training script]
    J --> D
    J --> E
    J --> F
    J --> G
    G --> K[Saved model]
    K --> C
```

## Algorithm

The classifier uses **Histogram of Oriented Gradients (HOG)** with a **linear Support Vector Machine (SVM)**. It does not use a neural network.

1. Convert each image to grayscale and resize it to 128 x 128 pixels.
2. Extract HOG features, which describe local edge directions in the image.
3. Standardize the features with `StandardScaler`.
4. Classify the features with a linear SVM using balanced class weights.
5. Return the predicted class and normalized SVM margin scores.

The scores are relative SVM scores, not calibrated medical probabilities. The training script learns from all images in the two class folders.

## Requirements

- Windows and PowerShell
- Python 3.10 or newer
- Node.js 18 or newer with npm
- Internet access for installing Python and JavaScript dependencies

## Run the backend

Open PowerShell in the project root, the directory containing this README. Run these first-time setup commands:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\.venv\Scripts\python.exe -m backend.app.main
```

The final command trains the model automatically if it is missing, then starts the API at `http://127.0.0.1:8000`. Leave this terminal running.

After setup, open PowerShell in the project root and start the API with this single command:

```powershell
.\.venv\Scripts\python.exe -m backend.app.main
```

If you add or change training images, retrain the model with this command:

```powershell
.\.venv\Scripts\python.exe -m backend.app.train
```

Training images belong in `images/NORMAL/` and `images/NEUMONIA/`. The training script also accepts `images/PNEUMONIA/`. The supplied dataset currently has six images per class. The file `normal-chest-xray.jpeg` was placed in `NORMAL` based on its filename. Verify image labels before adding more data.

## Run the frontend

Open a second PowerShell terminal in the project root and run:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The frontend calls the backend at `http://localhost:8000` by default.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Reports whether the trained model is loaded |
| `POST` | `/predict` | Accepts an image in the multipart field named `file` |
| `GET` | `/docs` | Opens interactive API documentation |

The upload endpoint accepts JPEG, PNG, and WebP files up to 10 MB. Example response:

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

## Troubleshooting

- **Module import fails:** Run the backend command from the project root with the `backend.app.main` module path shown above.
- **The virtual environment or packages are missing:** Run the first-time setup commands above from the project root.
- **The health endpoint says `model_not_trained`:** Run the backend start command above. It trains the model automatically when the model file is missing.
- **The frontend cannot connect:** Keep the backend terminal open and visit `http://127.0.0.1:8000/health`. It should report `"status":"ready"` after training.

## Limitations and privacy

The small dataset does not represent the range of scanners, patients, or disease presentations. The model can make mistakes. It is not clinically validated.

Prediction uploads are processed in memory and are not saved by the application. Only use images you are authorized to handle. Check the dataset license and remove identifying information before sharing medical images.

## License

No license is specified. Confirm the rights to the code and images before publishing under a license.
