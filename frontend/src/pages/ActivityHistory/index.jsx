import { useEffect, useMemo, useState, useCallback } from 'react'
import {
  Activity,
  Search,
  RefreshCw,
  Download,
  CalendarDays,
  Clock,
  Filter,
  FileText,
  Link2,
  CheckCircle2,
  AlertCircle,
  History,
  X,
} from 'lucide-react'

import * as activityService from '../../services/activityService'
import { useLanguage } from '../../context/LanguageContext'

// --------------------------------------------------
// LANGUAGE CONFIGURATION
// Order: English, Tamil, Telugu, Kannada, Malayalam, Hindi
// --------------------------------------------------

const LOCALES = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

const translations = {
  'System Monitoring': [
    'System Monitoring',
    'கணினி கண்காணிப்பு',
    'సిస్టమ్ పర్యవేక్షణ',
    'ಸಿಸ್ಟಮ್ ಮೇಲ್ವಿಚಾರಣೆ',
    'സിസ്റ്റം നിരീക്ഷണം',
    'सिस्टम निगरानी',
  ],
  'Activity History': [
    'Activity History',
    'செயல்பாட்டு வரலாறு',
    'కార్యాచరణ చరిత్ర',
    'ಚಟುವಟಿಕೆ ಇತಿಹಾಸ',
    'പ്രവർത്തന ചരിത്രം',
    'गतिविधि इतिहास',
  ],
  'Track and review activities performed in the disaster management platform.': [
    'Track and review activities performed in the disaster management platform.',
    'பேரிடர் மேலாண்மை தளத்தில் மேற்கொள்ளப்பட்ட செயல்பாடுகளைக் கண்காணித்து மதிப்பாய்வு செய்யுங்கள்.',
    'విపత్తు నిర్వహణ ప్లాట్‌ఫారమ్‌లో జరిగిన కార్యకలాపాలను ట్రాక్ చేసి సమీక్షించండి.',
    'ವಿಪತ್ತು ನಿರ್ವಹಣಾ ವೇದಿಕೆಯಲ್ಲಿ ನಡೆದ ಚಟುವಟಿಕೆಗಳನ್ನು ಗಮನಿಸಿ ಪರಿಶೀಲಿಸಿ.',
    'ദുരന്തനിവാരണ പ്ലാറ്റ്‌ഫോമിൽ നടത്തിയ പ്രവർത്തനങ്ങൾ നിരീക്ഷിക്കുകയും അവലോകനം ചെയ്യുകയും ചെയ്യുക.',
    'आपदा प्रबंधन प्लेटफ़ॉर्म पर की गई गतिविधियों को ट्रैक और समीक्षा करें।',
  ],
  Refresh: ['Refresh', 'புதுப்பி', 'రిఫ్రెష్', 'ರಿಫ್ರೆಶ್', 'പുതുക്കുക', 'रीफ्रेश'],
  'Export CSV': ['Export CSV', 'CSV ஏற்றுமதி', 'CSV ఎగుమతి', 'CSV ರಫ್ತು', 'CSV എക്സ്പോർട്ട്', 'CSV निर्यात'],
  'There are no activities to export.': [
    'There are no activities to export.',
    'ஏற்றுமதி செய்ய செயல்பாடுகள் எதுவும் இல்லை.',
    'ఎగుమతి చేయడానికి కార్యకలాపాలు లేవు.',
    'ರಫ್ತು ಮಾಡಲು ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳಿಲ್ಲ.',
    'എക്സ്പോർട്ട് ചെയ്യാൻ പ്രവർത്തനങ്ങളൊന്നുമില്ല.',
    'निर्यात करने के लिए कोई गतिविधि नहीं है।',
  ],
  'Activity history exported successfully.': [
    'Activity history exported successfully.',
    'செயல்பாட்டு வரலாறு வெற்றிகரமாக ஏற்றுமதி செய்யப்பட்டது.',
    'కార్యాచరణ చరిత్ర విజయవంతంగా ఎగుమతి చేయబడింది.',
    'ಚಟುವಟಿಕೆ ಇತಿಹಾಸವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ರಫ್ತು ಮಾಡಲಾಗಿದೆ.',
    'പ്രവർത്തന ചരിത്രം വിജയകരമായി എക്സ്പോർട്ട് ചെയ്തു.',
    'गतिविधि इतिहास सफलतापूर्वक निर्यात किया गया।',
  ],
  'Unable to load activity history. Please try again.': [
    'Unable to load activity history. Please try again.',
    'செயல்பாட்டு வரலாற்றை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    'కార్యాచరణ చరిత్రను లోడ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
    'ಚಟುವಟಿಕೆ ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'പ്രവർത്തന ചരിത്രം ലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    'गतिविधि इतिहास लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
  ],
  'Unable to load history': [
    'Unable to load history',
    'வரலாற்றை ஏற்ற முடியவில்லை',
    'చరిత్రను లోడ్ చేయలేకపోయాము',
    'ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    'ചരിത്രം ലോഡ് ചെയ്യാനായില്ല',
    'इतिहास लोड नहीं हो सका',
  ],
  Retry: ['Retry', 'மீண்டும் முயற்சி', 'మళ్లీ ప్రయత్నించండి', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', 'വീണ്ടും ശ്രമിക്കുക', 'पुनः प्रयास करें'],
  'Total Activities': [
    'Total Activities',
    'மொத்த செயல்பாடுகள்',
    'మొత్తం కార్యకలాపాలు',
    'ಒಟ್ಟು ಚಟುವಟಿಕೆಗಳು',
    'ആകെ പ്രവർത്തനങ്ങൾ',
    'कुल गतिविधियाँ',
  ],
  'Recorded activities': [
    'Recorded activities',
    'பதிவு செய்யப்பட்ட செயல்பாடுகள்',
    'నమోదైన కార్యకలాపాలు',
    'ದಾಖಲಾದ ಚಟುವಟಿಕೆಗಳು',
    'രേഖപ്പെടുത്തിയ പ്രവർത്തനങ്ങൾ',
    'दर्ज की गई गतिविधियाँ',
  ],
  "Today's Activities": [
    "Today's Activities",
    'இன்றைய செயல்பாடுகள்',
    'నేటి కార్యకలాపాలు',
    'ಇಂದಿನ ಚಟುವಟಿಕೆಗಳು',
    'ഇന്നത്തെ പ്രവർത്തനങ്ങൾ',
    'आज की गतिविधियाँ',
  ],
  'Activities performed today': [
    'Activities performed today',
    'இன்று மேற்கொள்ளப்பட்ட செயல்பாடுகள்',
    'ఈరోజు జరిగిన కార్యకలాపాలు',
    'ಇಂದು ನಡೆದ ಚಟುವಟಿಕೆಗಳು',
    'ഇന്ന് നടത്തിയ പ്രവർത്തനങ്ങൾ',
    'आज की गई गतिविधियाँ',
  ],
  'Linked Requests': [
    'Linked Requests',
    'இணைக்கப்பட்ட கோரிக்கைகள்',
    'లింక్ చేయబడిన అభ్యర్థనలు',
    'ಲಿಂಕ್ ಮಾಡಲಾದ ವಿನಂತಿಗಳು',
    'ലിങ്ക് ചെയ്ത അഭ്യർത്ഥനകൾ',
    'लिंक किए गए अनुरोध',
  ],
  'Unique emergency requests': [
    'Unique emergency requests',
    'தனித்துவமான அவசர கோரிக்கைகள்',
    'ప్రత్యేక అత్యవసర అభ్యర్థనలు',
    'ವಿಶಿಷ್ಟ ತುರ್ತು ವಿನಂತಿಗಳು',
    'അതുല്യമായ അടിയന്തര അഭ്യർത്ഥനകൾ',
    'अद्वितीय आपातकालीन अनुरोध',
  ],
  'Activity Types': [
    'Activity Types',
    'செயல்பாட்டு வகைகள்',
    'కార్యాచరణ రకాలు',
    'ಚಟುವಟಿಕೆ ವಿಧಗಳು',
    'പ്രവർത്തന തരങ്ങൾ',
    'गतिविधि प्रकार',
  ],
  'Different action types': [
    'Different action types',
    'வெவ்வேறு செயல்பாட்டு வகைகள்',
    'వివిధ కార్యాచరణ రకాలు',
    'ವಿವಿಧ ಚಟುವಟಿಕೆ ವಿಧಗಳು',
    'വ്യത്യസ്ത പ്രവർത്തന തരങ്ങൾ',
    'विभिन्न गतिविधि प्रकार',
  ],
  'Search by Emergency Request': [
    'Search by Emergency Request',
    'அவசர கோரிக்கை மூலம் தேடுங்கள்',
    'అత్యవసర అభ్యర్థన ద్వారా శోధించండి',
    'ತುರ್ತು ವಿನಂತಿಯ ಮೂಲಕ ಹುಡುಕಿ',
    'അടിയന്തര അഭ്യർത്ഥന ഉപയോഗിച്ച് തിരയുക',
    'आपातकालीन अनुरोध द्वारा खोजें',
  ],
  'Enter emergency request ID': [
    'Enter emergency request ID',
    'அவசர கோரிக்கை ID உள்ளிடவும்',
    'అత్యవసర అభ్యర్థన ID నమోదు చేయండి',
    'ತುರ್ತು ವಿನಂತಿ ID ನಮೂದಿಸಿ',
    'അടിയന്തര അഭ്യർത്ഥന ID നൽകുക',
    'आपातकालीन अनुरोध ID दर्ज करें',
  ],
  'Search Request': [
    'Search Request',
    'கோரிக்கையைத் தேடு',
    'అభ్యర్థనను శోధించండి',
    'ವಿನಂತಿಯನ್ನು ಹುಡುಕಿ',
    'അഭ്യർത്ഥന തിരയുക',
    'अनुरोध खोजें',
  ],
  'Clear Filter': [
    'Clear Filter',
    'வடிகட்டியை நீக்கு',
    'ఫిల్టర్ తొలగించండి',
    'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ',
    'ഫിൽട്ടർ നീക്കുക',
    'फ़िल्टर हटाएँ',
  ],
  'Showing activities for request:': [
    'Showing activities for request:',
    'இந்த கோரிக்கைக்கான செயல்பாடுகள்:',
    'ఈ అభ్యర్థనకు సంబంధించిన కార్యకలాపాలు:',
    'ಈ ವಿನಂತಿಯ ಚಟುವಟಿಕೆಗಳು:',
    'ഈ അഭ്യർത്ഥനയ്ക്കുള്ള പ്രവർത്തനങ്ങൾ:',
    'इस अनुरोध की गतिविधियाँ:',
  ],
  'Activity Timeline': [
    'Activity Timeline',
    'செயல்பாட்டு காலவரிசை',
    'కార్యాచరణ కాలక్రమం',
    'ಚಟುವಟಿಕೆ ಕಾಲರೇಖೆ',
    'പ്രവർത്തന സമയരേഖ',
    'गतिविधि समयरेखा',
  ],
  'of': ['of', 'இல்', 'లో', 'ರಲ್ಲಿ', 'ൽ', 'में'],
  'activities displayed': [
    'activities displayed',
    'செயல்பாடுகள் காட்டப்படுகின்றன',
    'కార్యకలాపాలు చూపబడ్డాయి',
    'ಚಟುವಟಿಕೆಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ',
    'പ്രവർത്തനങ്ങൾ കാണിക്കുന്നു',
    'गतिविधियाँ दिखाई गईं',
  ],
  'Search activities...': [
    'Search activities...',
    'செயல்பாடுகளைத் தேடுங்கள்...',
    'కార్యకలాపాలను శోధించండి...',
    'ಚಟುವಟಿಕೆಗಳನ್ನು ಹುಡುಕಿ...',
    'പ്രവർത്തനങ്ങൾ തിരയുക...',
    'गतिविधियाँ खोजें...',
  ],
  'All activity types': [
    'All activity types',
    'அனைத்து செயல்பாட்டு வகைகளும்',
    'అన్ని కార్యాచరణ రకాలు',
    'ಎಲ್ಲಾ ಚಟುವಟಿಕೆ ವಿಧಗಳು',
    'എല്ലാ പ്രവർത്തന തരങ്ങളും',
    'सभी गतिविधि प्रकार',
  ],
  'Loading activity history...': [
    'Loading activity history...',
    'செயல்பாட்டு வரலாறு ஏற்றப்படுகிறது...',
    'కార్యాచరణ చరిత్ర లోడ్ అవుతోంది...',
    'ಚಟುವಟಿಕೆ ಇತಿಹಾಸ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    'പ്രവർത്തന ചരിത്രം ലോഡ് ചെയ്യുന്നു...',
    'गतिविधि इतिहास लोड हो रहा है...',
  ],
  'No activities found': [
    'No activities found',
    'செயல்பாடுகள் எதுவும் இல்லை',
    'కార్యకలాపాలు కనుగొనబడలేదు',
    'ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
    'പ്രവർത്തനങ്ങളൊന്നും കണ്ടെത്തിയില്ല',
    'कोई गतिविधि नहीं मिली',
  ],
  'Try changing your search or filters.': [
    'Try changing your search or filters.',
    'உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்றிப் பாருங்கள்.',
    'మీ శోధన లేదా ఫిల్టర్‌లను మార్చి చూడండి.',
    'ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ ನೋಡಿ.',
    'നിങ്ങളുടെ തിരയൽ അല്ലെങ്കിൽ ഫിൽട്ടറുകൾ മാറ്റി നോക്കുക.',
    'अपनी खोज या फ़िल्टर बदलकर देखें।',
  ],
  'Activities will appear here as you use the platform.': [
    'Activities will appear here as you use the platform.',
    'நீங்கள் தளத்தைப் பயன்படுத்தும்போது செயல்பாடுகள் இங்கே தோன்றும்.',
    'మీరు ప్లాట్‌ఫారమ్‌ను ఉపయోగిస్తున్నప్పుడు కార్యకలాపాలు ఇక్కడ కనిపిస్తాయి.',
    'ನೀವು ವೇದಿಕೆಯನ್ನು ಬಳಸುವಾಗ ಚಟುವಟಿಕೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.',
    'നിങ്ങൾ പ്ലാറ്റ്‌ഫോം ഉപയോഗിക്കുമ്പോൾ പ്രവർത്തനങ്ങൾ ഇവിടെ ദൃശ്യമാകും.',
    'प्लेटफ़ॉर्म का उपयोग करने पर गतिविधियाँ यहाँ दिखाई देंगी।',
  ],
  'Clear search and filters': [
    'Clear search and filters',
    'தேடல் மற்றும் வடிகட்டிகளை நீக்கு',
    'శోధన మరియు ఫిల్టర్‌లను తొలగించండి',
    'ಹುಡುಕಾಟ ಮತ್ತು ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ',
    'തിരയലും ഫിൽട്ടറുകളും നീക്കുക',
    'खोज और फ़िल्टर साफ़ करें',
  ],
  'No description provided.': [
    'No description provided.',
    'விளக்கம் வழங்கப்படவில்லை.',
    'వివరణ అందించబడలేదు.',
    'ವಿವರಣೆಯನ್ನು ಒದಗಿಸಲಾಗಿಲ್ಲ.',
    'വിവരണം നൽകിയിട്ടില്ല.',
    'कोई विवरण उपलब्ध नहीं है।',
  ],
  Activity: ['Activity', 'செயல்பாடு', 'కార్యకలాపం', 'ಚಟುವಟಿಕೆ', 'പ്രവർത്തനം', 'गतिविधि'],
  Request: ['Request:', 'கோரிக்கை:', 'అభ్యర్థన:', 'ವಿನಂತಿ:', 'അഭ്യർത്ഥന:', 'अनुरोध:'],
  'Activity ID:': [
    'Activity ID:',
    'செயல்பாட்டு ID:',
    'కార్యాచరణ ID:',
    'ಚಟುವಟಿಕೆ ID:',
    'പ്രവർത്തന ID:',
    'गतिविधि ID:',
  ],
  'Showing': ['Showing', 'காட்டப்படுகிறது', 'చూపిస్తోంది', 'ತೋರಿಸಲಾಗುತ್ತಿದೆ', 'കാണിക്കുന്നു', 'दिखा रहा है'],
  'activity records': [
    'activity records',
    'செயல்பாட்டு பதிவுகள்',
    'కార్యాచరణ రికార్డులు',
    'ಚಟುವಟಿಕೆ ದಾಖಲೆಗಳು',
    'പ്രവർത്തന രേഖകൾ',
    'गतिविधि रिकॉर्ड',
  ],
  'Sorted newest first': [
    'Sorted newest first',
    'புதியவை முதலில் வரிசைப்படுத்தப்பட்டுள்ளன',
    'కొత్తవి ముందుగా క్రమబద్ధీకరించబడ్డాయి',
    'ಹೊಸವು ಮೊದಲು ವಿಂಗಡಿಸಲಾಗಿದೆ',
    'പുതിയവ ആദ്യം ക്രമീകരിച്ചിരിക്കുന്നു',
    'नवीनतम पहले क्रमबद्ध',
  ],
  'Activity Audit Information': [
    'Activity Audit Information',
    'செயல்பாட்டு தணிக்கை தகவல்',
    'కార్యాచరణ ఆడిట్ సమాచారం',
    'ಚಟುವಟಿಕೆ ಪರಿಶೀಲನಾ ಮಾಹಿತಿ',
    'പ്രവർത്തന ഓഡിറ്റ് വിവരങ്ങൾ',
    'गतिविधि ऑडिट जानकारी',
  ],
  'This page displays activity records associated with your authenticated account. Activity history is read-only. Records are retrieved directly from the backend.': [
    'This page displays activity records associated with your authenticated account. Activity history is read-only. Records are retrieved directly from the backend.',
    'இந்தப் பக்கம் உங்கள் அங்கீகரிக்கப்பட்ட கணக்குடன் தொடர்புடைய செயல்பாட்டு பதிவுகளைக் காட்டுகிறது. செயல்பாட்டு வரலாற்றை மட்டும் பார்க்க முடியும். பதிவுகள் நேரடியாக பின்தளத்திலிருந்து பெறப்படுகின்றன.',
    'ఈ పేజీ మీ ధృవీకరించబడిన ఖాతాకు సంబంధించిన కార్యాచరణ రికార్డులను చూపిస్తుంది. కార్యాచరణ చరిత్రను మాత్రమే చూడగలరు. రికార్డులు నేరుగా బ్యాకెండ్ నుండి పొందబడతాయి.',
    'ಈ ಪುಟವು ನಿಮ್ಮ ದೃಢೀಕೃತ ಖಾತೆಗೆ ಸಂಬಂಧಿಸಿದ ಚಟುವಟಿಕೆ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸುತ್ತದೆ. ಚಟುವಟಿಕೆ ಇತಿಹಾಸವನ್ನು ಓದಲು ಮಾತ್ರ ಸಾಧ್ಯ. ದಾಖಲೆಗಳನ್ನು ನೇರವಾಗಿ ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ಪಡೆಯಲಾಗುತ್ತದೆ.',
    'ഈ പേജ് നിങ്ങളുടെ അംഗീകൃത അക്കൗണ്ടുമായി ബന്ധപ്പെട്ട പ്രവർത്തന രേഖകൾ കാണിക്കുന്നു. പ്രവർത്തന ചരിത്രം വായിക്കാൻ മാത്രമുള്ളതാണ്. രേഖകൾ നേരിട്ട് ബാക്കെൻഡിൽ നിന്ന് ലഭ്യമാക്കുന്നു.',
    'यह पृष्ठ आपके प्रमाणित खाते से जुड़ी गतिविधियों को दिखाता है। गतिविधि इतिहास केवल पढ़ने के लिए है। रिकॉर्ड सीधे बैकएंड से प्राप्त किए जाते हैं।',
  ],
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatAction = (action = '') =>
  action
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())

const formatDate = (value, locale) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatTime = (value, locale) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getActionColor = (action = '') => {
  const value = action.toLowerCase()

  if (value.includes('delete') || value.includes('reject')) {
    return 'bg-red-50 text-red-700'
  }

  if (
    value.includes('create') ||
    value.includes('register') ||
    value.includes('add')
  ) {
    return 'bg-green-50 text-green-700'
  }

  if (value.includes('update') || value.includes('edit')) {
    return 'bg-blue-50 text-blue-700'
  }

  if (value.includes('login') || value.includes('logout')) {
    return 'bg-purple-50 text-purple-700'
  }

  return 'bg-slate-100 text-slate-700'
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ActivityHistory() {
  const { language } = useLanguage()

  const langIndex = {
    en: 0,
    ta: 1,
    te: 2,
    kn: 3,
    ml: 4,
    hi: 5,
  }[language] ?? 0

  const locale = LOCALES[language] || 'en-IN'

  const tr = useCallback(
    (key) => translations[key]?.[langIndex] || translations[key]?.[0] || key,
    [langIndex]
  )

  const [activities, setActivities] = useState([])
  const [total, setTotal] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('all')

  const [requestId, setRequestId] = useState('')
  const [activeRequestId, setActiveRequestId] = useState('')

  const [notice, setNotice] = useState('')

  // --------------------------------------------------
  // LOAD ACTIVITY HISTORY
  // --------------------------------------------------

  const loadHistory = useCallback(async (specificRequestId = '') => {
    setLoading(true)
    setError('')
    setNotice('')

    try {
      const response = specificRequestId
        ? await activityService.getHistoryByRequest(specificRequestId)
        : await activityService.getHistory()

      const data = response.data

      setActivities(data.activities || [])
      setTotal(data.total ?? data.activities?.length ?? 0)
    } catch (err) {
      setActivities([])
      setTotal(0)

      const message =
        err.response?.data?.detail ||
        tr('Unable to load activity history. Please try again.')

      setError(message)
    } finally {
      setLoading(false)
    }
  }, [tr])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  // --------------------------------------------------
  // REQUEST SEARCH
  // --------------------------------------------------

  const handleRequestSearch = (event) => {
    event.preventDefault()

    const value = requestId.trim()

    if (!value) {
      setActiveRequestId('')
      loadHistory()
      return
    }

    setActiveRequestId(value)
    setSearch('')
    setActionFilter('all')
    loadHistory(value)
  }

  const clearRequestFilter = () => {
    setRequestId('')
    setActiveRequestId('')
    loadHistory()
  }

  // --------------------------------------------------
  // FILTERS
  // --------------------------------------------------

  const availableActions = useMemo(() => {
    return [...new Set(activities.map((item) => item.action).filter(Boolean))]
      .sort()
  }, [activities])

  const filteredActivities = useMemo(() => {
    const query = search.toLowerCase().trim()

    return activities.filter((item) => {
      const matchesSearch =
        !query ||
        item.action?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.emergency_request_id?.toLowerCase().includes(query)

      const matchesAction =
        actionFilter === 'all' || item.action === actionFilter

      return matchesSearch && matchesAction
    })
  }, [activities, search, actionFilter])

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const todayCount = activities.filter((item) => {
    if (!item.created_at) return false

    return (
      new Date(item.created_at).toDateString() ===
      new Date().toDateString()
    )
  }).length

  const linkedRequestCount = new Set(
    activities
      .map((item) => item.emergency_request_id)
      .filter(Boolean)
  ).size

  // --------------------------------------------------
  // CSV EXPORT
  // --------------------------------------------------

  const exportCSV = () => {
    if (!filteredActivities.length) {
      setNotice(tr('There are no activities to export.'))
      return
    }

    const headers = [
      'Activity ID',
      'Action',
      'Description',
      'Emergency Request ID',
      'Date',
    ]

    const rows = filteredActivities.map((item) => [
      item.id,
      item.action,
      item.description || '',
      item.emergency_request_id || '',
      item.created_at || '',
    ])

    const escapeCSV = (value) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob(['\uFEFF', csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'activity-history.csv'
    link.click()

    URL.revokeObjectURL(url)
    setNotice(tr('Activity history exported successfully.'))
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
            <History size={17} />
            {tr('System Monitoring')}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {tr('Activity History')}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {tr('Track and review activities performed in the disaster management platform.')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadHistory(activeRequestId)}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            {tr('Refresh')}
          </button>

          <button
            onClick={exportCSV}
            disabled={loading || filteredActivities.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Download size={16} />
            {tr('Export CSV')}
          </button>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={17} />
            {notice}
          </span>

          <button
            onClick={() => setNotice('')}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              {tr('Unable to load history')}
            </p>
            <p className="mt-1">{error}</p>
          </div>

          <button
            onClick={() => loadHistory(activeRequestId)}
            className="font-semibold underline"
          >
            {tr('Retry')}
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title={tr('Total Activities')}
          value={total}
          icon={<Activity size={21} />}
          color="blue"
          subtitle={tr('Recorded activities')}
          activityLabel={tr('Activity')}
        />

        <StatCard
          title={tr("Today's Activities")}
          value={todayCount}
          icon={<CalendarDays size={21} />}
          color="green"
          subtitle={tr('Activities performed today')}
          activityLabel={tr('Activity')}
        />

        <StatCard
          title={tr('Linked Requests')}
          value={linkedRequestCount}
          icon={<Link2 size={21} />}
          color="purple"
          subtitle={tr('Unique emergency requests')}
          activityLabel={tr('Activity')}
        />

        <StatCard
          title={tr('Activity Types')}
          value={availableActions.length}
          icon={<FileText size={21} />}
          color="orange"
          subtitle={tr('Different action types')}
          activityLabel={tr('Activity')}
        />

      </div>

      {/* Request ID Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Link2 size={19} className="text-blue-600" />

          <h2 className="font-semibold text-slate-900">
            {tr('Search by Emergency Request')}
          </h2>
        </div>

        <form
          onSubmit={handleRequestSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={requestId}
            onChange={(event) => setRequestId(event.target.value)}
            placeholder={tr('Enter emergency request ID')}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            disabled={loading || !requestId.trim()}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {tr('Search Request')}
          </button>

          {activeRequestId && (
            <button
              type="button"
              onClick={clearRequestFilter}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              {tr('Clear Filter')}
            </button>
          )}
        </form>

        {activeRequestId && (
          <p className="mt-3 text-xs text-blue-600">
            {tr('Showing activities for request:')} {activeRequestId}
          </p>
        )}
      </div>

      {/* Activity List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Filters */}
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {tr('Activity Timeline')}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {filteredActivities.length} {tr('of')} {activities.length} {tr('activities displayed')}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={tr('Search activities...')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={actionFilter}
                  onChange={(event) => setActionFilter(event.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-48"
                >
                  <option value="all">
                    {tr('All activity types')}
                  </option>

                  {availableActions.map((action) => (
                    <option key={action} value={action}>
                      {formatAction(action)}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={30} className="animate-spin text-blue-600" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              {tr('Loading activity history...')}
            </p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
            <div className="rounded-full bg-slate-100 p-5">
              <History size={30} className="text-slate-400" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {tr('No activities found')}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {search || actionFilter !== 'all' || activeRequestId
                ? tr('Try changing your search or filters.')
                : tr('Activities will appear here as you use the platform.')}
            </p>

            {(search || actionFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearch('')
                  setActionFilter('all')
                }}
                className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
              >
                {tr('Clear search and filters')}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredActivities.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 px-5 py-5 transition hover:bg-slate-50 sm:px-6"
              >
                {/* Timeline Icon */}
                <div className="flex shrink-0 flex-col items-center">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Activity size={19} />
                  </div>

                  <div className="mt-2 h-full min-h-8 w-px bg-slate-200" />
                </div>

                {/* Activity Details */}
                <div className="min-w-0 flex-1">

                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="font-semibold text-slate-900">
                          {formatAction(item.action)}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getActionColor(item.action)}`}
                        >
                          {formatAction(item.action || 'Activity')}
                        </span>

                      </div>

                      <p className="mt-2 break-words text-sm leading-6 text-slate-600">
                        {item.description || tr('No description provided.')}
                      </p>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 sm:justify-end">
                        <CalendarDays size={13} />
                        {formatDate(item.created_at, locale)}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 sm:justify-end">
                        <Clock size={13} />
                        {formatTime(item.created_at, locale)}
                      </p>
                    </div>

                  </div>

                  {item.emergency_request_id && (
                    <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                      <Link2 size={13} className="shrink-0" />

                      <span className="font-medium">
                        {tr('Request')}
                      </span>

                      <span className="break-all">
                        {item.emergency_request_id}
                      </span>
                    </div>
                  )}

                  <p className="mt-3 truncate text-xs text-slate-400">
                    {tr('Activity ID:')} {item.id}
                  </p>

                </div>
              </div>
            ))}

          </div>
        )}

        {/* Footer */}
        {!loading && filteredActivities.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
            <p className="text-center text-xs text-slate-500">
              {tr('Showing')} {filteredActivities.length} {tr('activity records')} · {tr('Sorted newest first')}
            </p>
          </div>
        )}

      </div>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            {tr('Activity Audit Information')}
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            {tr('This page displays activity records associated with your authenticated account. Activity history is read-only. Records are retrieved directly from the backend.')}
          </p>
        </div>
      </div>

    </div>
  )
}

// --------------------------------------------------
// STATISTICS CARD
// --------------------------------------------------

function StatCard({ title, value, icon, color, subtitle, activityLabel }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>

        <span className="text-xs font-medium text-slate-400">
          {activityLabel}
        </span>
      </div>

      <p className="mt-4 text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {subtitle}
      </p>
    </div>
  )
}