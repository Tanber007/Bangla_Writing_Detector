---
title: Bangla Handwriting Multi-Model API
emoji: ✍️
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
license: mit
---

# ✍️ Bangla Handwriting Recognition — Multi-Model Champion API

High-performance vision API combining 4 deep neural network architectures trained on 50 Bengali handwritten characters (BanglaLekha-Isolated):
* **VGG-16 (BN)** — 98.27% Val Accuracy
* **DenseNet-121** — 95.15% Val Accuracy
* **MobileNetV3-Large** — 94.71% Val Accuracy
* **ResNet-34** — 94.47% Val Accuracy

### API Endpoints:
- `POST /api/predict`: Takes an image (file or base64) and returns individual model predictions + Champion consensus.
- `GET /api/models`: Health & benchmark metrics for all 4 models.
- `GET /api/classes`: Catalog of all 50 Bengali alphabet classes with pronunciations.
- `GET /api/samples`: 1-click test characters.
- `GET /docs`: Interactive Swagger OpenAPI documentation.
