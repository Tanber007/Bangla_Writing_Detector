"""
Intelligent Image Preprocessing Engine for Bangla Handwritten Character Recognition.
Accurately aligns inputs with the BanglaLekha-Isolated training distribution:
1. Standardizes all inputs to Black Background (0) and White Handwriting Strokes (255).
   - If image has bright background (e.g. white canvas or photo of paper), it inverts to black background.
   - If image already has dark background (e.g. dataset PNGs), it preserves the black background.
2. Preserves aspect ratio with generous 15% margins (avoids stretching / distorting character strokes).
3. Resizes to 224x224 RGB.
4. Normalizes with standard ImageNet statistics:
   mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]
5. Returns normalized tensor and a preview thumbnail.
"""

import io
import re
import base64
import numpy as np
from PIL import Image, ImageOps
import torchvision.transforms as transforms
import torch

# Standard PyTorch ImageNet normalization constants
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD  = [0.229, 0.224, 0.225]

val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD)
])

def decode_image(image_input) -> Image.Image:
    """Decodes base64, bytes, or PIL Image into a grayscale PIL Image."""
    if isinstance(image_input, Image.Image):
        img = image_input
    elif isinstance(image_input, str):
        if "base64," in image_input:
            image_input = image_input.split("base64,")[1]
        image_input = re.sub(r'[\r\n\t ]+', '', image_input)
        img_bytes = base64.b64decode(image_input)
        img = Image.open(io.BytesIO(img_bytes))
    elif isinstance(image_input, (bytes, bytearray)):
        img = Image.open(io.BytesIO(image_input))
    else:
        raise ValueError(f"Unsupported image input type: {type(image_input)}")
    
    # Handle alpha channel
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        # Check if alpha channel has black or white strokes
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        img = Image.alpha_composite(bg, rgba).convert("L")
    else:
        img = img.convert("L")
        
    return img

def preprocess_for_inference(image_input, target_size: int = 224):
    """
    Normalizes any handwritten character (dataset image, photo, or canvas drawing)
    to match the BanglaLekha-Isolated training distribution.
    """
    gray_img = decode_image(image_input)
    arr = np.array(gray_img, dtype=np.uint8)
    
    # 1. Determine background brightness by sampling outer border pixels
    h, w = arr.shape
    border = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
    mean_border = float(np.mean(border))
    
    # The training dataset consists of WHITE strokes on a BLACK background.
    # If the border is bright (e.g. white canvas / paper photo), invert to black background:
    if mean_border > 128:
        arr = 255 - arr
        gray_img = Image.fromarray(arr)

    # 2. Smart bounding-box detection & centering with 15% padding
    # Detect all stroke pixels (brightness > 30)
    coords = np.argwhere(arr > 30)
    if len(coords) > 0:
        y_min, x_min = coords.min(axis=0)
        y_max, x_max = coords.max(axis=0)
        bbox_h = y_max - y_min
        bbox_w = x_max - x_min
        dim = max(bbox_h, bbox_w, 10)
        pad = int(dim * 0.15)
        
        cx = (x_min + x_max) // 2
        cy = (y_min + y_max) // 2
        half_side = (dim // 2) + pad
        side = half_side * 2
        
        # Center the cropped stroke in a square black canvas
        square_img = Image.new("L", (side, side), 0)
        src_x1 = max(0, cx - half_side)
        src_y1 = max(0, cy - half_side)
        src_x2 = min(w, cx + half_side)
        src_y2 = min(h, cy + half_side)
        
        patch = Image.fromarray(arr[src_y1:src_y2, src_x1:src_x2])
        dst_x = src_x1 - (cx - half_side)
        dst_y = src_y1 - (cy - half_side)
        square_img.paste(patch, (dst_x, dst_y))
    else:
        # Fallback if image is completely blank
        square_img = Image.fromarray(arr)
    
    # 3. High quality resize to 224x224
    resized_img = square_img.resize((target_size, target_size), Image.Resampling.LANCZOS)
    
    # 4. Generate UI preview thumbnail
    buffered = io.BytesIO()
    resized_img.save(buffered, format="JPEG", quality=90)
    preview_base64 = "data:image/jpeg;base64," + base64.b64encode(buffered.getvalue()).decode("utf-8")
    
    # 5. Convert to 3-channel RGB & PyTorch Normalized Tensor
    rgb_img = resized_img.convert("RGB")
    tensor = val_transform(rgb_img).unsqueeze(0) # [1, 3, 224, 224]
    
    return tensor, preview_base64
