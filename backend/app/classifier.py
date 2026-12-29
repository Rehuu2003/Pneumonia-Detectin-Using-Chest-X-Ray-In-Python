"""HOG feature extraction and SVM classification helpers."""

from io import BytesIO

import numpy as np
from PIL import Image, UnidentifiedImageError
from skimage.feature import hog

IMAGE_SIZE = (128, 128)
CLASSES = ("NORMAL", "PNEUMONIA")


def image_features(image_bytes: bytes) -> np.ndarray:
    """Convert an image to a normalized HOG descriptor for the SVM."""
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            grayscale = image.convert("L").resize(IMAGE_SIZE, Image.Resampling.LANCZOS)
            pixels = np.asarray(grayscale, dtype=np.uint8)
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValueError("The uploaded file is not a readable image.") from exc

    descriptor = hog(
        pixels,
        orientations=9,
        pixels_per_cell=(8, 8),
        cells_per_block=(2, 2),
        block_norm="L2-Hys",
        feature_vector=True,
    )
    return descriptor.astype(np.float32)
