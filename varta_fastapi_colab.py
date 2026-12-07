"""
VARTA Multilingual Viewpoint Extraction Backend
FastAPI + Qwen2.5-14B-Instruct + PEFT LoRA (English & Hindi) + ngrok
Engineered for Google Colab GPU Environment
"""

import os
import re
import gc
import json
import time
import asyncio
import threading
from typing import List, Optional, Dict, Any, Union
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, HTTPException, Request, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel, Field

# ==========================================
# 1. CONFIGURATION & PATHS
# ==========================================
BASE_MODEL_ID = "Qwen/Qwen2.5-14B-Instruct"

# Paths to the fine-tuned adapter weights on Google Drive
DRIVE_EN_ADAPTER_PATH = "/content/drive/MyDrive/Englishadapter_model.safetensors"
DRIVE_HI_ADAPTER_PATH = "/content/drive/MyDrive/Hindi-adapter_model.safetensors"

# Local directories where PEFT expects adapter files
LOCAL_ADAPTER_ROOT = "/content/adapters"
LOCAL_EN_DIR = os.path.join(LOCAL_ADAPTER_ROOT, "english")
LOCAL_HI_DIR = os.path.join(LOCAL_ADAPTER_ROOT, "hindi")

# Generation Hyperparameters as specified
GENERATION_CONFIG = {
    "max_new_tokens": 1024,
    "temperature": 0.05,
    "top_p": 0.9,
    "repetition_penalty": 1.1,
    "do_sample": True,
}

# Global references for model, tokenizer, and server state
GLOBAL_STATE = {
    "model": None,
    "tokenizer": None,
    "active_adapter": None,
    "start_time": time.time(),
    "request_count": 0,
    "last_heartbeat": time.time(),
    "device": "cuda" if torch.cuda.is_available() else "cpu",
}

# ==========================================
# 2. ADAPTER REPOSITORY PREPARATION (PEFT)
# ==========================================
def inspect_and_extract_lora_rank(safetensors_path: str, default_rank: int = 16) -> int:
    """Inspects safetensors tensor shapes to detect the trained LoRA rank 'r'."""
    try:
        from safetensors import safe_open
        with safe_open(safetensors_path, framework="pt") as f:
            for k in f.keys():
                if "lora_A" in k:
                    tensor_slice = f.get_slice(k)
                    shape = tensor_slice.get_shape()
                    rank = shape[0]
                    print(f"[*] Detected LoRA rank r={rank} from tensor: {k}")
                    return int(rank)
    except Exception as e:
        print(f"[!] Warning: Could not auto-detect LoRA rank ({e}). Defaulting to r={default_rank}.")
    return default_rank


def setup_peft_adapter_directory(source_path: str, target_dir: str, adapter_name: str):
    """
    Ensures target directory contains 'adapter_model.safetensors' and 'adapter_config.json'.
    Handles cases where source is a single .safetensors file or already a directory.
    """
    os.makedirs(target_dir, exist_ok=True)
    target_weights = os.path.join(target_dir, "adapter_model.safetensors")
    target_config = os.path.join(target_dir, "adapter_config.json")

    # If source is a directory
    if os.path.isdir(source_path):
        import shutil
        src_weights = os.path.join(source_path, "adapter_model.safetensors")
        src_config = os.path.join(source_path, "adapter_config.json")
        if os.path.exists(src_weights) and not os.path.exists(target_weights):
            os.symlink(src_weights, target_weights)
        if os.path.exists(src_config) and not os.path.exists(target_config):
            shutil.copy2(src_config, target_config)
    # If source is a direct file
    elif os.path.isfile(source_path):
        if not os.path.exists(target_weights):
            try:
                os.symlink(source_path, target_weights)
                print(f"[*] Symlinked {source_path} -> {target_weights}")
            except Exception:
                import shutil
                shutil.copy2(source_path, target_weights)
                print(f"[*] Copied {source_path} -> {target_weights}")

    # Generate adapter_config.json if not present
    if not os.path.exists(target_config):
        rank = inspect_and_extract_lora_rank(target_weights if os.path.exists(target_weights) else source_path)
        config_data = {
            "base_model_name_or_path": BASE_MODEL_ID,
            "bias": "none",
            "fan_in_fan_out": False,
            "inference_mode": True,
            "init_lora_weights": True,
            "layers_pattern": None,
            "layers_to_transform": None,
            "lora_alpha": rank * 2,
            "lora_dropout": 0.05,
            "modules_to_save": None,
            "peft_type": "LORA",
            "r": rank,
            "revision": None,
            "target_modules": [
                "q_proj",
                "k_proj",
                "v_proj",
                "o_proj",
                "gate_proj",
                "up_proj",
                "down_proj",
            ],
            "task_type": "CAUSAL_LM",
        }
        with open(target_config, "w", encoding="utf-8") as f:
            json.dump(config_data, f, indent=2)
        print(f"[*] Generated LoRA config at: {target_config} (r={rank}, alpha={rank * 2})")


# ==========================================
# 3. MODEL INITIALIZATION & MULTI-ADAPTER LOADING
# ==========================================
def initialize_varta_pipeline():
    """Loads Qwen2.5-14B-Instruct in 4-bit (or 16-bit) and attaches English & Hindi PEFT adapters."""
    from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
    from peft import PeftModel

    print("==================================================")
    print(f"Loading Base Model: {BASE_MODEL_ID}")
    print("==================================================")

    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL_ID, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    # 4-bit Quantization Config to comfortably fit 14B model on Colab GPUs (T4 16GB, L4, A100)
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16,
        bnb_4bit_use_double_quant=True,
    )

    base_model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
    )
    base_model.eval()

    # Prepare adapter folders
    print("[*] Preparing English and Hindi PEFT adapter directories...")
    setup_peft_adapter_directory(DRIVE_EN_ADAPTER_PATH, LOCAL_EN_DIR, "english")
    setup_peft_adapter_directory(DRIVE_HI_ADAPTER_PATH, LOCAL_HI_DIR, "hindi")

    # Load English adapter as the initial PEFT adapter
    print(f"[*] Loading English LoRA adapter from: {LOCAL_EN_DIR}")
    model = PeftModel.from_pretrained(
        base_model,
        LOCAL_EN_DIR,
        adapter_name="english",
    )

    # Load Hindi adapter as the second adapter in the same model instance
    print(f"[*] Loading Hindi LoRA adapter from: {LOCAL_HI_DIR}")
    model.load_adapter(
        LOCAL_HI_DIR,
        adapter_name="hindi",
    )

    # Set initial active adapter
    model.set_adapter("english")
    model.eval()

    GLOBAL_STATE["model"] = model
    GLOBAL_STATE["tokenizer"] = tokenizer
    GLOBAL_STATE["active_adapter"] = "english"

    print("==================================================")
    print("✅ VARTA Model & Multi-Adapters Loaded Successfully!")
    print(f"   Base: {BASE_MODEL_ID}")
    print(f"   Active Adapters in Memory: ['english', 'hindi']")
    print("==================================================")


def switch_adapter(language: str):
    """Instantaneous zero-copy adapter switching in GPU memory."""
    target_adapter = "hindi" if language.lower() == "hindi" else "english"
    if GLOBAL_STATE["active_adapter"] != target_adapter:
        model = GLOBAL_STATE["model"]
        if model is not None:
            model.set_adapter(target_adapter)
            GLOBAL_STATE["active_adapter"] = target_adapter
            print(f"[*] Switched active LoRA adapter -> [{target_adapter.upper()}]")


# ==========================================
# 4. LANGUAGE DETECTION LOGIC
# ==========================================
def detect_language(text: str) -> str:
    """
    Robust script-based language detector for Hindi vs English.
    Counts Devanagari Unicode characters (U+0900 to U+097F).
    """
    if not text or not text.strip():
        return "English"

    # Count Hindi Devanagari characters
    devanagari_count = len(re.findall(r"[\u0900-\u097F]", text))
    # Count Latin alphabetic characters
    latin_count = len(re.findall(r"[a-zA-Z]", text))

    total = devanagari_count + latin_count
    if total > 0:
        ratio = devanagari_count / total
        if ratio > 0.15:  # Over 15% Devanagari script indicates Hindi article
            return "Hindi"
        elif latin_count / total > 0.5:
            return "English"

    # Fallback to langdetect if ambiguous
    try:
        from langdetect import detect
        lang = detect(text)
        if lang == "hi":
            return "Hindi"
    except Exception:
        pass

    return "English"


# ==========================================
# 5. PROMPT TEMPLATES & INFERENCE
# ==========================================
VARTA_SYSTEM_PROMPT = """You are VARTA, an expert entity-centric multilingual opinion intelligence system specializing in Indian-language news.
Your task is to comprehensively extract up to 5 prominent entity-centric stakeholder viewpoints from the provided news article.

Always extract distinct stakeholder tuples (primary actors, evaluators/critics, civil society/industry groups, affected citizen bodies, and subjects of investigation):
1. "target_entity": The specific entity name as mentioned in the text.
2. "opinion_by_target_entity": Exact or closely paraphrased statement, stance, or claim made BY this entity (empty string "" if none).
3. "opinion_on_target_entity": Statement, appraisal, criticism, praise, or characterization expressed ON/ABOUT this entity by other stakeholders or the author (empty string "" if none).
4. "polarity_towards_target_entity": Sentiment/polarity of the opinion expressed ON the entity. MUST be one of: "Positive", "Negative", "Factual", or null. (CRITICAL RULE: If "opinion_on_target_entity" is empty, polarity MUST be null).
5. "intensity": Intensity of the opinion on the entity. MUST be one of: "High", "Medium", "Low", or null. (CRITICAL RULE: If "opinion_on_target_entity" is empty, intensity MUST be null).

Aim to identify up to 5 distinct stakeholder tuples per article. Return ONLY a valid JSON array of 5-tuple objects without any conversational preamble or markdown code fence."""


def build_user_prompt(text: str, language: str) -> str:
    return (
        f"Analyze the following {language} news article and extract all prominent entity-centric viewpoints as a JSON array of up to 5 tuples according to the VARTA specifications.\n\n"
        f"Article:\n\"\"\"\n{text}\n\"\"\"\n\n"
        f"Return the JSON array of stakeholder 5-tuples:"
    )


# ==========================================
# 6. POST-PROCESSING & §1 NULL CONSTRAINT ENFORCEMENT
# ==========================================
def enforce_varta_null_constraints(tuples: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Enforces VARTA §1 Invariants:
    - If opinion_on_target_entity is empty ("") -> polarity and intensity MUST be null.
    - If opinion_by or opinion_on is absent -> default to empty string "".
    - Validates categorical values for polarity and intensity.
    """
    valid_polarities = {"Positive", "Negative", "Factual"}
    valid_intensities = {"High", "Medium", "Low"}
    cleaned: List[Dict[str, Any]] = []

    for item in tuples:
        if not isinstance(item, dict):
            continue

        target = str(item.get("target_entity") or "").strip()
        if not target:
            continue

        opinion_by = str(item.get("opinion_by_target_entity") or "").strip()
        opinion_on = str(item.get("opinion_on_target_entity") or "").strip()

        raw_polarity = item.get("polarity_towards_target_entity")
        raw_intensity = item.get("intensity")

        # Invariant 1: If opinion_on is empty, polarity & intensity MUST be None (null in JSON)
        if not opinion_on:
            polarity = None
            intensity = None
        else:
            # Clean and validate polarity
            if raw_polarity and str(raw_polarity).strip().capitalize() in valid_polarities:
                polarity = str(raw_polarity).strip().capitalize()
            else:
                polarity = "Factual"

            # Clean and validate intensity
            if raw_intensity and str(raw_intensity).strip().capitalize() in valid_intensities:
                intensity = str(raw_intensity).strip().capitalize()
            else:
                intensity = "Medium"

        cleaned.append({
            "target_entity": target,
            "opinion_by_target_entity": opinion_by,
            "opinion_on_target_entity": opinion_on,
            "polarity_towards_target_entity": polarity,
            "intensity": intensity,
        })

    return cleaned


def extract_json_from_llm_output(output_text: str) -> List[Dict[str, Any]]:
    """Extracts and parses JSON array from raw model output text."""
    # 1. Clean markdown code blocks
    cleaned = re.sub(r"^```(?:json)?\s*", "", output_text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip(), flags=re.MULTILINE).strip()

    # 2. Try direct json load
    try:
        data = json.loads(cleaned)
        if isinstance(data, list):
            return data
    except Exception:
        pass

    # 3. Regex match for outermost JSON array [ ... ]
    match = re.search(r"\[\s*\{.*\}\s*\]", output_text, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(0))
            if isinstance(data, list):
                return data
        except Exception:
            pass

    return []


# ==========================================
# 7. FASTAPI APPLICATION SETUP
# ==========================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize models and launch heartbeat task
    initialize_varta_pipeline()
    heartbeat_task = asyncio.create_task(background_heartbeat_loop())
    yield
    # Shutdown
    heartbeat_task.cancel()
    print("[*] VARTA Backend Shutdown complete.")


app = FastAPI(
    title="VARTA Multilingual Viewpoint Extraction API",
    description="FastAPI service for entity-centric opinion extraction powered by Qwen2.5-14B + LoRA",
    version="2.4.0",
    lifespan=lifespan,
)

# Enable CORS for frontend connectivity
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request and Response Models
class ExtractRequest(BaseModel):
    text: str = Field(..., min_length=5, description="Input article text in English or Hindi")


class VartaTuple(BaseModel):
    target_entity: str
    opinion_by_target_entity: str = ""
    opinion_on_target_entity: str = ""
    polarity_towards_target_entity: Optional[str] = None
    intensity: Optional[str] = None


class ExtractResponse(BaseModel):
    language: str
    result: List[VartaTuple]


class FrontendAnalyzeRequest(BaseModel):
    text: str
    language: Optional[str] = "auto"


class FrontendAnalyzeResponse(BaseModel):
    request_id: str
    model_version: str
    latency_ms: int
    language: str
    tuples: List[VartaTuple]
    warnings: List[str] = []


# ==========================================
# 8. KEEP-ALIVE / HEARTBEAT MECHANISM
# ==========================================
async def background_heartbeat_loop():
    """Asynchronous background loop that keeps Colab active and logs memory health every 75s."""
    while True:
        try:
            await asyncio.sleep(75)
            GLOBAL_STATE["last_heartbeat"] = time.time()
            uptime_s = int(time.time() - GLOBAL_STATE["start_time"])
            vram_gb = 0.0
            if torch.cuda.is_available():
                vram_gb = torch.cuda.memory_allocated() / (1024**3)
            print(
                f"[💓 HEARTBEAT] Uptime: {uptime_s}s | Requests: {GLOBAL_STATE['request_count']} | "
                f"Active Adapter: {GLOBAL_STATE['active_adapter']} | GPU VRAM: {vram_gb:.2f} GB"
            )
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"[!] Heartbeat warning: {e}")


# ==========================================
# 9. API ENDPOINTS
# ==========================================
@app.get("/", response_class=HTMLResponse)
async def root():
    """Root status page with dashboard and endpoint overview."""
    vram_used = f"{torch.cuda.memory_allocated() / (1024**3):.2f} GB" if torch.cuda.is_available() else "N/A"
    uptime = int(time.time() - GLOBAL_STATE["start_time"])

    html_content = f"""
    <!DOCTYPE html>
    <html>
      <head>
        <title>VARTA Multilingual Intelligence API</title>
        <style>
          body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0c120c; color: #e1e7dd; padding: 40px; line-height: 1.6; }}
          .card {{ background: #182218; border: 1px solid #2e442d; border-radius: 12px; padding: 24px; max-width: 800px; margin: 0 auto; box-shadow: 0 8px 24px rgba(0,0,0,0.5); }}
          h1 {{ color: #a4c997; margin-top: 0; }}
          .badge {{ display: inline-block; background: #2b4528; color: #bde5af; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-size: 13px; }}
          pre {{ background: #0f160e; padding: 14px; border-radius: 8px; border: 1px solid #253823; overflow-x: auto; color: #a8d59d; }}
          .metric {{ display: flex; justify-content: space-between; border-bottom: 1px solid #283d27; padding: 8px 0; font-size: 14px; }}
        </style>
      </head>
      <body>
        <div class="card">
          <h1>VARTA Multilingual Extraction Service <span class="badge">ONLINE</span></h1>
          <p>Powered by <strong>Qwen2.5-14B-Instruct</strong> with dynamic English &amp; Hindi LoRA adapter switching.</p>
          <div class="metric"><span>Base Model:</span> <strong>{BASE_MODEL_ID}</strong></div>
          <div class="metric"><span>Active LoRA Adapter:</span> <strong>{GLOBAL_STATE['active_adapter']}</strong></div>
          <div class="metric"><span>Device:</span> <strong>{GLOBAL_STATE['device']}</strong></div>
          <div class="metric"><span>GPU VRAM Allocated:</span> <strong>{vram_used}</strong></div>
          <div class="metric"><span>Total Inferences:</span> <strong>{GLOBAL_STATE['request_count']}</strong></div>
          <div class="metric"><span>Service Uptime:</span> <strong>{uptime} seconds</strong></div>
          <h3>API Endpoints:</h3>
          <ul>
            <li><code>POST /extract</code> &mdash; Main endpoint (accepts text, auto-detects English/Hindi, returns 5-tuples)</li>
            <li><code>POST /v1/analyze</code> &mdash; VARTA React frontend compatible endpoint</li>
            <li><code>GET /health</code> &mdash; Health check &amp; keep-alive monitor</li>
          </ul>
        </div>
      </body>
    </html>
    """
    return HTMLResponse(content=html_content)


@app.get("/health")
async def health_check():
    """Health check endpoint for monitor and frontend ping."""
    vram_alloc = torch.cuda.memory_allocated() / (1024**3) if torch.cuda.is_available() else 0.0
    return {
        "status": "ok",
        "model_version": "v2.4-qwen14b-lora",
        "device": f"{GLOBAL_STATE['device']} ({torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU'})",
        "active_adapter": GLOBAL_STATE["active_adapter"],
        "gpu_memory_allocated_gb": round(vram_alloc, 2),
        "uptime_seconds": int(time.time() - GLOBAL_STATE["start_time"]),
        "max_input_chars": 20000,
    }


@app.post("/extract", response_model=ExtractResponse)
async def extract_viewpoints(request: ExtractRequest):
    """
    Core Extraction Endpoint:
    1. Detects language (English or Hindi)
    2. Switches LoRA adapter in GPU memory
    3. Runs VARTA inference
    4. Post-processes & enforces null constraints
    """
    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    start_ts = time.time()
    detected_lang = detect_language(text)

    # 1. Switch adapter dynamically
    switch_adapter(detected_lang)

    model = GLOBAL_STATE["model"]
    tokenizer = GLOBAL_STATE["tokenizer"]

    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="VARTA model is still initializing.")

    # 2. Build ChatML messages
    user_prompt = build_user_prompt(text, detected_lang)
    messages = [
        {"role": "system", "content": VARTA_SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt},
    ]

    prompt_text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True,
    )

    inputs = tokenizer([prompt_text], return_tensors="pt").to(GLOBAL_STATE["device"])

    # 3. Generation with specified parameters
    with torch.no_grad():
        generated_ids = model.generate(
            **inputs,
            max_new_tokens=GENERATION_CONFIG["max_new_tokens"],
            temperature=GENERATION_CONFIG["temperature"],
            top_p=GENERATION_CONFIG["top_p"],
            repetition_penalty=GENERATION_CONFIG["repetition_penalty"],
            do_sample=GENERATION_CONFIG["do_sample"],
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=tokenizer.eos_token_id,
        )

    # Extract generated tokens only
    input_len = inputs["input_ids"].shape[1]
    output_tokens = generated_ids[0][input_len:]
    raw_response = tokenizer.decode(output_tokens, skip_special_tokens=True).strip()

    # 4. Parse JSON & enforce null constraints
    parsed_tuples = extract_json_from_llm_output(raw_response)
    clean_tuples = enforce_varta_null_constraints(parsed_tuples)

    GLOBAL_STATE["request_count"] += 1
    latency = int((time.time() - start_ts) * 1000)
    print(f"[*] Processed {detected_lang} article ({len(text)} chars) in {latency}ms | Extracted {len(clean_tuples)} entities")

    return ExtractResponse(
        language=detected_lang,
        result=[VartaTuple(**t) for t in clean_tuples],
    )


# Frontend compatibility endpoint for direct integration with VARTA web UI
@app.post("/v1/analyze", response_model=FrontendAnalyzeResponse)
async def frontend_analyze(request: FrontendAnalyzeRequest):
    """Seamless adapter endpoint supporting the VARTA React HttpAdapter interface."""
    extract_res = await extract_viewpoints(ExtractRequest(text=request.text))
    return FrontendAnalyzeResponse(
        request_id=f"req-{int(time.time() * 1000)}",
        model_version="v2.4-qwen14b-lora",
        latency_ms=1000,
        language=extract_res.language,
        tuples=extract_res.result,
        warnings=[],
    )


# ==========================================
# 10. GOOGLE COLAB + NGROK RUNNER
# ==========================================
def run_colab_server(ngrok_authtoken: str, port: int = 8000):
    """Configures ngrok, opens public tunnel, and launches the FastAPI Uvicorn server."""
    from pyngrok import ngrok
    import nest_asyncio
    import uvicorn

    nest_asyncio.apply()

    # Set ngrok authtoken
    ngrok.set_auth_token(ngrok_authtoken)

    # Disconnect existing tunnels if any
    try:
        tunnels = ngrok.get_tunnels()
        for t in tunnels:
            ngrok.disconnect(t.public_url)
    except Exception:
        pass

    # Open public HTTP tunnel
    public_tunnel = ngrok.connect(port, proto="http")
    public_url = public_tunnel.public_url

    print("\n" + "=" * 65)
    print("🚀 VARTA MULTILINGUAL BACKEND IS LIVE!")
    print("=" * 65)
    print(f"📡 Public API URL (ngrok):  {public_url}")
    print(f"📄 Swagger Documentation:   {public_url}/docs")
    print(f"💓 Health Check Endpoint:   {public_url}/health")
    print(f"🎯 Main Extraction URL:     {public_url}/extract")
    print("=" * 65)
    print("💡 Connect your VARTA frontend:")
    print(f"   In your frontend settings or .env, set baseUrl to: {public_url}")
    print("=" * 65 + "\n")

    # Run FastAPI server
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")


if __name__ == "__main__":
    import sys
    token = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("NGROK_AUTHTOKEN", "")
    if not token:
        print("Please provide your ngrok auth token: python varta_fastapi_colab.py <YOUR_NGROK_TOKEN>")
    else:
        run_colab_server(token)
