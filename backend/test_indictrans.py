
import torch

from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from IndicTransToolkit.processor import IndicProcessor

# Model configuration
MODEL_NAME = "ai4bharat/indictrans2-en-indic-dist-200M"

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print("Loading IndicTrans2 model...")
print("Device:", DEVICE)

# Load tokenizer
tokenizer = AutoTokenizer.from_pretrained(
    MODEL_NAME,
    trust_remote_code=True
)

# Load model
model = AutoModelForSeq2SeqLM.from_pretrained(
    MODEL_NAME,
    trust_remote_code=True
).to(DEVICE)

model.eval()

# Initialize IndicProcessor
ip = IndicProcessor(inference=True)


def translate_text(text, target_language):

    source_language = "eng_Latn"

    # Preprocess input
    batch = ip.preprocess_batch(
        [text],
        src_lang=source_language,
        tgt_lang=target_language
    )

    # Tokenize
    inputs = tokenizer(
        batch,
        truncation=True,
        padding="longest",
        return_tensors="pt",
        return_attention_mask=True
    ).to(DEVICE)

    # Generate translation
    with torch.no_grad():

        generated_tokens = model.generate(
            **inputs,
            use_cache=True,
            min_length=0,
            max_length=256,
            num_beams=5,
            num_return_sequences=1
        )

    # Decode
    decoded = tokenizer.batch_decode(
        generated_tokens,
        skip_special_tokens=True,
        clean_up_tokenization_spaces=True
    )

    # Postprocess
    result = ip.postprocess_batch(
        decoded,
        lang=target_language
    )

    return result[0]


# Language codes
languages = {
    "Tamil": "tam_Taml",
    "Telugu": "tel_Telu",
    "Kannada": "kan_Knda",
    "Malayalam": "mal_Mlym",
    "Hindi": "hin_Deva"
}

# Test sentence
text = "Emergency response teams are working to provide food, water and medical assistance."

print("\nOriginal English:")
print(text)

for language, code in languages.items():

    print(f"\nTranslating into {language}...")

    try:
        translated = translate_text(text, code)

        print(language + ":")
        print(translated)

    except Exception as error:
        print(f"Translation failed: {error}")
