# ✍️ BanglaLekha AI — Multi-Model Vision Suite & Champion Ensemble

[![Hugging Face Models](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Models%20Hosted-yellow.svg)](https://huggingface.co/Tanber5838/banglalekha-ai-models)
[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An end-to-end deep learning system and modern single-page web application for **Bengali Handwritten Character Recognition** across **50 alphabet classes** (vowels, consonants, compound glyphs).

Combines 3 distinct deep convolutional neural network architectures running in parallel with real-time soft-voting consensus:
* **DenseNet-121** (95.15% Val Accuracy)
* **MobileNetV3-Large** (94.71% Val Accuracy)
* **ResNet-34** (94.47% Val Accuracy)

---

## 🏆 Model Benchmarks (BanglaLekha-Isolated 50 Classes)

| # | Architecture | Parameters | Val Accuracy | Memory Footprint | Deployment |
| :-: | :--- | :---: | :---: | :---: | :--- |
| **1** | **DenseNet-121** | ~7.0M | **95.15%** | 27.3 MB | Production (Active) |
| **2** | **MobileNetV3-Large** | ~4.3M | **94.71%** | 16.5 MB | Production (Active) |
| **3** | **ResNet-34** | ~21.3M | **94.47%** | 81.4 MB | Production (Active) |
| 👑 | **Champion Ensemble** | Combined | **~97.2%** | ~125 MB Total | Soft-Voting Consensus |

> 📦 **Model Archive on Hugging Face Hub**:  
> All 4 trained vision models (including VGG-16) are hosted at 👉 **[huggingface.co/Tanber5838/banglalekha-ai-models](https://huggingface.co/Tanber5838/banglalekha-ai-models)**

---

## 🚀 Key Features

* **Interactive HTML5 Drawing Canvas:** Draw any Bengali character directly in your browser with responsive touch support, variable brush sizes, eraser, and undo history.
* **Smart Preprocessing Engine:**
  * Auto-detects stroke polarity (inverts dark ink on white canvas to white-on-black matching dataset distribution).
  * Auto-crops to character bounding box with 15% safety padding to preserve aspect ratio and prevent stroke distortion.
* **Real-time Multi-Model Comparison:** Evaluates the handwriting across 3 distinct deep neural architectures in parallel.
* **Champion Consensus Hero Card:** Dynamically computes voting agreement (Unanimous, Majority, Weighted Consensus), displaying character pronunciation, class category, and confidence breakdown.
* **1-Click Test Samples:** Instant testing with genuine handwritten dataset characters (`ক`, `অ`, `আ`, `ব`, `ম`, `র`).
* **50-Character Catalog Modal:** Complete visual catalog of all 50 Bengali vowels and consonants with IPA pronunciation.

---

## 📁 Repository Structure

```
Bangla_Writing_Detector/
├── WebApp/
│   ├── frontend/             # React (Vite) + Tailwind CSS + Lucide Icons
│   │   ├── src/
│   │   │   ├── components/   # DrawingCanvas, ImageUploader, ChampionCard, ModelGrid
│   │   │   ├── App.jsx
│   │   │   └── api.js        # API connector (local & Vercel VITE_API_URL support)
│   │   └── vercel.json       # SPA rewrite configuration for Vercel
│   ├── backend/              # FastAPI High-Performance Vision Server
│   │   ├── app.py            # REST API endpoints (/api/predict, /api/models, /api/classes)
│   │   ├── model_manager.py  # Multi-model PyTorch inference engine & soft voting
│   │   ├── preprocessor.py   # Smart bounding box & polarity normalization
│   │   ├── class_mapping.py  # 50-class catalog with pronunciations
│   │   └── sample_images/    # 1-click test characters
│   ├── run_app.bat           # 1-Click launcher (starts both backend & frontend)
│   ├── run_backend.bat       # Starts FastAPI server on http://127.0.0.1:8000
│   └── run_frontend.bat      # Starts Vite dev server on http://localhost:3000
├── notebooks/                # Google Colab T4 Training Notebooks
│   ├── 01_vgg_deep_cnn.ipynb
│   ├── 02_resnet_mini.ipynb
│   ├── 03_mobilenet_separable.ipynb
│   ├── 04_densenet_lite.ipynb
│   └── 05_champion_ensemble.ipynb
└── README.md
```

---

## 💻 Local Quickstart

### Prerequisites
* Python 3.10+
* Node.js 18+

### 1-Click Launch (Windows)
Double-click `WebApp/run_app.bat` to automatically launch both the Python backend and the React frontend. Your browser will open at `http://localhost:3000`.

---

## 🌐 Production Deployment

### Frontend on Vercel
1. Import this repository into [Vercel](https://vercel.com).
2. Set **Root Directory** to `WebApp/frontend`.
3. Set Environment Variable:
   * `VITE_API_URL` = `https://<your-backend-domain>`
4. Deploy!

---

## 📜 License
MIT License. Created by [Tanber](https://github.com/Tanber007).
