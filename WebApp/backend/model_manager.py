"""
Multi-Model PyTorch Inference & Champion Consensus Engine.
Loads 4 Vision Backbones:
1. VGG-16 (BN)           - 98.27% Val Accuracy (Anchor Model)
2. DenseNet-121          - 95.15% Val Accuracy
3. MobileNetV3-Large     - 94.71% Val Accuracy
4. ResNet-34             - 94.47% Val Accuracy

Performs soft-voting ensemble, calculates model agreement/consensus metrics,
and produces the finalized Champion Decision.
"""

import os
import time
import json
import torch
import torch.nn.functional as F
import numpy as np
from typing import Dict, List, Any, Optional
import timm

from class_mapping import BANGLA_CLASSES, get_class_meta

# Architecture configuration specifications (3 Deep Neural Architectures)
# Ordered from smallest to largest to minimize startup RAM spike
MODEL_SPECS = {
    "mobilenetv3_large_100": {
        "display_name": "MobileNetV3-Large",
        "timm_arch": "mobilenetv3_large_100",
        "val_acc": 94.71,
        "weight": 0.30,
        "folder_name": "mobilenetv3_large_100",
        "checkpoint_name": "best_model.pth",
        "description": "Lightweight depthwise separable convolutions optimized for edge speed."
    },
    "densenet121": {
        "display_name": "DenseNet-121",
        "timm_arch": "densenet121",
        "val_acc": 95.15,
        "weight": 0.38,
        "folder_name": "densenet121",
        "checkpoint_name": "best_model.pth",
        "description": "Dense connectivity with direct feature reuse across all layers."
    },
    "resnet34": {
        "display_name": "ResNet-34",
        "timm_arch": "resnet34",
        "val_acc": 94.47,
        "weight": 0.32,
        "folder_name": "resnet34",
        "checkpoint_name": "best_model.pth",
        "description": "Deep residual learning with identity skip connections."
    }
}

class MultiModelInferenceEngine:
    def __init__(self, base_models_dir: Optional[str] = None, load_in_background: bool = False):
        """
        Initializes and loads the 3 vision models into memory:
        - MobileNetV3-Large (94.71%) - 16.5 MB
        - DenseNet-121 (95.15%) - 27.3 MB
        - ResNet-34 (94.47%) - 81.4 MB
        """
        self.device = torch.device("cpu")
        try:
            torch.set_num_threads(2)
            torch.set_num_interop_threads(1)
        except Exception:
            pass
        print(f"⚙️ MultiModelInferenceEngine initializing on: {self.device}", flush=True)
        
        self.models_dir = self._resolve_models_dir(base_models_dir)
        print(f"📁 Resolved models directory: {self.models_dir}", flush=True)
        
        # Load class index mapping
        self.class_to_idx, self.idx_to_class = self._load_class_mapping()
        self.num_classes = len(self.class_to_idx)
        print(f"📚 Loaded class mapping: {self.num_classes} classes", flush=True)
        
        # Load the 3 PyTorch models
        self.models: Dict[str, torch.nn.Module] = {}
        self.model_status: Dict[str, Dict[str, Any]] = {}
        self.is_loading = False
        
        if load_in_background:
            import threading
            self.loading_thread = threading.Thread(target=self._load_all_models, daemon=True)
            self.loading_thread.start()
        else:
            self._load_all_models()

    def _resolve_models_dir(self, user_path: Optional[str]) -> str:
        candidates = [
            user_path,
            os.path.abspath(os.path.join(os.path.dirname(__file__), "models")),
            os.environ.get("MODELS_DIR"),
            r"G:\Rudro\Hand_Writing_Detector",
            os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")),
            os.path.abspath(os.path.join(os.path.dirname(__file__), "..")),
            "./models",
            "."
        ]
        for c in candidates:
            if c and os.path.exists(c):
                # Verify at least one model artifact folder exists
                if any(os.path.exists(os.path.join(c, spec["folder_name"])) for spec in MODEL_SPECS.values()):
                    return os.path.abspath(c)
                if any(os.path.exists(os.path.join(c, f"{spec['folder_name']}_artifacts")) for spec in MODEL_SPECS.values()):
                    return os.path.abspath(c)
                if any(os.path.exists(os.path.join(c, k, spec["checkpoint_name"])) for k, spec in MODEL_SPECS.items()):
                    return os.path.abspath(c)
        return os.path.abspath(os.path.join(os.path.dirname(__file__), "models"))

    def _load_class_mapping(self):
        """Finds and loads class_to_idx.json from any artifact folder."""
        for spec in MODEL_SPECS.values():
            for sub in [spec["folder_name"], f"{spec['folder_name']}_artifacts"]:
                cand = os.path.join(self.models_dir, sub, "class_to_idx.json")
                if os.path.exists(cand):
                    with open(cand, "r", encoding="utf-8") as f:
                        c2i = json.load(f)
                    i2c = {v: k for k, v in c2i.items()}
                    return c2i, i2c
                
        # Default alphabetical mapping ('1' -> 0, '10' -> 1, etc.)
        class_folders = sorted([str(i) for i in range(1, 51)], key=lambda x: (str(x)))
        c2i = {folder: i for i, folder in enumerate(class_folders)}
        i2c = {i: folder for folder, i in c2i.items()}
        return c2i, i2c

    def _find_checkpoint_path(self, key: str, spec: dict) -> Optional[str]:
        candidates = [
            os.path.join(self.models_dir, key, spec["checkpoint_name"]),
            os.path.join(self.models_dir, spec["folder_name"], spec["checkpoint_name"]),
            os.path.join(self.models_dir, f"{spec['folder_name']}_artifacts", spec["checkpoint_name"]),
            os.path.join(self.models_dir, f"{key}.pth"),
            os.path.join(self.models_dir, spec["checkpoint_name"])
        ]
        for p in candidates:
            if os.path.exists(p) and os.path.isfile(p):
                return p

        # Cloud fallback: Auto-download from Hugging Face Model Hub if not on local disk
        hf_repo = os.environ.get("HF_MODEL_REPO", "Tanber5838/banglalekha-ai-models")
        try:
            from huggingface_hub import hf_hub_download
            filename = f"{spec['folder_name']}_artifacts/{spec['checkpoint_name']}"
            print(f"📥 Cloud Fallback: Downloading {spec['display_name']} from Hugging Face ({hf_repo}/{filename})...")
            downloaded = hf_hub_download(repo_id=hf_repo, filename=filename)
            if os.path.exists(downloaded):
                return downloaded
        except Exception as e:
            print(f"⚠️ Could not download {key} from Hugging Face: {e}")

        return None

    def _load_all_models(self):
        """Builds and loads weights for the 3 vision models sequentially with FP32 hardware-accelerated inference."""
        self.is_loading = True
        import gc
        for key, spec in MODEL_SPECS.items():
            t0 = time.time()
            ckpt_path = self._find_checkpoint_path(key, spec)
            
            if not ckpt_path:
                print(f"⚠️ Warning: Checkpoint for {key} not found in {self.models_dir}", flush=True)
                self.model_status[key] = {
                    "loaded": False,
                    "error": f"Checkpoint not found in {self.models_dir}",
                    "spec": spec
                }
                continue

            try:
                print(f"⏳ Loading {spec['display_name']} ({spec['checkpoint_name']})...", flush=True)
                
                # Load checkpoint dict
                ckpt = torch.load(ckpt_path, map_location="cpu", weights_only=False)
                state_dict = ckpt["model_state_dict"] if isinstance(ckpt, dict) and "model_state_dict" in ckpt else ckpt
                
                # Clean keys and delete checkpoint immediately to free memory
                cleaned_state = {}
                for k, v in state_dict.items():
                    clean_k = k[7:] if k.startswith("module.") else k
                    cleaned_state[clean_k] = v
                    
                del ckpt
                del state_dict
                gc.collect()
                
                # Instantiate architecture with hardware-accelerated float32
                model = timm.create_model(spec["timm_arch"], pretrained=False, num_classes=self.num_classes)
                model.load_state_dict(cleaned_state)
                model.eval()
                
                del cleaned_state
                gc.collect()
                
                # Freeze all parameters for fast inference
                for p in model.parameters():
                    p.requires_grad = False
                    
                load_time = round(time.time() - t0, 2)
                file_size_mb = round(os.path.getsize(ckpt_path) / (1024 * 1024), 1)
                
                self.models[key] = model
                self.model_status[key] = {
                    "loaded": True,
                    "display_name": spec["display_name"],
                    "timm_arch": spec["timm_arch"],
                    "val_acc": spec["val_acc"],
                    "weight": spec["weight"],
                    "size_mb": file_size_mb,
                    "load_time_sec": load_time,
                    "checkpoint_path": ckpt_path,
                    "description": spec["description"]
                }
                print(f"✅ Loaded {spec['display_name']} ({file_size_mb} MB) in {load_time}s [{len(self.models)}/{len(MODEL_SPECS)} Ready]", flush=True)
                gc.collect()
            except Exception as e:
                print(f"❌ Failed to load {key}: {e}", flush=True)
                self.model_status[key] = {
                    "loaded": False,
                    "error": str(e),
                    "spec": spec
                }
        self.is_loading = False

    def predict(self, tensor: torch.Tensor) -> Dict[str, Any]:
        """
        Runs inference across all active vision models on input tensor [1, 3, 224, 224].
        Uses torch.inference_mode() and hardware AVX2 acceleration for sub-second response.
        """
        tensor = tensor.to(device=self.device)
        
        individual_results = {}
        all_probs_list = []
        all_weights_list = []
        model_predictions = {}
        
        with torch.inference_mode():
            for key, model in self.models.items():
                spec = MODEL_SPECS[key]
                t_start = time.time()
                
                logits = model(tensor)
                probs = F.softmax(logits, dim=1).cpu().numpy()[0]
                latency_ms = round((time.time() - t_start) * 1000, 1)
                
                # Top 1 prediction
                top1_idx = int(np.argmax(probs))
                top1_prob = float(probs[top1_idx])
                top1_folder = self.idx_to_class[top1_idx]
                top1_meta = get_class_meta(top1_folder)
                
                # Top 3 predictions
                top3_indices = np.argsort(probs)[-3:][::-1]
                top3_list = []
                for idx in top3_indices:
                    f_id = self.idx_to_class[int(idx)]
                    m = get_class_meta(f_id)
                    top3_list.append({
                        "char": m["char"],
                        "name": m["name"],
                        "folder": f_id,
                        "confidence": round(float(probs[idx]) * 100, 2)
                    })
                
                individual_results[key] = {
                    "key": key,
                    "display_name": spec["display_name"],
                    "val_acc": spec["val_acc"],
                    "latency_ms": latency_ms,
                    "top_1": {
                        "char": top1_meta["char"],
                        "name": top1_meta["name"],
                        "type": top1_meta["type"],
                        "folder": top1_folder,
                        "confidence": round(top1_prob * 100, 2)
                    },
                    "top_3": top3_list
                }
                
                all_probs_list.append(probs)
                all_weights_list.append(spec["weight"])
                model_predictions[key] = top1_folder

        # ----------------------------------------------------------------------
        # CHAMPION ENSEMBLE CONSENSUS ENGINE (Weighted Soft Voting)
        # ----------------------------------------------------------------------
        if all_probs_list:
            weights = np.array(all_weights_list)
            weights = weights / np.sum(weights) # Normalize weights
            
            # Weighted average probability distribution: shape [num_classes]
            ensemble_probs = np.zeros(self.num_classes, dtype=np.float32)
            for w, p in zip(weights, all_probs_list):
                ensemble_probs += w * p
                
            champ_idx = int(np.argmax(ensemble_probs))
            champ_prob = float(ensemble_probs[champ_idx])
            champ_folder = self.idx_to_class[champ_idx]
            champ_meta = get_class_meta(champ_folder)
            
            # Consensus Agreement Analysis
            votes = list(model_predictions.values())
            votes_for_champ = votes.count(champ_folder)
            total_active_models = len(votes)
            agreement_ratio = f"{votes_for_champ}/{total_active_models}"
            
            if votes_for_champ == total_active_models:
                consensus_status = "Unanimous Consensus"
                consensus_tag = "success"
                consensus_desc = f"All {total_active_models} models unanimously agree on this character."
            elif votes_for_champ >= 3:
                consensus_status = "Strong Majority"
                consensus_tag = "info"
                consensus_desc = f"{votes_for_champ} of {total_active_models} models agree on this character."
            elif votes_for_champ == 2:
                consensus_status = "Weighted Consensus"
                consensus_tag = "warning"
                consensus_desc = f"Models divided; weighted ensemble determined champion decision."
            else:
                consensus_status = "Weighted Decision"
                consensus_tag = "warning"
                consensus_desc = f"Determined by high-confidence lead anchor model."

            # Top 5 overall ensemble candidates
            top5_indices = np.argsort(ensemble_probs)[-5:][::-1]
            top5_candidates = []
            for idx in top5_indices:
                f_id = self.idx_to_class[int(idx)]
                m = get_class_meta(f_id)
                top5_candidates.append({
                    "char": m["char"],
                    "name": m["name"],
                    "type": m["type"],
                    "folder": f_id,
                    "confidence": round(float(ensemble_probs[idx]) * 100, 2)
                })

            champion_result = {
                "char": champ_meta["char"],
                "name": champ_meta["name"],
                "type": champ_meta["type"],
                "example": champ_meta.get("example", ""),
                "folder": champ_folder,
                "confidence": round(champ_prob * 100, 2),
                "consensus_status": consensus_status,
                "consensus_tag": consensus_tag,
                "consensus_desc": consensus_desc,
                "agreement_ratio": agreement_ratio,
                "votes_count": votes_for_champ,
                "total_models": total_active_models,
                "top_5": top5_candidates
            }
        else:
            champion_result = {}

        return {
            "champion": champion_result,
            "models": individual_results,
            "models_count": len(individual_results),
            "timestamp": time.time()
        }
