from fastapi import APIRouter, HTTPException

from app.schemas.translation import (
    TranslationRequest,
    TranslationResponse
)

from app.services.translation_service import translate_text


router = APIRouter(
    prefix="/api/translation",
    tags=["Multilingual Translation"]
)


@router.get("/languages")
def get_supported_languages():

    return {
        "status": "success",
        "languages": [
            {"code": "en", "name": "English", "native_name": "English"},
            {"code": "ta", "name": "Tamil", "native_name": "தமிழ்"},
            {"code": "te", "name": "Telugu", "native_name": "తెలుగు"},
            {"code": "kn", "name": "Kannada", "native_name": "ಕನ್ನಡ"},
            {"code": "ml", "name": "Malayalam", "native_name": "മലയാളം"},
            {"code": "hi", "name": "Hindi", "native_name": "हिन्दी"}
        ]
    }


@router.post("/translate", response_model=TranslationResponse)
def translate(request: TranslationRequest):

    target_language = request.target_language.lower()

    if target_language == "en":

        return TranslationResponse(
            original_text=request.text,
            translated_text=request.text,
            source_language="en",
            target_language="en",
            status="success"
        )

    try:

        translated = translate_text(
            request.text,
            target_language
        )

        return TranslationResponse(
            original_text=request.text,
            translated_text=translated,
            source_language="en",
            target_language=target_language,
            status="success"
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        print("Translation error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Translation failed. Please try again."
        )