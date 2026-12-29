"""Train an SVM classifier from images/{NORMAL,NEUMONIA}."""

import argparse
from pathlib import Path

import joblib
import numpy as np
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from .classifier import CLASSES, image_features

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_DIR = BACKEND_DIR.parent
DEFAULT_DATA_DIR = PROJECT_DIR / "images"
DEFAULT_MODEL_PATH = BACKEND_DIR / "models" / "pneumonia_svm.joblib"
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}


def load_dataset(data_dir: Path):
    features, labels = [], []
    counts = {}
    for label in CLASSES:
        # Accept the common misspelling already present in some small demos.
        candidate_dirs = [data_dir / label]
        if label == "PNEUMONIA":
            candidate_dirs.append(data_dir / "NEUMONIA")
        class_dirs = [path for path in candidate_dirs if path.is_dir()]
        paths = sorted(
            image for folder in class_dirs for image in folder.glob("*")
            if image.is_file() and image.suffix.lower() in IMAGE_SUFFIXES
        )
        counts[label] = len(paths)
        for path in paths:
            try:
                features.append(image_features(path.read_bytes()))
                labels.append(label)
            except (OSError, ValueError) as exc:
                print(f"Skipping {path}: {exc}")
    if any(counts[label] == 0 for label in CLASSES):
        raise SystemExit(f"Expected image folders for both classes under {data_dir}: NORMAL and PNEUMONIA (or NEUMONIA).")
    return np.asarray(features), np.asarray(labels), counts


def build_model():
    return make_pipeline(
        StandardScaler(),
        SVC(kernel="linear", C=1.0, probability=False, class_weight="balanced", random_state=42),
    )


def main():
    parser = argparse.ArgumentParser(description="Train a classical HOG + SVM image classifier.")
    parser.add_argument("--data-dir", type=Path, default=DEFAULT_DATA_DIR, help="Folder containing NORMAL/ and PNEUMONIA/.")
    parser.add_argument("--model-path", type=Path, default=DEFAULT_MODEL_PATH, help="Where to save the trained joblib model.")
    args = parser.parse_args()

    X, y, counts = load_dataset(args.data_dir)
    print(f"Loaded {len(y)} images: " + ", ".join(f"{key}={counts[key]}" for key in CLASSES))

    # A small holdout gives a basic smoke-check only. This project's current
    # 12 images are far too few for a meaningful estimate of generalization.
    if min(counts.values()) >= 2 and len(y) >= 8:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.25, random_state=42, stratify=y
        )
        evaluation_model = build_model().fit(X_train, y_train)
        predictions = evaluation_model.predict(X_test)
        print("\nHoldout evaluation (very small sample, not a reliable clinical metric):")
        print(f"Accuracy: {accuracy_score(y_test, predictions):.3f}")
        print("Labels order: " + ", ".join(CLASSES))
        print("Confusion matrix:\n" + str(confusion_matrix(y_test, predictions, labels=CLASSES)))
        print(classification_report(y_test, predictions, labels=CLASSES, zero_division=0))

    final_model = build_model().fit(X, y)
    args.model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(final_model, args.model_path)
    print(f"Saved model to {args.model_path}")


if __name__ == "__main__":
    main()
