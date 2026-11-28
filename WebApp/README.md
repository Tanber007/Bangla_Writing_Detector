# ✍️ BanglaLekha AI — Multi-Model Champion Web Application

A production-grade, single-page application (SPA) for **Bengali Handwritten Character Recognition** combining **4 distinct deep vision architectures** trained on 50 alphabet classes (100k images).

---

## 🏆 Vision Architecture Benchmark

| Architecture | Parameters / Weights | Validation Accuracy | Role in Ensemble |
| :--- | :--- | :--- | :--- |
| **VGG-16 (Batch Normalization)** | 537.9 MB | **98.27%** | Lead Anchor Model (Weight: 0.45) |
| **DenseNet-121** | 28.6 MB | **95.15%** | Dense Feature Consensus (Weight: 0.25) |
| **MobileNetV3-Large** | 17.3 MB | **94.71%** | High-Speed Edge Validator (Weight: 0.15) |
| **ResNet-34** | 85.4 MB | **94.47%** | Residual Pattern Validator (Weight: 0.15) |

---

## ⚡ Quick Start: Run Locally (Windows)

To run the entire system on your local machine with 1-click:

1. Double-click **`run_app.bat`** inside `G:\Rudro\Hand_Writing_Detector\WebApp`.
2. This launches:
   * **Backend:** FastAPI on `http://localhost:8000` (auto-loads models from `G:\Rudro\Hand_Writing_Detector`)
   * **Frontend:** Vite SPA on `http://localhost:3000`
   * Automatically opens your default web browser to `http://localhost:3000`.

---

## 🌐 Cloud Deployment Guide

You can host this application across two free cloud services:
* **Backend Models API:** Hosted on **Hugging Face Spaces** (Free 16 GB RAM + 2 vCPU).
* **Frontend Single-Page App:** Hosted on **Vercel** (Global edge CDN).

---

### Part 1: Deploy Backend to Hugging Face Spaces (Free 16GB RAM)

1. **Create a Hugging Face Space:**
   * Go to [Hugging Face Spaces](https://huggingface.co/spaces) and click **Create new Space**.
   * Space Name: e.g., `bangla-handwriting-api`.
   * License: `MIT`.
   * Space SDK: Select **Docker** -> **Blank**.
   * Hardware: **CPU Basic (Free - 16 GB RAM, 2 vCPU)**.
   * Click **Create Space**.

2. **Upload Backend Files & Models:**
   * In your Space repository, clone it locally or upload via Git:
     ```bash
     git clone https://huggingface.co/spaces/<your-username>/bangla-handwriting-api
     cd bangla-handwriting-api
     ```
   * Copy the contents of `G:\Rudro\Hand_Writing_Detector\WebApp\backend\` into this folder:
     * `Dockerfile`
     * `README.md`
     * `requirements.txt`
     * `app.py`
     * `model_manager.py`
     * `preprocessor.py`
     * `class_mapping.py`
   * Copy the 4 model artifact folders (`vgg16_bn_artifacts`, `densenet121_artifacts`, etc.) from `G:\Rudro\Hand_Writing_Detector` into the repo.
   * Because `vgg16_bn` is >500MB, ensure **Git LFS** is enabled:
     ```bash
     git lfs install
     git lfs track "*.pth"
     git add .gitattributes
     git add .
     git commit -m "Deploy multi-model vision backend"
     git push origin main
     ```
3. **Copy your Public API URL:**
   * Once built, Hugging Face gives you a permanent URL, for example:
     `https://<your-username>-bangla-handwriting-api.hf.space`

---

### Part 2: Deploy Frontend to Vercel

1. **Push Frontend to GitHub:**
   * Push the `G:\Rudro\Hand_Writing_Detector\WebApp\frontend` folder to a GitHub repository (e.g. `bangla-handwriting-frontend`).

2. **Import to Vercel:**
   * Go to [Vercel Dashboard](https://vercel.com) and click **Add New Project**.
   * Select your GitHub repository.
   * Framework Preset: **Vite** (auto-detected).
   * Root Directory: `./` (or `frontend` if whole repo is uploaded).
   * In **Environment Variables**, add:
     * **Key:** `VITE_API_URL`
     * **Value:** Your Hugging Face Spaces URL (e.g. `https://<your-username>-bangla-handwriting-api.hf.space`)
   * Click **Deploy**!

3. **Done!**
   * Vercel will provide an instant URL like `https://bangla-handwriting-frontend.vercel.app`.
   * Any drawing or uploaded image on Vercel will query your 4 PyTorch models on Hugging Face Spaces and display the real-time comparison and champion decision!
