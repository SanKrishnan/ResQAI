import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  X,
  UserSearch,
  ScanSearch,
} from 'lucide-react'

import * as missingService from '../../services/missingPersonService'
import { useLanguage } from '../../context/LanguageContext'

// --------------------------------------------------
// TRANSLATIONS
// Order: English, Tamil, Telugu, Kannada, Malayalam, Hindi
// --------------------------------------------------

const LABELS = {
  title: [
    'Missing Persons Management',
    'காணாமல் போனவர்கள் மேலாண்மை',
    'కనిపించని వ్యక్తుల నిర్వహణ',
    'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಗಳ ನಿರ್ವಹಣೆ',
    'കാണാതായ വ്യക്തികളുടെ മാനേജ്മെന്റ്',
    'लापता व्यक्तियों का प्रबंधन',
  ],
  description: [
    'Register missing people, record rescued survivors and identify possible matches.',
    'காணாமல் போனவர்களைப் பதிவு செய்து, மீட்கப்பட்டவர்களின் விவரங்களைச் சேமித்து, பொருத்தமான நபர்களைக் கண்டறியுங்கள்.',
    'కనిపించని వ్యక్తులను నమోదు చేయండి, రక్షించబడిన వారి వివరాలను నమోదు చేయండి మరియు సరిపోలే వ్యక్తులను గుర్తించండి.',
    'ಕಾಣೆಯಾದವರನ್ನು ನೋಂದಾಯಿಸಿ, ರಕ್ಷಿಸಲಾದವರ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಿ ಮತ್ತು ಹೊಂದಾಣಿಕೆಯ ವ್ಯಕ್ತಿಗಳನ್ನು ಗುರುತಿಸಿ.',
    'കാണാതായവരെ രജിസ്റ്റർ ചെയ്യുക, രക്ഷപ്പെട്ടവരുടെ വിവരങ്ങൾ രേഖപ്പെടുത്തുക, അനുയോജ്യമായ വ്യക്തികളെ കണ്ടെത്തുക.',
    'लापता लोगों को पंजीकृत करें, बचाए गए लोगों का विवरण दर्ज करें और संभावित मिलान खोजें।',
  ],
  refresh: ['Refresh', 'புதுப்பி', 'రిఫ్రెష్', 'ರಿಫ್ರೆಶ್', 'പുതുക്കുക', 'रिफ्रेश'],
  registerMissing: [
    'Register Missing Person',
    'காணாமல் போனவரைப் பதிவு செய்',
    'కనిపించని వ్యక్తిని నమోదు చేయండి',
    'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ',
    'കാണാതായ വ്യക്തിയെ രജിസ്റ്റർ ചെയ്യുക',
    'लापता व्यक्ति को पंजीकृत करें',
  ],
  totalMissing: ['Total Missing', 'மொத்த காணாமல் போனவர்கள்', 'మొత్తం కనిపించని వ్యక్తులు', 'ಒಟ್ಟು ಕಾಣೆಯಾದವರು', 'ആകെ കാണാതായവർ', 'कुल लापता'],
  registeredRecords: ['Registered records', 'பதிவு செய்யப்பட்ட பதிவுகள்', 'నమోదైన రికార్డులు', 'ನೋಂದಾಯಿತ ದಾಖಲೆಗಳು', 'രജിസ്റ്റർ ചെയ്ത രേഖകൾ', 'पंजीकृत रिकॉर्ड'],
  currentlyMissing: ['Currently Missing', 'தற்போது காணாமல் போனவர்கள்', 'ప్రస్తుతం కనిపించని వ్యక్తులు', 'ಪ್ರಸ್ತುತ ಕಾಣೆಯಾದವರು', 'നിലവിൽ കാണാതായവർ', 'वर्तमान में लापता'],
  awaitingIdentification: ['Awaiting identification', 'அடையாளம் காண காத்திருக்கிறது', 'గుర్తింపు కోసం వేచి ఉంది', 'ಗುರುತಿಸುವಿಕೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ', 'തിരിച്ചറിയലിനായി കാത്തിരിക്കുന്നു', 'पहचान की प्रतीक्षा में'],
  found: ['Found', 'கண்டுபிடிக்கப்பட்டவர்கள்', 'కనుగొనబడినవారు', 'ಪತ್ತೆಯಾದವರು', 'കണ്ടെത്തിയവർ', 'मिले हुए'],
  markedFound: ['Marked as found', 'கண்டுபிடிக்கப்பட்டதாகக் குறிக்கப்பட்டது', 'కనుగొనబడినట్లు గుర్తించబడింది', 'ಪತ್ತೆಯಾದವರು ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ', 'കണ്ടെത്തിയതായി അടയാളപ്പെടുത്തി', 'मिला हुआ चिह्नित'],
  survivors: ['Survivors', 'உயிர் பிழைத்தவர்கள்', 'ప్రాణాలతో బయటపడినవారు', 'ಬದುಕುಳಿದವರು', 'രക്ഷപ്പെട്ടവർ', 'जीवित बचे लोग'],
  survivorRecords: ['Registered survivor records', 'பதிவு செய்யப்பட்ட உயிர் பிழைத்தவர்களின் பதிவுகள்', 'నమోదైన ప్రాణాలతో బయటపడిన వారి రికార్డులు', 'ನೋಂದಾಯಿತ ಬದುಕುಳಿದವರ ದಾಖಲೆಗಳು', 'രജിസ്റ്റർ ചെയ്ത രക്ഷപ്പെട്ടവരുടെ രേഖകൾ', 'पंजीकृत जीवित बचे लोगों के रिकॉर्ड'],
  reunited: ['Reunited', 'மீண்டும் இணைக்கப்பட்டவர்கள்', 'తిరిగి కలిపినవారు', 'ಮತ್ತೆ ಒಂದಾದವರು', 'വീണ്ടും ഒന്നിച്ചവർ', 'पुनर्मिलित'],
  reunitedRecords: ['Reunited records', 'மீண்டும் இணைக்கப்பட்ட பதிவுகள்', 'తిరిగి కలిపిన రికార్డులు', 'ಮತ್ತೆ ಒಂದಾದ ದಾಖಲೆಗಳು', 'വീണ്ടും ഒന്നിച്ച രേഖകൾ', 'पुनर्मिलित रिकॉर्ड'],
  registerSurvivor: ['Register Rescued Survivor', 'மீட்கப்பட்டவரைப் பதிவு செய்', 'రక్షించబడిన వ్యక్తిని నమోదు చేయండి', 'ರಕ್ಷಿಸಲಾದ ವ್ಯಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ', 'രക്ഷപ്പെട്ട വ്യക്തിയെ രജിസ്റ്റർ ചെയ്യുക', 'बचाए गए व्यक्ति को पंजीकृत करें'],
  formDescription: ['Enter the available identification and location information.', 'கிடைக்கக்கூடிய அடையாளம் மற்றும் இருப்பிட விவரங்களை உள்ளிடவும்.', 'అందుబాటులో ఉన్న గుర్తింపు మరియు స్థాన వివరాలను నమోదు చేయండి.', 'ಲಭ್ಯವಿರುವ ಗುರುತು ಮತ್ತು ಸ್ಥಳದ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಿ.', 'ലഭ്യമായ തിരിച്ചറിയൽ, സ്ഥല വിവരങ്ങൾ നൽകുക.', 'उपलब्ध पहचान और स्थान की जानकारी दर्ज करें।'],
  missingPerson: ['Missing Person', 'காணாமல் போனவர்', 'కనిపించని వ్యక్తి', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿ', 'കാണാതായ വ്യക്തി', 'लापता व्यक्ति'],
  survivor: ['Survivor', 'உயிர் பிழைத்தவர்', 'ప్రాణాలతో బయటపడిన వ్యక్తి', 'ಬದುಕುಳಿದವರು', 'രക്ഷപ്പെട്ട വ്യക്തി', 'जीवित बचा व्यक्ति'],
  fullName: ['Full Name', 'முழுப் பெயர்', 'పూర్తి పేరు', 'ಪೂರ್ಣ ಹೆಸರು', 'പൂർണ്ണ പേര്', 'पूरा नाम'],
  enterFullName: ['Enter full name', 'முழுப் பெயரை உள்ளிடவும்', 'పూర్తి పేరును నమోదు చేయండి', 'ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ', 'പൂർണ്ണ പേര് നൽകുക', 'पूरा नाम दर्ज करें'],
  age: ['Age', 'வயது', 'వయస్సు', 'ವಯಸ್ಸು', 'പ്രായം', 'आयु'],
  estimatedAge: ['Estimated Age', 'தோராயமான வயது', 'అంచనా వయస్సు', 'ಅಂದಾಜು ವಯಸ್ಸು', 'ഏകദേശ പ്രായം', 'अनुमानित आयु'],
  enterAge: ['Enter age', 'வயதை உள்ளிடவும்', 'వయస్సును నమోదు చేయండి', 'ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ', 'പ്രായം നൽകുക', 'आयु दर्ज करें'],
  gender: ['Gender', 'பாலினம்', 'లింగం', 'ಲಿಂಗ', 'ലിംഗം', 'लिंग'],
  selectGender: ['Select gender', 'பாலினத்தைத் தேர்ந்தெடுக்கவும்', 'లింగాన్ని ఎంచుకోండి', 'ಲಿಂಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'ലിംഗം തിരഞ്ഞെടുക്കുക', 'लिंग चुनें'],
  male: ['Male', 'ஆண்', 'పురుషుడు', 'ಪುರುಷ', 'പുരുഷൻ', 'पुरुष'],
  female: ['Female', 'பெண்', 'స్త్రీ', 'ಮಹಿಳೆ', 'സ്ത്രീ', 'महिला'],
  other: ['Other', 'மற்றவை', 'ఇతర', 'ಇತರೆ', 'മറ്റുള്ളവ', 'अन्य'],
  unknown: ['Unknown', 'தெரியவில்லை', 'తెలియదు', 'ತಿಳಿದಿಲ್ಲ', 'അറിയില്ല', 'अज्ञात'],
  lastSeenLocation: ['Last Seen Location', 'கடைசியாகக் காணப்பட்ட இடம்', 'చివరిగా కనిపించిన స్థలం', 'ಕೊನೆಯದಾಗಿ ಕಂಡ ಸ್ಥಳ', 'അവസാനമായി കണ്ട സ്ഥലം', 'अंतिम बार देखा गया स्थान'],
  enterLastSeen: ['Enter last seen location', 'கடைசியாகக் காணப்பட்ட இடத்தை உள்ளிடவும்', 'చివరిగా కనిపించిన స్థలాన్ని నమోదు చేయండి', 'ಕೊನೆಯದಾಗಿ ಕಂಡ ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ', 'അവസാനമായി കണ്ട സ്ഥലം നൽകുക', 'अंतिम बार देखे गए स्थान को दर्ज करें'],
  lastSeenDate: ['Last Seen Date and Time', 'கடைசியாகக் காணப்பட்ட தேதி மற்றும் நேரம்', 'చివరిగా కనిపించిన తేదీ మరియు సమయం', 'ಕೊನೆಯದಾಗಿ ಕಂಡ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ', 'അവസാനമായി കണ്ട തീയതിയും സമയവും', 'अंतिम बार देखे जाने की तारीख और समय'],
  contactPerson: ['Contact Person', 'தொடர்பு நபர்', 'సంప్రదింపు వ్యక్తి', 'ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ', 'ബന്ധപ്പെടേണ്ട വ്യക്തി', 'संपर्क व्यक्ति'],
  familyContact: ['Family member or contact', 'குடும்ப உறுப்பினர் அல்லது தொடர்பு நபர்', 'కుటుంబ సభ్యుడు లేదా సంప్రదింపు వ్యక్తి', 'ಕುಟುಂಬದ ಸದಸ್ಯ ಅಥವಾ ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ', 'കുടുംബാംഗം അല്ലെങ്കിൽ ബന്ധപ്പെടേണ്ട വ്യക്തി', 'परिवार का सदस्य या संपर्क व्यक्ति'],
  contactPhone: ['Contact Phone', 'தொடர்பு தொலைபேசி', 'సంప్రదింపు ఫోన్', 'ಸಂಪರ್ಕ ದೂರವಾಣಿ', 'ബന്ധപ്പെടാനുള്ള ഫോൺ', 'संपर्क फ़ोन'],
  contactNumber: ['Contact number', 'தொடர்பு எண்', 'సంప్రదింపు నంబర్', 'ಸಂಪರ್ಕ ಸಂಖ್ಯೆ', 'ബന്ധപ്പെടാനുള്ള നമ്പർ', 'संपर्क नंबर'],
  latitude: ['Latitude', 'அட்சரேகை', 'అక్షాంశం', 'ಅಕ್ಷಾಂಶ', 'അക്ഷാംശം', 'अक्षांश'],
  longitude: ['Longitude', 'தீர்க்கரேகை', 'రేఖాంశం', 'ರೇಖಾಂಶ', 'രേഖാംശം', 'देशांतर'],
  optionalLatitude: ['Optional latitude', 'விருப்ப அட்சரேகை', 'ఐచ్ఛిక అక్షాంశం', 'ಐಚ್ಛಿಕ ಅಕ್ಷಾಂಶ', 'ഐച്ഛിക അക്ഷാംശം', 'वैकल्पिक अक्षांश'],
  optionalLongitude: ['Optional longitude', 'விருப்ப தீர்க்கரேகை', 'ఐచ్ఛిక రేఖాంశం', 'ಐಚ್ಛಿಕ ರೇಖಾಂಶ', 'ഐച്ഛിക രേഖാംശം', 'वैकल्पिक देशांतर'],
  physicalDescription: ['Physical Description', 'உடல் தோற்ற விவரம்', 'శారీరక వివరణ', 'ದೈಹಿಕ ವಿವರಣೆ', 'ശാരീരിക വിവരണം', 'शारीरिक विवरण'],
  describeAppearance: ['Describe clothing, appearance and other details', 'உடை, தோற்றம் மற்றும் பிற விவரங்களை விவரிக்கவும்', 'దుస్తులు, రూపం మరియు ఇతర వివరాలను వివరించండి', 'ಉಡುಪು, ನೋಟ ಮತ್ತು ಇತರ ವಿವರಗಳನ್ನು ವಿವರಿಸಿ', 'വസ്ത്രം, രൂപം, മറ്റ് വിവരങ്ങൾ എന്നിവ വിവരിക്കുക', 'कपड़े, रूप और अन्य विवरण बताएँ'],
  identifyingMarks: ['Identifying Marks', 'அடையாளக் குறிகள்', 'గుర్తింపు గుర్తులు', 'ಗುರುತಿನ ಗುರುತುಗಳು', 'തിരിച്ചറിയൽ അടയാളങ്ങൾ', 'पहचान के निशान'],
  marksPlaceholder: ['Scars, birthmarks, tattoos or other identifying features', 'தழும்புகள், பிறவிக் குறிகள், பச்சைக் குத்தல்கள் அல்லது பிற அடையாளங்கள்', 'మచ్చలు, పుట్టుమచ్చలు, పచ్చబొట్లు లేదా ఇతర గుర్తింపు లక్షణాలు', 'ಗಾಯದ ಗುರುತುಗಳು, ಜನ್ಮಗುರುತುಗಳು, ಹಚ್ಚೆಗಳು ಅಥವಾ ಇತರ ಗುರುತುಗಳು', 'മുറിവുപാടുകൾ, ജന്മമുദ്രകൾ, ടാറ്റൂകൾ അല്ലെങ്കിൽ മറ്റ് അടയാളങ്ങൾ', 'निशान, जन्मचिह्न, टैटू या अन्य पहचान की विशेषताएँ'],
  cancel: ['Cancel', 'ரத்துசெய்', 'రద్దు చేయండి', 'ರದ್ದುಮಾಡಿ', 'റദ്ദാക്കുക', 'रद्द करें'],
  registering: ['Registering...', 'பதிவு செய்யப்படுகிறது...', 'నమోదు చేస్తోంది...', 'ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...', 'രജിസ്റ്റർ ചെയ്യുന്നു...', 'पंजीकरण हो रहा है...'],
  registerPerson: ['Register Person', 'நபரைப் பதிவு செய்', 'వ్యక్తిని నమోదు చేయండి', 'ವ್ಯಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ', 'വ്യക്തിയെ രജിസ്റ്റർ ചെയ്യുക', 'व्यक्ति को पंजीकृत करें'],
  tabsMissing: ['Missing Persons', 'காணாமல் போனவர்கள்', 'కనిపించని వ్యక్తులు', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಗಳು', 'കാണാതായവർ', 'लापता व्यक्ति'],
  possibleMatches: ['Possible Matches', 'சாத்தியமான பொருத்தங்கள்', 'సాధ్యమైన సరిపోలికలు', 'ಸಂಭವನೀಯ ಹೊಂದಾಣಿಕೆಗಳು', 'സാധ്യമായ പൊരുത്തങ്ങൾ', 'संभावित मिलान'],
  searchPlaceholder: ['Search by name, location or ID...', 'பெயர், இடம் அல்லது ID மூலம் தேடுங்கள்...', 'పేరు, స్థలం లేదా ID ద్వారా వెతకండి...', 'ಹೆಸರು, ಸ್ಥಳ ಅಥವಾ ID ಮೂಲಕ ಹುಡುಕಿ...', 'പേര്, സ്ഥലം അല്ലെങ്കിൽ ID ഉപയോഗിച്ച് തിരയുക...', 'नाम, स्थान या ID से खोजें...'],
  allStatuses: ['All statuses', 'அனைத்து நிலைகளும்', 'అన్ని స్థితులు', 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು', 'എല്ലാ നിലകളും', 'सभी स्थितियाँ'],
  missing: ['Missing', 'காணவில்லை', 'కనిపించలేదు', 'ಕಾಣೆಯಾಗಿದ್ದಾರೆ', 'കാണാതായി', 'लापता'],
  closed: ['Closed', 'மூடப்பட்டது', 'మూసివేయబడింది', 'ಮುಚ್ಚಲಾಗಿದೆ', 'അടച്ചു', 'बंद'],
  identified: ['Identified', 'அடையாளம் காணப்பட்டது', 'గుర్తించబడింది', 'ಗುರುತಿಸಲಾಗಿದೆ', 'തിരിച്ചറിഞ്ഞു', 'पहचान की गई'],
  verified: ['Verified', 'சரிபார்க்கப்பட்டது', 'ధృవీకరించబడింది', 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ', 'സ്ഥിരീകരിച്ചു', 'सत्यापित'],
  loadingRecords: ['Loading records...', 'பதிவுகள் ஏற்றப்படுகின்றன...', 'రికార్డులు లోడ్ అవుతున్నాయి...', 'ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...', 'രേഖകൾ ലോഡ് ചെയ്യുന്നു...', 'रिकॉर्ड लोड हो रहे हैं...'],
  missingRecords: ['Missing Person Records', 'காணாமல் போனவர்களின் பதிவுகள்', 'కనిపించని వ్యక్తుల రికార్డులు', 'ಕಾಣೆಯಾದವರ ದಾಖಲೆಗಳು', 'കാണാതായവരുടെ രേഖകൾ', 'लापता व्यक्तियों के रिकॉर्ड'],
  missingRecordsDescription: ['Search registered missing persons and generate possible matches.', 'பதிவு செய்யப்பட்ட காணாமல் போனவர்களைத் தேடி சாத்தியமான பொருத்தங்களைக் கண்டறியுங்கள்.', 'నమోదైన వ్యక్తులను వెతికి సాధ్యమైన సరిపోలికలను రూపొందించండి.', 'ನೋಂದಾಯಿತ ಕಾಣೆಯಾದವರನ್ನು ಹುಡುಕಿ ಸಂಭವನೀಯ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ರಚಿಸಿ.', 'രജിസ്റ്റർ ചെയ്ത കാണാതായവരെ തിരഞ്ഞ് സാധ്യമായ പൊരുത്തങ്ങൾ കണ്ടെത്തുക.', 'पंजीकृत लापता व्यक्तियों को खोजें और संभावित मिलान तैयार करें।'],
  noMissing: ['No missing person records found', 'காணாமல் போனவர்களின் பதிவுகள் எதுவும் இல்லை', 'కనిపించని వ్యక్తుల రికార్డులు కనుగొనబడలేదు', 'ಕಾಣೆಯಾದವರ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ', 'കാണാതായവരുടെ രേഖകളൊന്നും കണ്ടെത്തിയില്ല', 'लापता व्यक्तियों का कोई रिकॉर्ड नहीं मिला'],
  changeFilters: ['Register a person or change your search filters.', 'ஒருவரைப் பதிவு செய்யவும் அல்லது தேடல் வடிகட்டிகளை மாற்றவும்.', 'వ్యక్తిని నమోదు చేయండి లేదా శోధన ఫిల్టర్‌లను మార్చండి.', 'ವ್ಯಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ ಅಥವಾ ಹುಡುಕಾಟ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ.', 'ഒരാളെ രജിസ്റ്റർ ചെയ്യുക അല്ലെങ്കിൽ തിരയൽ ഫിൽട്ടറുകൾ മാറ്റുക.', 'किसी व्यक्ति को पंजीकृत करें या खोज फ़िल्टर बदलें।'],
  ageUnknown: ['Age unknown', 'வயது தெரியவில்லை', 'వయస్సు తెలియదు', 'ವಯಸ್ಸು ತಿಳಿದಿಲ್ಲ', 'പ്രായം അറിയില്ല', 'आयु अज्ञात'],
  lastSeen: ['Last seen:', 'கடைசியாகக் காணப்பட்டது:', 'చివరిగా కనిపించింది:', 'ಕೊನೆಯದಾಗಿ ಕಂಡದ್ದು:', 'അവസാനമായി കണ്ടത്:', 'अंतिम बार देखा गया:'],
  contact: ['Contact:', 'தொடர்பு:', 'సంప్రదింపు:', 'ಸಂಪರ್ಕ:', 'ബന്ധപ്പെടുക:', 'संपर्क:'],
  viewMatches: ['View Matches', 'பொருத்தங்களைக் காண்க', 'సరిపోలికలను చూడండి', 'ಹೊಂದಾಣಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ', 'പൊരുത്തങ്ങൾ കാണുക', 'मिलान देखें'],
  findMatches: ['Find Matches', 'பொருத்தங்களைக் கண்டறி', 'సరిపోలికలను కనుగొనండి', 'ಹೊಂದಾಣಿಕೆಗಳನ್ನು ಹುಡುಕಿ', 'പൊരുത്തങ്ങൾ കണ്ടെത്തുക', 'मिलान खोजें'],
  survivorRecords: ['Rescued Survivor Records', 'மீட்கப்பட்டவர்களின் பதிவுகள்', 'రక్షించబడిన వారి రికార్డులు', 'ರಕ್ಷಿಸಲಾದವರ ದಾಖಲೆಗಳು', 'രക്ഷപ്പെട്ടവരുടെ രേഖകൾ', 'बचाए गए लोगों के रिकॉर्ड'],
  survivorsDescription: ['Registered survivors available for matching.', 'பொருத்தம் காணக் கிடைக்கும் பதிவு செய்யப்பட்ட உயிர் பிழைத்தவர்கள்.', 'సరిపోలిక కోసం అందుబాటులో ఉన్న నమోదైన ప్రాణాలతో బయటపడినవారు.', 'ಹೊಂದಾಣಿಕೆಗಾಗಿ ಲಭ್ಯವಿರುವ ನೋಂದಾಯಿತ ಬದುಕುಳಿದವರು.', 'പൊരുത്തപ്പെടുത്തലിനായി രജിസ്റ്റർ ചെയ്ത രക്ഷപ്പെട്ടവർ.', 'मिलान के लिए उपलब्ध पंजीकृत जीवित बचे लोग।'],
  noSurvivors: ['No survivor records found', 'உயிர் பிழைத்தவர்களின் பதிவுகள் எதுவும் இல்லை', 'ప్రాణాలతో బయటపడిన వారి రికార్డులు కనుగొనబడలేదు', 'ಬದುಕುಳಿದವರ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ', 'രക്ഷപ്പെട്ടവരുടെ രേഖകളൊന്നും കണ്ടെത്തിയില്ല', 'जीवित बचे लोगों का कोई रिकॉर्ड नहीं मिला'],
  registerSurvivorHelp: ['Register a rescued survivor to begin matching.', 'பொருத்தம் காண மீட்கப்பட்டவரைப் பதிவு செய்யவும்.', 'సరిపోలిక ప్రారంభించడానికి రక్షించబడిన వ్యక్తిని నమోదు చేయండి.', 'ಹೊಂದಾಣಿಕೆ ಪ್ರಾರಂಭಿಸಲು ರಕ್ಷಿಸಲಾದ ವ್ಯಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ.', 'പൊരുത്തപ്പെടുത്തൽ ആരംഭിക്കാൻ രക്ഷപ്പെട്ട വ്യക്തിയെ രജിസ്റ്റർ ചെയ്യുക.', 'मिलान शुरू करने के लिए बचाए गए व्यक्ति को पंजीकृत करें।'],
  foundLocation: ['Found Location', 'கண்டுபிடிக்கப்பட்ட இடம்', 'కనుగొనబడిన స్థలం', 'ಪತ್ತೆಯಾದ ಸ್ಥಳ', 'കണ്ടെത്തിയ സ്ഥലം', 'मिला हुआ स्थान'],
  foundPlaceholder: ['Where was the survivor found?', 'உயிர் பிழைத்தவர் எங்கு கண்டுபிடிக்கப்பட்டார்?', 'వ్యక్తి ఎక్కడ కనుగొనబడ్డారు?', 'ಬದುಕುಳಿದವರು ಎಲ್ಲಿ ಪತ್ತೆಯಾದರು?', 'രക്ഷപ്പെട്ട വ്യക്തിയെ എവിടെയാണ് കണ്ടെത്തിയത്?', 'जीवित व्यक्ति कहाँ मिला?'],
  hospitalName: ['Hospital Name', 'மருத்துவமனை பெயர்', 'ఆసుపత్రి పేరు', 'ಆಸ್ಪತ್ರೆಯ ಹೆಸರು', 'ആശുപത്രിയുടെ പേര്', 'अस्पताल का नाम'],
  hospitalPlaceholder: ['Hospital or shelter name', 'மருத்துவமனை அல்லது தங்குமிடம் பெயர்', 'ఆసుపత్రి లేదా ఆశ్రయం పేరు', 'ಆಸ್ಪತ್ರೆ ಅಥವಾ ಆಶ್ರಯದ ಹೆಸರು', 'ആശുപത്രി അല്ലെങ്കിൽ അഭയകേന്ദ്രത്തിന്റെ പേര്', 'अस्पताल या आश्रय का नाम'],
  describePhysical: ['Describe physical appearance', 'உடல் தோற்றத்தை விவரிக்கவும்', 'శారీరక రూపాన్ని వివరించండి', 'ದೈಹಿಕ ನೋಟವನ್ನು ವಿವರಿಸಿ', 'ശാരീരിക രൂപം വിവരിക്കുക', 'शारीरिक रूप का वर्णन करें'],
  registered: ['Registered:', 'பதிவு செய்யப்பட்டது:', 'నమోదైంది:', 'ನೋಂದಾಯಿಸಲಾಗಿದೆ:', 'രജിസ്റ്റർ ചെയ്തത്:', 'पंजीकृत:'],
  matchesTitle: ['Possible Person Matches', 'சாத்தியமான நபர் பொருத்தங்கள்', 'సాధ్యమైన వ్యక్తి సరిపోలికలు', 'ಸಂಭವನೀಯ ವ್ಯಕ್ತಿ ಹೊಂದಾಣಿಕೆಗಳು', 'സാധ്യമായ വ്യക്തി പൊരുത്തങ്ങൾ', 'संभावित व्यक्ति मिलान'],
  matchesDescription: ['Generate candidate matches for a missing person and review their confidence scores.', 'காணாமல் போனவருக்கான பொருத்தங்களை உருவாக்கி நம்பகத்தன்மை மதிப்பெண்களைச் சரிபார்க்கவும்.', 'కనిపించని వ్యక్తికి సరిపోలికలను రూపొందించి వాటి విశ్వసనీయత స్కోర్‌లను పరిశీలించండి.', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಗೆ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ರಚಿಸಿ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹತೆ ಅಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', 'കാണാതായ വ്യക്തിക്ക് പൊരുത്തങ്ങൾ സൃഷ്ടിച്ച് വിശ്വാസ്യതാ സ്കോറുകൾ പരിശോധിക്കുക.', 'लापता व्यक्ति के लिए संभावित मिलान तैयार करें और उनके विश्वास स्कोर की समीक्षा करें।'],
  selectPerson: ['Select a missing person', 'காணாமல் போன ஒருவரைத் தேர்ந்தெடுக்கவும்', 'కనిపించని వ్యక్తిని ఎంచుకోండి', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'കാണാതായ വ്യക്തിയെ തിരഞ്ഞെടുക്കുക', 'लापता व्यक्ति चुनें'],
  selectPersonHelp: ['Open Missing Persons and select Find Matches.', 'காணாமல் போனவர்கள் பகுதிக்குச் சென்று பொருத்தங்களைக் கண்டறி என்பதைத் தேர்ந்தெடுக்கவும்.', 'కనిపించని వ్యక్తుల విభాగానికి వెళ్లి సరిపోలికలను కనుగొనండి ఎంచుకోండి.', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಗಳ ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ಹುಡುಕಿ ಆಯ್ಕೆಮಾಡಿ.', 'കാണാതായവരുടെ വിഭാഗത്തിൽ പോയി പൊരുത്തങ്ങൾ കണ്ടെത്തുക തിരഞ്ഞെടുക്കുക.', 'लापता व्यक्ति अनुभाग खोलें और मिलान खोजें चुनें।'],
  viewMissing: ['View Missing Persons', 'காணாமல் போனவர்களைக் காண்க', 'కనిపించని వ్యక్తులను చూడండి', 'ಕಾಣೆಯಾದವರನ್ನು ವೀಕ್ಷಿಸಿ', 'കാണാതായവരെ കാണുക', 'लापता व्यक्तियों को देखें'],
  matchingFor: ['Matching for', 'பொருத்தம் காணப்படுவது:', 'సరిపోలిక కోసం:', 'ಹೊಂದಾಣಿಕೆಗಾಗಿ:', 'പൊരുത്തപ്പെടുത്തുന്നത്:', 'मिलान किया जा रहा है:'],
  generateMatches: ['Generate Matches', 'பொருத்தங்களை உருவாக்கு', 'సరిపోలికలను రూపొందించండి', 'ಹೊಂದಾಣಿಕೆಗಳನ್ನು ರಚಿಸಿ', 'പൊരുത്തങ്ങൾ സൃഷ്ടിക്കുക', 'मिलान तैयार करें'],
  comparing: ['Comparing available survivor records...', 'கிடைக்கும் உயிர் பிழைத்தவர்களின் பதிவுகள் ஒப்பிடப்படுகின்றன...', 'అందుబాటులో ఉన్న రికార్డులను పోల్చుతోంది...', 'ಲಭ್ಯವಿರುವ ದಾಖಲೆಗಳನ್ನು ಹೋಲಿಸಲಾಗುತ್ತಿದೆ...', 'ലഭ്യമായ രേഖകൾ താരതമ്യം ചെയ്യുന്നു...', 'उपलब्ध रिकॉर्ड की तुलना की जा रही है...'],
  noMatches: ['No possible matches found', 'சாத்தியமான பொருத்தங்கள் எதுவும் இல்லை', 'సాధ్యమైన సరిపోలికలు కనుగొనబడలేదు', 'ಸಂಭವನೀಯ ಹೊಂದಾಣಿಕೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ', 'സാധ്യമായ പൊരുത്തങ്ങളൊന്നും കണ്ടെത്തിയില്ല', 'कोई संभावित मिलान नहीं मिला'],
  generateOrRegister: ['Generate matches or register more survivor records.', 'பொருத்தங்களை உருவாக்கவும் அல்லது மேலும் உயிர் பிழைத்தவர்களைப் பதிவு செய்யவும்.', 'సరిపోలికలను రూపొందించండి లేదా మరిన్ని రికార్డులను నమోదు చేయండి.', 'ಹೊಂದಾಣಿಕೆಗಳನ್ನು ರಚಿಸಿ ಅಥವಾ ಹೆಚ್ಚಿನ ದಾಖಲೆಗಳನ್ನು ನೋಂದಾಯಿಸಿ.', 'പൊരുത്തങ്ങൾ സൃഷ്ടിക്കുക അല്ലെങ്കിൽ കൂടുതൽ രക്ഷപ്പെട്ടവരെ രജിസ്റ്റർ ചെയ്യുക.', 'मिलान तैयार करें या अधिक जीवित बचे लोगों को पंजीकृत करें।'],
  survivorRecord: ['Survivor record', 'உயிர் பிழைத்தவர் பதிவு', 'ప్రాణాలతో బయటపడిన వ్యక్తి రికార్డు', 'ಬದುಕುಳಿದವರ ದಾಖಲೆ', 'രക്ഷപ്പെട്ട വ്യക്തിയുടെ രേഖ', 'जीवित व्यक्ति का रिकॉर्ड'],
  survivorId: ['Survivor ID:', 'உயிர் பிழைத்தவர் ID:', 'సర్వైవర్ ID:', 'ಬದುಕುಳಿದವರ ID:', 'രക്ഷപ്പെട്ട വ്യക്തിയുടെ ID:', 'जीवित व्यक्ति ID:'],
  years: ['years', 'வயது', 'సంవత్సరాలు', 'ವರ್ಷಗಳು', 'വയസ്സ്', 'वर्ष'],
  genderUnknown: ['Gender unknown', 'பாலினம் தெரியவில்லை', 'లింగం తెలియదు', 'ಲಿಂಗ ತಿಳಿದಿಲ್ಲ', 'ലിംഗം അറിയില്ല', 'लिंग अज्ञात'],
  matchConfidence: ['Match confidence', 'பொருத்த நம்பகத்தன்மை', 'సరిపోలిక విశ్వసనీయత', 'ಹೊಂದಾಣಿಕೆ ವಿಶ್ವಾಸಾರ್ಹತೆ', 'പൊരുത്തത്തിന്റെ വിശ്വാസ്യത', 'मिलान विश्वास स्तर'],
  reviewNotes: ['Review Notes (Optional)', 'மதிப்பாய்வு குறிப்புகள் (விருப்பம்)', 'సమీక్ష గమనికలు (ఐచ్ఛికం)', 'ವಿಮರ್ಶೆ ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)', 'അവലോകന കുറിപ്പുകൾ (ഓപ്ഷണൽ)', 'समीक्षा नोट्स (वैकल्पिक)'],
  notesPlaceholder: ['Add verification notes...', 'சரிபார்ப்பு குறிப்புகளைச் சேர்க்கவும்...', 'ధృవీకరణ గమనికలను జోడించండి...', 'ಪರಿಶೀಲನೆ ಟಿಪ್ಪಣಿಗಳನ್ನು ಸೇರಿಸಿ...', 'സ്ഥിരീകരണ കുറിപ്പുകൾ ചേർക്കുക...', 'सत्यापन नोट्स जोड़ें...'],
  rejectMatch: ['Reject Match', 'பொருத்தத்தை நிராகரி', 'సరిపోలికను తిరస్కరించండి', 'ಹೊಂದಾಣಿಕೆಯನ್ನು ತಿರಸ್ಕರಿಸಿ', 'പൊരുത്തം നിരസിക്കുക', 'मिलान अस्वीकार करें'],
  confirmMatch: ['Confirm Match', 'பொருத்தத்தை உறுதிப்படுத்து', 'సరిపోలికను నిర్ధారించండి', 'ಹೊಂದಾಣಿಕೆಯನ್ನು ದೃಢೀಕರಿಸಿ', 'പൊരുത്തം സ്ഥിരീകരിക്കുക', 'मिलान की पुष्टि करें'],
  algorithmTitle: ['Person Matching System', 'நபர் பொருத்த அமைப்பு', 'వ్యక్తి సరిపోలిక వ్యవస్థ', 'ವ್ಯಕ್ತಿ ಹೊಂದಾಣಿಕೆ ವ್ಯವಸ್ಥೆ', 'വ്യക്തി പൊരുത്തപ്പെടുത്തൽ സംവിധാനം', 'व्यक्ति मिलान प्रणाली'],
  algorithmDescription: [
    'The backend compares name similarity, age, gender, identifying marks and physical descriptions. Candidate matches with a confidence score of at least 35% are returned. Every match requires human verification before confirmation. A confidence score is not proof of identity.',
    'பின்புற அமைப்பு பெயர் ஒற்றுமை, வயது, பாலினம், அடையாளக் குறிகள் மற்றும் உடல் விவரங்களை ஒப்பிடுகிறது. குறைந்தது 35% நம்பகத்தன்மை கொண்ட பொருத்தங்கள் காட்டப்படும். ஒவ்வொரு பொருத்தமும் உறுதிப்படுத்தப்படுவதற்கு முன் மனித சரிபார்ப்பு அவசியம். நம்பகத்தன்மை மதிப்பெண் அடையாளத்திற்கான சான்று அல்ல.',
    'బ్యాకెండ్ పేరు సారూప్యత, వయస్సు, లింగం, గుర్తింపు గుర్తులు మరియు శారీరక వివరణలను పోల్చుతుంది. కనీసం 35% విశ్వసనీయత ఉన్న సరిపోలికలు చూపబడతాయి. ప్రతి సరిపోలికను నిర్ధారించే ముందు మనిషి ధృవీకరించాలి. విశ్వసనీయత స్కోర్ గుర్తింపుకు రుజువు కాదు.',
    'ಬ್ಯಾಕೆಂಡ್ ಹೆಸರು ಸಾಮ್ಯತೆ, ವಯಸ್ಸು, ಲಿಂಗ, ಗುರುತಿನ ಗುರುತುಗಳು ಮತ್ತು ದೈಹಿಕ ವಿವರಣೆಗಳನ್ನು ಹೋಲಿಸುತ್ತದೆ. ಕನಿಷ್ಠ 35% ವಿಶ್ವಾಸಾರ್ಹತೆ ಹೊಂದಿರುವ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತದೆ. ದೃಢೀಕರಿಸುವ ಮೊದಲು ಪ್ರತಿಯೊಂದು ಹೊಂದಾಣಿಕೆಯನ್ನು ಮಾನವ ಪರಿಶೀಲನೆ ಮಾಡಬೇಕು. ವಿಶ್ವಾಸಾರ್ಹತೆ ಅಂಕವು ಗುರುತಿನ ಪುರಾವೆಯಲ್ಲ.',
    'ബാക്കെൻഡ് പേര് സാമ്യം, പ്രായം, ലിംഗം, തിരിച്ചറിയൽ അടയാളങ്ങൾ, ശാരീരിക വിവരണങ്ങൾ എന്നിവ താരതമ്യം ചെയ്യുന്നു. കുറഞ്ഞത് 35% വിശ്വാസ്യതയുള്ള പൊരുത്തങ്ങൾ നൽകും. സ്ഥിരീകരിക്കുന്നതിന് മുമ്പ് ഓരോ പൊരുത്തവും മനുഷ്യൻ പരിശോധിക്കണം. വിശ്വാസ്യതാ സ്കോർ വ്യക്തിത്വത്തിന്റെ തെളിവല്ല.',
    'बैकएंड नाम की समानता, आयु, लिंग, पहचान के निशान और शारीरिक विवरण की तुलना करता है। कम से कम 35% विश्वास स्कोर वाले संभावित मिलान दिखाए जाते हैं। पुष्टि से पहले हर मिलान का मानव सत्यापन आवश्यक है। विश्वास स्कोर पहचान का प्रमाण नहीं है।',
  ],
  nameWeight: ['Name: 35%', 'பெயர்: 35%', 'పేరు: 35%', 'ಹೆಸರು: 35%', 'പേര്: 35%', 'नाम: 35%'],
  ageWeight: ['Age: 20%', 'வயது: 20%', 'వయస్సు: 20%', 'ವಯಸ್ಸು: 20%', 'പ്രായം: 20%', 'आयु: 20%'],
  genderWeight: ['Gender: 10%', 'பாலினம்: 10%', 'లింగం: 10%', 'ಲಿಂಗ: 10%', 'ലിംഗം: 10%', 'लिंग: 10%'],
  marksWeight: ['Identifying Marks: 20%', 'அடையாளக் குறிகள்: 20%', 'గుర్తింపు గుర్తులు: 20%', 'ಗುರುತಿನ ಗುರುತುಗಳು: 20%', 'തിരിച്ചറിയൽ അടയാളങ്ങൾ: 20%', 'पहचान के निशान: 20%'],
  descriptionWeight: ['Description: 15%', 'விவரம்: 15%', 'వివరణ: 15%', 'ವಿವರಣೆ: 15%', 'വിവരണം: 15%', 'विवरण: 15%'],
  successMissing: ['Missing person registered successfully.', 'காணாமல் போனவர் வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்.', 'కనిపించని వ్యక్తి విజయవంతంగా నమోదు చేయబడ్డారు.', 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ.', 'കാണാതായ വ്യക്തിയെ വിജയകരമായി രജിസ്റ്റർ ചെയ്തു.', 'लापता व्यक्ति सफलतापूर्वक पंजीकृत किया गया।'],
  successSurvivor: ['Survivor registered successfully.', 'உயிர் பிழைத்தவர் வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்.', 'ప్రాణాలతో బయటపడిన వ్యక్తి విజయవంతంగా నమోదు చేయబడ్డారు.', 'ಬದುಕುಳಿದವರನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ.', 'രക്ഷപ്പെട്ട വ്യക്തിയെ വിജയകരമായി രജിസ്റ്റർ ചെയ്തു.', 'जीवित बचा व्यक्ति सफलतापूर्वक पंजीकृत किया गया।'],
  matchesReturned: [
    'possible match(es) returned by the matching service.',
    'சாத்தியமான பொருத்தங்கள் பொருத்த சேவையிலிருந்து கிடைத்தன.',
    'సాధ్యమైన సరిపోలికలు మ్యాచింగ్ సేవ ద్వారా అందించబడ్డాయి.',
    'ಸಂಭವನೀಯ ಹೊಂದಾಣಿಕೆಗಳು ಮ್ಯಾಚಿಂಗ್ ಸೇವೆಯಿಂದ ದೊರೆತಿವೆ.',
    'സാധ്യമായ പൊരുത്തങ്ങൾ മാച്ചിംഗ് സേവനം നൽകി.',
    'संभावित मिलान मिलान सेवा द्वारा लौटाए गए।',
  ],
  confirmedMessage: [
    'Match confirmed. Missing person status and survivor status have been updated by the backend.',
    'பொருத்தம் உறுதிப்படுத்தப்பட்டது. காணாமல் போனவர் மற்றும் உயிர் பிழைத்தவரின் நிலைகள் புதுப்பிக்கப்பட்டுள்ளன.',
    'సరిపోలిక నిర్ధారించబడింది. సంబంధిత స్థితులు బ్యాకెండ్‌లో నవీకరించబడ్డాయి.',
    'ಹೊಂದಾಣಿಕೆಯನ್ನು ದೃಢೀಕರಿಸಲಾಗಿದೆ. ಸಂಬಂಧಿತ ಸ್ಥಿತಿಗಳನ್ನು ಬ್ಯಾಕೆಂಡ್ ನವೀಕರಿಸಿದೆ.',
    'പൊരുത്തം സ്ഥിരീകരിച്ചു. ബന്ധപ്പെട്ട നിലകൾ ബാക്കെൻഡ് പുതുക്കിയിട്ടുണ്ട്.',
    'मिलान की पुष्टि हुई। संबंधित स्थितियाँ बैकएंड द्वारा अपडेट की गई हैं।',
  ],
  rejectedMessage: [
    'Possible match rejected.',
    'சாத்தியமான பொருத்தம் நிராகரிக்கப்பட்டது.',
    'సాధ్యమైన సరిపోలిక తిరస్కరించబడింది.',
    'ಸಂಭವನೀಯ ಹೊಂದಾಣಿಕೆಯನ್ನು ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.',
    'സാധ്യമായ പൊരുത്തം നിരസിച്ചു.',
    'संभावित मिलान अस्वीकार किया गया।',
  ],
  genericError: [
    'Something went wrong. Please try again.',
    'ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    'ఏదో తప్పు జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    'ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'എന്തോ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.',
    'कुछ गलत हो गया। कृपया पुनः प्रयास करें।',
  ],
}

const LOCALE_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

const STATUS_LABELS = {
  missing: 'missing',
  found: 'found',
  reunited: 'reunited',
  closed: 'closed',
  identified: 'identified',
  verified: 'verified',
  pending: 'pending',
  confirmed: 'confirmed',
  rejected: 'rejected',
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const initialMissing = {
  full_name: '',
  age: '',
  gender: '',
  physical_description: '',
  identifying_marks: '',
  last_seen_location: '',
  latitude: '',
  longitude: '',
  last_seen_at: '',
  contact_person: '',
  contact_phone: '',
}

const initialSurvivor = {
  full_name: '',
  estimated_age: '',
  gender: '',
  physical_description: '',
  identifying_marks: '',
  found_location: '',
  latitude: '',
  longitude: '',
  hospital_name: '',
}

function getError(error) {
  return (
    error?.response?.data?.detail ||
    error?.message ||
    'Something went wrong. Please try again.'
  )
}

function formatDate(value, locale = 'en-IN') {
  if (!value) return 'Not provided'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not provided'

  return date.toLocaleString(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function StatusBadge({ status, tr }) {
  const styles = {
    missing: 'bg-red-50 text-red-700 ring-red-200',
    found: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    reunited: 'bg-green-50 text-green-700 ring-green-200',
    closed: 'bg-slate-100 text-slate-600 ring-slate-200',
    identified: 'bg-blue-50 text-blue-700 ring-blue-200',
    verified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    pending: 'bg-orange-50 text-orange-700 ring-orange-200',
    confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    rejected: 'bg-red-50 text-red-700 ring-red-200',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ${
        styles[status] || 'bg-slate-100 text-slate-600 ring-slate-200'
      }`}
    >
      {STATUS_LABELS[status] ? tr(STATUS_LABELS[status]) : status || tr('unknown')}
    </span>
  )
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  const colors = {
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">{value}</h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  name,
  value,
  onChange,
  required,
  type = 'text',
  placeholder,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}{required ? ' *' : ''}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={type === 'number' ? 0 : undefined}
        step={type === 'number' ? 'any' : undefined}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  )
}

function TextAreaField({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={3}
        placeholder={placeholder}
        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  )
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function MissingPersons() {
  const { language } = useLanguage()

  const languageIndex = {
    en: 0,
    ta: 1,
    te: 2,
    kn: 3,
    ml: 4,
    hi: 5,
  }[language] ?? 0

  const tr = useCallback(
    (key) => LABELS[key]?.[languageIndex] || LABELS[key]?.[0] || key,
    [languageIndex]
  )

  const locale = LOCALE_MAP[language] || 'en-IN'

  const [missingPersons, setMissingPersons] = useState([])
  const [survivors, setSurvivors] = useState([])
  const [matches, setMatches] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [matchingLoading, setMatchingLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [activeTab, setActiveTab] = useState('missing')
  const [showForm, setShowForm] = useState(false)
  const [formType, setFormType] = useState('missing')

  const [missingForm, setMissingForm] = useState(initialMissing)
  const [survivorForm, setSurvivorForm] = useState(initialSurvivor)

  const [selectedPerson, setSelectedPerson] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [reviewingMatch, setReviewingMatch] = useState(null)
  const [reviewNotes, setReviewNotes] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [missingResponse, survivorResponse] = await Promise.all([
        missingService.getAll(),
        missingService.getSurvivors(),
      ])

      setMissingPersons(
        Array.isArray(missingResponse.data) ? missingResponse.data : []
      )

      setSurvivors(
        Array.isArray(survivorResponse.data) ? survivorResponse.data : []
      )
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const stats = useMemo(
    () => ({
      totalMissing: missingPersons.length,
      currentlyMissing: missingPersons.filter(
        (person) => person.status === 'missing'
      ).length,
      found: missingPersons.filter(
        (person) => person.status === 'found'
      ).length,
      survivors: survivors.length,
      reunited: missingPersons.filter(
        (person) => person.status === 'reunited'
      ).length,
    }),
    [missingPersons, survivors]
  )

  const filteredMissing = useMemo(() => {
    const query = search.trim().toLowerCase()

    return missingPersons.filter((person) => {
      const matchesSearch =
        !query ||
        [
          person.full_name,
          person.last_seen_location,
          person.contact_person,
          person.contact_phone,
          person.id,
        ].some((value) => String(value || '').toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'all' || person.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [missingPersons, search, statusFilter])

  const filteredSurvivors = useMemo(() => {
    const query = search.trim().toLowerCase()

    return survivors.filter((person) => {
      const matchesSearch =
        !query ||
        [
          person.full_name,
          person.found_location,
          person.hospital_name,
          person.id,
        ].some((value) => String(value || '').toLowerCase().includes(query))

      const matchesStatus =
        statusFilter === 'all' || person.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [survivors, search, statusFilter])

  const survivorMap = useMemo(
    () => Object.fromEntries(survivors.map((person) => [person.id, person])),
    [survivors]
  )

  function updateMissingField(event) {
    setMissingForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  function updateSurvivorField(event) {
    setSurvivorForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  function closeForm() {
    setShowForm(false)
    setMissingForm(initialMissing)
    setSurvivorForm(initialSurvivor)
  }

  function openRegistration(type) {
    setFormType(type)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function buildPayload(form, ageField) {
    const payload = { ...form }

    payload[ageField] =
      form[ageField] === '' ? null : Number(form[ageField])

    payload.latitude =
      form.latitude === '' ? null : Number(form.latitude)

    payload.longitude =
      form.longitude === '' ? null : Number(form.longitude)

    Object.keys(payload).forEach((key) => {
      if (typeof payload[key] === 'string') {
        payload[key] = payload[key].trim() || null
      }
    })

    return payload
  }

  async function handleMissingSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const payload = buildPayload(missingForm, 'age')

      if (payload.last_seen_at) {
        payload.last_seen_at = new Date(payload.last_seen_at).toISOString()
      }

      await missingService.create(payload)

      setSuccess(tr('successMissing'))
      closeForm()
      await loadData()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSurvivorSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const payload = buildPayload(survivorForm, 'estimated_age')

      await missingService.createSurvivor(payload)

      setSuccess(tr('successSurvivor'))
      closeForm()
      await loadData()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function loadMatches(person) {
    setSelectedPerson(person)
    setMatches([])
    setError('')
    setSuccess('')
    setActiveTab('matches')
    setMatchingLoading(true)

    try {
      const response = await missingService.getMatches(person.id)
      setMatches(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(getError(err))
    } finally {
      setMatchingLoading(false)
    }
  }

  async function generateMatches(person) {
    setSelectedPerson(person)
    setActiveTab('matches')
    setError('')
    setSuccess('')
    setMatchingLoading(true)

    try {
      const response = await missingService.findMatches(person.id)
      const returnedMatches = Array.isArray(response.data)
        ? response.data
        : []

      setMatches(returnedMatches)

      setSuccess(
        `${returnedMatches.length} ${tr('matchesReturned')}`
      )

      await loadData()
    } catch (err) {
      setError(getError(err))
      setMatches([])
    } finally {
      setMatchingLoading(false)
    }
  }

  async function updateMatch(matchId, status) {
    setError('')
    setSuccess('')
    setReviewingMatch(matchId)

    try {
      await missingService.updateMatchStatus(matchId, {
        match_status: status,
        notes: reviewNotes.trim() || null,
      })

      setSuccess(
        status === 'confirmed'
          ? tr('confirmedMessage')
          : tr('rejectedMessage')
      )

      setReviewNotes('')

      if (selectedPerson) {
        const response = await missingService.getMatches(selectedPerson.id)
        setMatches(Array.isArray(response.data) ? response.data : [])
      }

      await loadData()
    } catch (err) {
      setError(getError(err))
    } finally {
      setReviewingMatch(null)
    }
  }

  const tabs = [
    { id: 'missing', label: tr('tabsMissing'), icon: UserSearch },
    { id: 'survivors', label: tr('survivors'), icon: HeartHandshake },
    { id: 'matches', label: tr('possibleMatches'), icon: ScanSearch },
  ]

  return (
    <div className="space-y-6 pb-8">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
              <Users size={22} />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              {tr('title')}
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {tr('description')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            {tr('refresh')}
          </button>

          <button
            onClick={() => openRegistration('missing')}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            {tr('registerMissing')}
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title={tr('totalMissing')}
          value={stats.totalMissing}
          subtitle={tr('registeredRecords')}
          icon={Users}
          color="blue"
        />

        <StatCard
          title={tr('currentlyMissing')}
          value={stats.currentlyMissing}
          subtitle={tr('awaitingIdentification')}
          icon={UserSearch}
          color="red"
        />

        <StatCard
          title={tr('found')}
          value={stats.found}
          subtitle={tr('markedFound')}
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          title={tr('survivors')}
          value={stats.survivors}
          subtitle={tr('survivorRecords')}
          icon={HeartHandshake}
          color="purple"
        />

        <StatCard
          title={tr('reunited')}
          value={stats.reunited}
          subtitle={tr('reunitedRecords')}
          icon={ShieldCheck}
          color="orange"
        />
      </div>

      {/* REGISTRATION FORM */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {formType === 'missing'
                  ? tr('registerMissing')
                  : tr('registerSurvivor')}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {tr('formDescription')}
              </p>
            </div>

            <button
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex gap-2 border-b border-slate-100 px-5 py-3">
            <button
              onClick={() => setFormType('missing')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                formType === 'missing'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tr('missingPerson')}
            </button>

            <button
              onClick={() => setFormType('survivor')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                formType === 'survivor'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tr('survivor')}
            </button>
          </div>

          {formType === 'missing' ? (
            <form onSubmit={handleMissingSubmit} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  label={tr('fullName')}
                  name="full_name"
                  value={missingForm.full_name}
                  onChange={updateMissingField}
                  required
                  placeholder={tr('enterFullName')}
                />

                <Field
                  label={tr('age')}
                  name="age"
                  type="number"
                  value={missingForm.age}
                  onChange={updateMissingField}
                  placeholder={tr('enterAge')}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {tr('gender')}
                  </label>

                  <select
                    name="gender"
                    value={missingForm.gender}
                    onChange={updateMissingField}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">{tr('selectGender')}</option>
                    <option value="Male">{tr('male')}</option>
                    <option value="Female">{tr('female')}</option>
                    <option value="Other">{tr('other')}</option>
                    <option value="Unknown">{tr('unknown')}</option>
                  </select>
                </div>

                <Field
                  label={tr('lastSeenLocation')}
                  name="last_seen_location"
                  value={missingForm.last_seen_location}
                  onChange={updateMissingField}
                  required
                  placeholder={tr('enterLastSeen')}
                />

                <Field
                  label={tr('lastSeenDate')}
                  name="last_seen_at"
                  type="datetime-local"
                  value={missingForm.last_seen_at}
                  onChange={updateMissingField}
                />

                <Field
                  label={tr('contactPerson')}
                  name="contact_person"
                  value={missingForm.contact_person}
                  onChange={updateMissingField}
                  placeholder={tr('familyContact')}
                />

                <Field
                  label={tr('contactPhone')}
                  name="contact_phone"
                  type="tel"
                  value={missingForm.contact_phone}
                  onChange={updateMissingField}
                  placeholder={tr('contactNumber')}
                />

                <Field
                  label={tr('latitude')}
                  name="latitude"
                  type="number"
                  value={missingForm.latitude}
                  onChange={updateMissingField}
                  placeholder={tr('optionalLatitude')}
                />

                <Field
                  label={tr('longitude')}
                  name="longitude"
                  type="number"
                  value={missingForm.longitude}
                  onChange={updateMissingField}
                  placeholder={tr('optionalLongitude')}
                />
              </div>

              <TextAreaField
                label={tr('physicalDescription')}
                name="physical_description"
                value={missingForm.physical_description}
                onChange={updateMissingField}
                placeholder={tr('describeAppearance')}
              />

              <TextAreaField
                label={tr('identifyingMarks')}
                name="identifying_marks"
                value={missingForm.identifying_marks}
                onChange={updateMissingField}
                placeholder={tr('marksPlaceholder')}
              />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  {tr('cancel')}
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? tr('registering') : tr('registerPerson')}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSurvivorSubmit} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  label={tr('fullName')}
                  name="full_name"
                  value={survivorForm.full_name}
                  onChange={updateSurvivorField}
                  required
                  placeholder={tr('enterFullName')}
                />

                <Field
                  label={tr('estimatedAge')}
                  name="estimated_age"
                  type="number"
                  value={survivorForm.estimated_age}
                  onChange={updateSurvivorField}
                  placeholder={tr('enterAge')}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {tr('gender')}
                  </label>

                  <select
                    name="gender"
                    value={survivorForm.gender}
                    onChange={updateSurvivorField}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">{tr('selectGender')}</option>
                    <option value="Male">{tr('male')}</option>
                    <option value="Female">{tr('female')}</option>
                    <option value="Other">{tr('other')}</option>
                    <option value="Unknown">{tr('unknown')}</option>
                  </select>
                </div>

                <Field
                  label={tr('foundLocation')}
                  name="found_location"
                  value={survivorForm.found_location}
                  onChange={updateSurvivorField}
                  required
                  placeholder={tr('foundPlaceholder')}
                />

                <Field
                  label={tr('hospitalName')}
                  name="hospital_name"
                  value={survivorForm.hospital_name}
                  onChange={updateSurvivorField}
                  placeholder={tr('hospitalPlaceholder')}
                />

                <Field
                  label={tr('latitude')}
                  name="latitude"
                  type="number"
                  value={survivorForm.latitude}
                  onChange={updateSurvivorField}
                  placeholder={tr('optionalLatitude')}
                />

                <Field
                  label={tr('longitude')}
                  name="longitude"
                  type="number"
                  value={survivorForm.longitude}
                  onChange={updateSurvivorField}
                  placeholder={tr('optionalLongitude')}
                />
              </div>

              <TextAreaField
                label={tr('physicalDescription')}
                name="physical_description"
                value={survivorForm.physical_description}
                onChange={updateSurvivorField}
                placeholder={tr('describePhysical')}
              />

              <TextAreaField
                label={tr('identifyingMarks')}
                name="identifying_marks"
                value={survivorForm.identifying_marks}
                onChange={updateSurvivorField}
                placeholder={tr('marksPlaceholder')}
              />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  {tr('cancel')}
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? tr('registering') : tr('registerSurvivor')}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setSearch('')
                setStatusFilter('all')
              }}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* SEARCH AND FILTERS */}
      {activeTab !== 'matches' && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={tr('searchPlaceholder')}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="all">{tr('allStatuses')}</option>

            {activeTab === 'missing' ? (
              <>
                <option value="missing">{tr('missing')}</option>
                <option value="found">{tr('found')}</option>
                <option value="reunited">{tr('reunited')}</option>
                <option value="closed">{tr('closed')}</option>
              </>
            ) : (
              <>
                <option value="identified">{tr('identified')}</option>
                <option value="verified">{tr('verified')}</option>
                <option value="reunited">{tr('reunited')}</option>
              </>
            )}
          </select>
        </div>
      )}

      {/* MAIN RECORDS */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={28} className="animate-spin text-blue-600" />
            <p className="mt-3 text-sm text-slate-500">
              {tr('loadingRecords')}
            </p>
          </div>
        ) : activeTab === 'missing' ? (
          <>
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-slate-900">
                {tr('missingRecords')}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {tr('missingRecordsDescription')}
              </p>
            </div>

            {filteredMissing.length === 0 ? (
              <div className="py-16 text-center">
                <UserSearch size={34} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  {tr('noMissing')}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {tr('changeFilters')}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredMissing.map((person) => (
                  <div
                    key={person.id}
                    className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <UserRound size={23} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {person.full_name}
                          </h3>
                          <StatusBadge status={person.status} tr={tr} />
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {person.age != null
                            ? `${tr('age')} ${person.age}`
                            : tr('ageUnknown')}
                          {person.gender ? ` • ${person.gender}` : ''}
                        </p>

                        <p className="mt-2 flex items-center gap-1 text-sm text-slate-600">
                          <MapPin size={15} className="shrink-0 text-slate-400" />
                          {person.last_seen_location}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {tr('lastSeen')} {formatDate(person.last_seen_at, locale)}
                        </p>

                        {person.contact_phone && (
                          <p className="mt-1 text-xs text-slate-500">
                            {tr('contact')} {person.contact_phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => loadMatches(person)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        {tr('viewMatches')}
                      </button>

                      <button
                        onClick={() => generateMatches(person)}
                        disabled={
                          matchingLoading || person.status !== 'missing'
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <ScanSearch size={14} />
                        {tr('findMatches')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : activeTab === 'survivors' ? (
          <>
            <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  {tr('survivorRecords')}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {tr('survivorsDescription')}
                </p>
              </div>

              <button
                onClick={() => openRegistration('survivor')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                {tr('registerSurvivor')}
              </button>
            </div>

            {filteredSurvivors.length === 0 ? (
              <div className="py-16 text-center">
                <HeartHandshake size={34} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  {tr('noSurvivors')}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {tr('registerSurvivorHelp')}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredSurvivors.map((person) => (
                  <div
                    key={person.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <HeartHandshake size={23} />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {person.full_name}
                          </h3>
                          <StatusBadge status={person.status} tr={tr} />
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {person.estimated_age != null
                            ? `${tr('estimatedAge')} ${person.estimated_age}`
                            : tr('ageUnknown')}
                          {person.gender ? ` • ${person.gender}` : ''}
                        </p>

                        <p className="mt-2 flex items-center gap-1 text-sm text-slate-600">
                          <MapPin size={15} />
                          {person.found_location}
                        </p>

                        {person.hospital_name && (
                          <p className="mt-1 text-xs text-slate-500">
                            {tr('hospitalName')}: {person.hospital_name}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">
                      {tr('registered')} {formatDate(person.created_at, locale)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-slate-900">
                {tr('matchesTitle')}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {tr('matchesDescription')}
              </p>
            </div>

            <div className="space-y-4 p-5">
              {!selectedPerson ? (
                <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                  <ScanSearch size={34} className="mx-auto text-slate-300" />
                  <p className="mt-3 font-semibold text-slate-700">
                    {tr('selectPerson')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {tr('selectPersonHelp')}
                  </p>
                  <button
                    onClick={() => setActiveTab('missing')}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    {tr('viewMissing')}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase text-blue-600">
                        {tr('matchingFor')}
                      </p>
                      <h3 className="mt-1 font-bold text-blue-950">
                        {selectedPerson.full_name}
                      </h3>
                      <p className="mt-1 text-xs text-blue-700">
                        {selectedPerson.last_seen_location}
                      </p>
                    </div>

                    <button
                      onClick={() => generateMatches(selectedPerson)}
                      disabled={
                        matchingLoading ||
                        selectedPerson.status !== 'missing'
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      <RefreshCw
                        size={15}
                        className={matchingLoading ? 'animate-spin' : ''}
                      />
                      {tr('generateMatches')}
                    </button>
                  </div>

                  {matchingLoading ? (
                    <div className="py-12 text-center">
                      <RefreshCw
                        size={28}
                        className="mx-auto animate-spin text-blue-600"
                      />
                      <p className="mt-3 text-sm text-slate-500">
                        {tr('comparing')}
                      </p>
                    </div>
                  ) : matches.length === 0 ? (
                    <div className="py-12 text-center">
                      <ScanSearch size={34} className="mx-auto text-slate-300" />
                      <p className="mt-3 font-semibold text-slate-700">
                        {tr('noMatches')}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {tr('generateOrRegister')}
                      </p>
                    </div>
                  ) : (
                    matches.map((match) => {
                      const survivor = survivorMap[match.survivor_id]
                      const score = Number(match.confidence_score || 0)

                      return (
                        <div
                          key={match.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <UserRound size={21} />
                              </div>

                              <div>
                                <h3 className="font-bold text-slate-900">
                                  {survivor?.full_name || tr('survivorRecord')}
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                  {survivor
                                    ? `${survivor.estimated_age ?? tr('ageUnknown')} ${tr('years')} • ${survivor.gender || tr('genderUnknown')}`
                                    : `${tr('survivorId')} ${match.survivor_id}`}
                                </p>

                                {survivor && (
                                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin size={14} />
                                    {survivor.found_location}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="sm:text-right">
                              <p className="text-2xl font-bold text-blue-700">
                                {score.toFixed(2)}%
                              </p>
                              <p className="text-xs text-slate-400">
                                {tr('matchConfidence')}
                              </p>
                              <div className="mt-2">
                                <StatusBadge
                                  status={match.match_status}
                                  tr={tr}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{
                                width: `${Math.min(100, Math.max(0, score))}%`,
                              }}
                            />
                          </div>

                          {match.notes && (
                            <p className="mt-3 text-xs text-slate-500">
                              {match.notes}
                            </p>
                          )}

                          {match.match_status === 'pending' && (
                            <div className="mt-4 border-t border-slate-100 pt-4">
                              <label className="mb-2 block text-xs font-semibold text-slate-600">
                                {tr('reviewNotes')}
                              </label>

                              <textarea
                                value={
                                  reviewingMatch === match.id
                                    ? reviewNotes
                                    : ''
                                }
                                onChange={(event) =>
                                  setReviewNotes(event.target.value)
                                }
                                rows={2}
                                placeholder={tr('notesPlaceholder')}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                              />

                              <div className="mt-3 flex flex-wrap justify-end gap-2">
                                <button
                                  onClick={() =>
                                    updateMatch(match.id, 'rejected')
                                  }
                                  disabled={reviewingMatch === match.id}
                                  className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                >
                                  {tr('rejectMatch')}
                                </button>

                                <button
                                  onClick={() =>
                                    updateMatch(match.id, 'confirmed')
                                  }
                                  disabled={reviewingMatch === match.id}
                                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  {reviewingMatch === match.id ? (
                                    <RefreshCw
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <CheckCircle2 size={14} />
                                  )}
                                  {tr('confirmMatch')}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* MATCHING ALGORITHM INFORMATION */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-blue-600">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-blue-900">
              {tr('algorithmTitle')}
            </h3>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              {tr('algorithmDescription')}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-blue-800">
              <span className="rounded-lg bg-white px-3 py-2">
                {tr('nameWeight')}
              </span>
              <span className="rounded-lg bg-white px-3 py-2">
                {tr('ageWeight')}
              </span>
              <span className="rounded-lg bg-white px-3 py-2">
                {tr('genderWeight')}
              </span>
              <span className="rounded-lg bg-white px-3 py-2">
                {tr('marksWeight')}
              </span>
              <span className="rounded-lg bg-white px-3 py-2">
                {tr('descriptionWeight')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}