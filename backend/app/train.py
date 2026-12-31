"""Train the HOG + linear SVM model from the images folder."""

from pathlib import Path

import joblib
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from .classifier import CLASSES, image_features

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_DIR = BACKEND_DIR.parent
IMAGE_DIR = PROJECT_DIR / "images"
MODEL_PATH = BACKEND_DIR / "models" / "pneumonia_svm.joblib"
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp"}


def main():
    features = []
    labels = []

    for label in CLASSES:
        folders = [IMAGE_DIR / label]
        if label == "PNEUMONIA":
            folders.append(IMAGE_DIR / "NEUMONIA")

        image_paths = sorted(
            path
            for folder in folders
            if folder.exists()
            for path in folder.iterdir()
            if path.is_file() and path.suffix.lower() in IMAGE_TYPES
        )

        if not image_paths:
            raise SystemExit(f"No {label} images found in {IMAGE_DIR}.")

        for path in image_paths:
            features.append(image_features(path.read_bytes()))
            labels.append(label)

    model = make_pipeline(
        StandardScaler(),
        SVC(kernel="linear", class_weight="balanced"),
    )
    model.fit(np.asarray(features), np.asarray(labels))

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print(f"Trained on {len(labels)} images and saved the model to {MODEL_PATH}.")


if __name__ == "__main__":
    main()
