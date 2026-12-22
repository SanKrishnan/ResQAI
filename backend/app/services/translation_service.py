import os
import threading

# --------------------------------------------------
# ENVIRONMENT CONFIGURATION
# --------------------------------------------------

# Local application: offline mode by default.
# Render: Set RESQAI_OFFLINE_MODE=false in environment variables.

OFFLINE_MODE = (
    os.getenv("RESQAI_OFFLINE_MODE", "true").lower() == "true"
)

if OFFLINE_MODE:
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
else:
    os.environ["HF_HUB_OFFLINE"] = "0"
    os.environ["TRANSFORMERS_OFFLINE"] = "0"


# --------------------------------------------------
# IMPORTS
# --------------------------------------------------

import torch

from transformers import (
    AutoTokenizer,
    AutoModelForSeq2SeqLM
)

from IndicTransToolkit.processor import IndicProcessor


# --------------------------------------------------
# MODEL CONFIGURATION
# --------------------------------------------------

MODEL_NAME = "ai4bharat/indictrans2-en-indic-dist-200M"

SOURCE_LANGUAGE = "eng_Latn"

LANGUAGE_CODES = {
    "ta": "tam_Taml",
    "te": "tel_Telu",
    "kn": "kan_Knda",
    "ml": "mal_Mlym",
    "hi": "hin_Deva",
}

DEVICE = "cpu"

MAX_INPUT_LENGTH = 256
MAX_NEW_TOKENS = 128
NUM_BEAMS = 2

# Limit CPU threads.
torch.set_num_threads(min(4, os.cpu_count() or 1))


# --------------------------------------------------
# GLOBAL MODEL OBJECTS
# --------------------------------------------------

tokenizer = None
model = None
processor = None

# Prevent multiple model downloads or loading operations.
model_load_lock = threading.Lock()

# Prevent simultaneous inference on the same model.
inference_lock = threading.Lock()


# --------------------------------------------------
# LOAD TRANSLATION MODEL
# --------------------------------------------------

def load_translation_model():

    global tokenizer, model, processor

    # Return if the model is already loaded.
    if tokenizer is not None and model is not None:
        return

    with model_load_lock:

        # Double-check after acquiring the lock.
        if tokenizer is not None and model is not None:
            return

        try:

            mode = "OFFLINE" if OFFLINE_MODE else "ONLINE"

            print(f"Loading IndicTrans2 model in {mode} mode...")

            # Local mode uses the existing Hugging Face cache.
            # Cloud mode downloads the model if it is not cached.
            new_tokenizer = AutoTokenizer.from_pretrained(
                MODEL_NAME,
                trust_remote_code=True,
                local_files_only=OFFLINE_MODE
            )

            new_model = AutoModelForSeq2SeqLM.from_pretrained(
                MODEL_NAME,
                trust_remote_code=True,
                local_files_only=OFFLINE_MODE
            )

            # Use CPU for inference.
            new_model.to(DEVICE)
            new_model.eval()

            new_processor = IndicProcessor(
                inference=True
            )

            # Assign only after successful loading.
            tokenizer = new_tokenizer
            model = new_model
            processor = new_processor

            print("IndicTrans2 model loaded successfully!")
            print(f"Translation device: {DEVICE}")
            print(f"Offline mode: {OFFLINE_MODE}")

        except Exception as error:

            print("IndicTrans2 model loading error:", str(error))

            if OFFLINE_MODE:

                message = (
                    "Could not load IndicTrans2 in offline mode. "
                    "Check that the model exists in the local "
                    "Hugging Face cache."
                )

            else:

                message = (
                    "Could not load IndicTrans2 from Hugging Face. "
                    "Check internet connectivity, model availability, "
                    "disk space and server memory."
                )

            raise RuntimeError(message) from error


# --------------------------------------------------
# TRANSLATE TEXT
# --------------------------------------------------

def translate_text(text: str, target_language: str) -> str:

    # Validate input.
    if not isinstance(text, str) or not text.strip():

        raise ValueError(
            "Translation text cannot be empty."
        )

    if not isinstance(target_language, str):

        raise ValueError(
            "Target language must be a valid language code."
        )

    target_language = target_language.lower().strip()

    # Validate target language.
    if target_language not in ["en", *LANGUAGE_CODES.keys()]:

        raise ValueError(
            f"Unsupported target language: {target_language}"
        )

    # No translation required for English.
    if target_language == "en":
        return text

    # Load model only when required.
    load_translation_model()

    target_code = LANGUAGE_CODES[target_language]

    with inference_lock:

        try:

            # ------------------------------------------
            # PREPROCESS INPUT
            # ------------------------------------------

            batch = processor.preprocess_batch(
                [text.strip()],
                src_lang=SOURCE_LANGUAGE,
                tgt_lang=target_code
            )

            # ------------------------------------------
            # TOKENIZATION
            # ------------------------------------------

            inputs = tokenizer(
                batch,
                truncation=True,
                max_length=MAX_INPUT_LENGTH,
                padding="longest",
                return_tensors="pt",
                return_attention_mask=True
            ).to(DEVICE)

            # ------------------------------------------
            # MODEL INFERENCE
            # ------------------------------------------

            with torch.inference_mode():

                generated_tokens = model.generate(
                    **inputs,
                    use_cache=True,
                    max_new_tokens=MAX_NEW_TOKENS,
                    num_beams=NUM_BEAMS,
                    num_return_sequences=1,
                    early_stopping=True
                )

            # ------------------------------------------
            # DECODE OUTPUT
            # ------------------------------------------

            decoded = tokenizer.batch_decode(
                generated_tokens,
                skip_special_tokens=True,
                clean_up_tokenization_spaces=True
            )

            # ------------------------------------------
            # POSTPROCESS OUTPUT
            # ------------------------------------------

            result = processor.postprocess_batch(
                decoded,
                lang=target_code
            )

            if not result or not result[0].strip():

                raise RuntimeError(
                    "Translation model returned empty output."
                )

            return result[0]

        except Exception as error:

            print(
                f"Translation inference error ({target_language}):",
                str(error)
            )

            raise RuntimeError(
                f"Translation failed for language: {target_language}"
            ) from error


# --------------------------------------------------
# SUPPORTED LANGUAGES
# --------------------------------------------------

def get_supported_languages():

    return {
        "en": "English",
        "ta": "Tamil",
        "te": "Telugu",
        "kn": "Kannada",
        "ml": "Malayalam",
        "hi": "Hindi"
    }