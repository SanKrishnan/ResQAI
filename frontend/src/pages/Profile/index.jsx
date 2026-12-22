import { useEffect, useState, useCallback } from 'react'
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Clock,
  Save,
  RefreshCw,
  Edit3,
  CheckCircle2,
  AlertCircle,
  X,
  UserRound,
} from 'lucide-react'

import * as userService from '../../services/userService'
import { useLanguage } from '../../context/LanguageContext'

// --------------------------------------------------
// LANGUAGE CONFIGURATION
// English, Tamil, Telugu, Kannada, Malayalam, Hindi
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
  'Account Management': [
    'Account Management',
    'கணக்கு மேலாண்மை',
    'ఖాతా నిర్వహణ',
    'ಖಾತೆ ನಿರ್ವಹಣೆ',
    'അക്കൗണ്ട് മാനേജ്മെന്റ്',
    'खाता प्रबंधन',
  ],
  'My Profile': [
    'My Profile',
    'எனது சுயவிவரம்',
    'నా ప్రొఫైల్',
    'ನನ್ನ ಪ್ರೊಫೈಲ್',
    'എന്റെ പ്രൊഫൈൽ',
    'मेरी प्रोफ़ाइल',
  ],
  'View and manage your account information.': [
    'View and manage your account information.',
    'உங்கள் கணக்குத் தகவல்களைப் பார்த்து நிர்வகிக்கவும்.',
    'మీ ఖాతా సమాచారాన్ని వీక్షించండి మరియు నిర్వహించండి.',
    'ನಿಮ್ಮ ಖಾತೆ ಮಾಹಿತಿಯನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ.',
    'നിങ്ങളുടെ അക്കൗണ്ട് വിവരങ്ങൾ കാണുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക.',
    'अपने खाते की जानकारी देखें और प्रबंधित करें।',
  ],
  'Edit Profile': [
    'Edit Profile',
    'சுயவிவரத்தைத் திருத்து',
    'ప్రొఫైల్‌ను సవరించండి',
    'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ',
    'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക',
    'प्रोफ़ाइल संपादित करें',
  ],
  'Loading your profile...': [
    'Loading your profile...',
    'உங்கள் சுயவிவரம் ஏற்றப்படுகிறது...',
    'మీ ప్రొఫైల్ లోడ్ అవుతోంది...',
    'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    'നിങ്ങളുടെ പ്രൊഫൈൽ ലോഡ് ചെയ്യുന്നു...',
    'आपकी प्रोफ़ाइल लोड हो रही है...',
  ],
  'Profile unavailable': [
    'Profile unavailable',
    'சுயவிவரம் கிடைக்கவில்லை',
    'ప్రొఫైల్ అందుబాటులో లేదు',
    'ಪ್ರೊಫೈಲ್ ಲಭ್ಯವಿಲ್ಲ',
    'പ്രൊഫൈൽ ലഭ്യമല്ല',
    'प्रोफ़ाइल उपलब्ध नहीं है',
  ],
  'We could not retrieve your account information.': [
    'We could not retrieve your account information.',
    'உங்கள் கணக்குத் தகவலைப் பெற முடியவில்லை.',
    'మీ ఖాతా సమాచారాన్ని పొందలేకపోయాము.',
    'ನಿಮ್ಮ ಖಾತೆ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'നിങ്ങളുടെ അക്കൗണ്ട് വിവരങ്ങൾ ലഭ്യമാക്കാനായില്ല.',
    'हम आपके खाते की जानकारी प्राप्त नहीं कर सके।',
  ],
  'Try Again': [
    'Try Again',
    'மீண்டும் முயற்சிக்கவும்',
    'మళ్లీ ప్రయత్నించండి',
    'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    'വീണ്ടും ശ്രമിക്കുക',
    'पुनः प्रयास करें',
  ],
  'Unable to load your profile. Please try again.': [
    'Unable to load your profile. Please try again.',
    'உங்கள் சுயவிவரத்தை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    'మీ ప్రొఫైల్‌ను లోడ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
    'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'നിങ്ങളുടെ പ്രൊഫൈൽ ലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    'आपकी प्रोफ़ाइल लोड नहीं हो सकी। कृपया पुनः प्रयास करें।',
  ],
  'Full name must contain at least 2 characters.': [
    'Full name must contain at least 2 characters.',
    'முழுப் பெயரில் குறைந்தது 2 எழுத்துகள் இருக்க வேண்டும்.',
    'పూర్తి పేరులో కనీసం 2 అక్షరాలు ఉండాలి.',
    'ಪೂರ್ಣ ಹೆಸರಿನಲ್ಲಿ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳಿರಬೇಕು.',
    'പൂർണ്ണമായ പേരിൽ കുറഞ്ഞത് 2 അക്ഷരങ്ങളെങ്കിലും ഉണ്ടായിരിക്കണം.',
    'पूरा नाम कम से कम 2 अक्षरों का होना चाहिए।',
  ],
  'Full name cannot exceed 150 characters.': [
    'Full name cannot exceed 150 characters.',
    'முழுப் பெயர் 150 எழுத்துகளுக்கு மேல் இருக்கக்கூடாது.',
    'పూర్తి పేరు 150 అక్షరాలకు మించకూడదు.',
    'ಪೂರ್ಣ ಹೆಸರು 150 ಅಕ್ಷರಗಳನ್ನು ಮೀರಬಾರದು.',
    'പൂർണ്ണമായ പേര് 150 അക്ഷരങ്ങളിൽ കൂടരുത്.',
    'पूरा नाम 150 अक्षरों से अधिक नहीं होना चाहिए।',
  ],
  'Phone number cannot exceed 30 characters.': [
    'Phone number cannot exceed 30 characters.',
    'தொலைபேசி எண் 30 எழுத்துகளுக்கு மேல் இருக்கக்கூடாது.',
    'ఫోన్ నంబర్ 30 అక్షరాలకు మించకూడదు.',
    'ಫೋನ್ ಸಂಖ್ಯೆ 30 ಅಕ್ಷರಗಳನ್ನು ಮೀರಬಾರದು.',
    'ഫോൺ നമ്പർ 30 അക്ഷരങ്ങളിൽ കൂടരുത്.',
    'फ़ोन नंबर 30 अक्षरों से अधिक नहीं होना चाहिए।',
  ],
  'Your profile has been updated successfully.': [
    'Your profile has been updated successfully.',
    'உங்கள் சுயவிவரம் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது.',
    'మీ ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది.',
    'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
    'നിങ്ങളുടെ പ്രൊഫൈൽ വിജയകരമായി അപ്ഡേറ്റ് ചെയ്തു.',
    'आपकी प्रोफ़ाइल सफलतापूर्वक अपडेट की गई।',
  ],
  'Unable to update your profile. Please try again.': [
    'Unable to update your profile. Please try again.',
    'உங்கள் சுயவிவரத்தைப் புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    'మీ ప్రొఫైల్‌ను నవీకరించలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
    'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'നിങ്ങളുടെ പ്രൊഫൈൽ അപ്ഡേറ്റ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    'आपकी प्रोफ़ाइल अपडेट नहीं हो सकी। कृपया पुनः प्रयास करें।',
  ],
  'Personal Information': [
    'Personal Information',
    'தனிப்பட்ட தகவல்கள்',
    'వ్యక్తిగత సమాచారం',
    'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ',
    'വ്യക്തിഗത വിവരങ്ങൾ',
    'व्यक्तिगत जानकारी',
  ],
  'Your registered account details': [
    'Your registered account details',
    'உங்கள் பதிவு செய்யப்பட்ட கணக்கு விவரங்கள்',
    'మీ నమోదిత ఖాతా వివరాలు',
    'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಖಾತೆಯ ವಿವರಗಳು',
    'നിങ്ങളുടെ രജിസ്റ്റർ ചെയ്ത അക്കൗണ്ട് വിവരങ്ങൾ',
    'आपके पंजीकृत खाते का विवरण',
  ],
  'Full Name': [
    'Full Name',
    'முழுப் பெயர்',
    'పూర్తి పేరు',
    'ಪೂರ್ಣ ಹೆಸರು',
    'പൂർണ്ണമായ പേര്',
    'पूरा नाम',
  ],
  'Enter your full name': [
    'Enter your full name',
    'உங்கள் முழுப் பெயரை உள்ளிடவும்',
    'మీ పూర్తి పేరును నమోదు చేయండి',
    'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
    'നിങ്ങളുടെ പൂർണ്ണമായ പേര് നൽകുക',
    'अपना पूरा नाम दर्ज करें',
  ],
  'characters': [
    'characters',
    'எழுத்துகள்',
    'అక్షరాలు',
    'ಅಕ್ಷರಗಳು',
    'അക്ഷരങ്ങൾ',
    'अक्षर',
  ],
  'Email Address': [
    'Email Address',
    'மின்னஞ்சல் முகவரி',
    'ఇమెయిల్ చిరునామా',
    'ಇಮೇಲ್ ವಿಳಾಸ',
    'ഇമെയിൽ വിലാസം',
    'ईमेल पता',
  ],
  'Email address cannot be changed here.': [
    'Email address cannot be changed here.',
    'மின்னஞ்சல் முகவரியை இங்கே மாற்ற முடியாது.',
    'ఇమెయిల్ చిరునామాను ఇక్కడ మార్చలేరు.',
    'ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಇಲ್ಲಿ ಬದಲಾಯಿಸಲಾಗುವುದಿಲ್ಲ.',
    'ഇമെയിൽ വിലാസം ഇവിടെ മാറ്റാൻ കഴിയില്ല.',
    'ईमेल पता यहाँ बदला नहीं जा सकता।',
  ],
  'Phone Number': [
    'Phone Number',
    'தொலைபேசி எண்',
    'ఫోన్ నంబర్',
    'ಫೋನ್ ಸಂಖ್ಯೆ',
    'ഫോൺ നമ്പർ',
    'फ़ोन नंबर',
  ],
  'Enter your phone number': [
    'Enter your phone number',
    'உங்கள் தொலைபேசி எண்ணை உள்ளிடவும்',
    'మీ ఫోన్ నంబర్ నమోదు చేయండి',
    'ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ',
    'നിങ്ങളുടെ ഫോൺ നമ്പർ നൽകുക',
    'अपना फ़ोन नंबर दर्ज करें',
  ],
  'Optional · Maximum 30 characters': [
    'Optional · Maximum 30 characters',
    'விருப்பமானது · அதிகபட்சம் 30 எழுத்துகள்',
    'ఐచ్ఛికం · గరిష్టంగా 30 అక్షరాలు',
    'ಐಚ್ಛಿಕ · ಗರಿಷ್ಠ 30 ಅಕ್ಷರಗಳು',
    'ഓപ്ഷണൽ · പരമാവധി 30 അക്ഷരങ്ങൾ',
    'वैकल्पिक · अधिकतम 30 अक्षर',
  ],
  Cancel: ['Cancel', 'ரத்து செய்', 'రద్దు చేయండి', 'ರದ್ದುಮಾಡಿ', 'റദ്ദാക്കുക', 'रद्द करें'],
  'Saving...': ['Saving...', 'சேமிக்கப்படுகிறது...', 'సేవ్ అవుతోంది...', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...', 'സേവ് ചെയ്യുന്നു...', 'सहेजा जा रहा है...'],
  'Save Changes': [
    'Save Changes',
    'மாற்றங்களைச் சேமி',
    'మార్పులను సేవ్ చేయండి',
    'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    'മാറ്റങ്ങൾ സേവ് ചെയ്യുക',
    'परिवर्तन सहेजें',
  ],
  'Account Status': [
    'Account Status',
    'கணக்கு நிலை',
    'ఖాతా స్థితి',
    'ಖಾತೆಯ ಸ್ಥಿತಿ',
    'അക്കൗണ്ട് നില',
    'खाता स्थिति',
  ],
  'Account verification state': [
    'Account verification state',
    'கணக்கு சரிபார்ப்பு நிலை',
    'ఖాతా ధృవీకరణ స్థితి',
    'ಖಾತೆ ಪರಿಶೀಲನೆ ಸ್ಥಿತಿ',
    'അക്കൗണ്ട് സ്ഥിരീകരണ നില',
    'खाता सत्यापन स्थिति',
  ],
  Status: ['Status', 'நிலை', 'స్థితి', 'ಸ್ಥಿತಿ', 'നില', 'स्थिति'],
  Active: ['Active', 'செயலில் உள்ளது', 'క్రియాశీలం', 'ಸಕ್ರಿಯ', 'സജീവം', 'सक्रिय'],
  Inactive: ['Inactive', 'செயலற்றது', 'నిష్క్రియం', 'ನಿಷ್ಕ್ರಿಯ', 'നിഷ്ക്രിയം', 'निष्क्रिय'],
  'Active Account': [
    'Active Account',
    'செயலில் உள்ள கணக்கு',
    'క్రియాశీల ఖాతా',
    'ಸಕ್ರಿಯ ಖಾತೆ',
    'സജീവ അക്കൗണ്ട്',
    'सक्रिय खाता',
  ],
  'Inactive Account': [
    'Inactive Account',
    'செயலற்ற கணக்கு',
    'నిష్క్రియ ఖాతా',
    'ನಿಷ್ಕ್ರಿಯ ಖಾತೆ',
    'നിഷ്ക്രിയ അക്കൗണ്ട്',
    'निष्क्रिय खाता',
  ],
  Authentication: [
    'Authentication',
    'அங்கீகாரம்',
    'ధృవీకరణ',
    'ದೃಢೀಕರಣ',
    'പ്രാമാണീകരണം',
    'प्रमाणीकरण',
  ],
  Protected: [
    'Protected',
    'பாதுகாக்கப்பட்டது',
    'రక్షించబడింది',
    'ರಕ್ಷಿಸಲಾಗಿದೆ',
    'സംരക്ഷിതം',
    'सुरक्षित',
  ],
  'Account Timeline': [
    'Account Timeline',
    'கணக்கு காலவரிசை',
    'ఖాతా కాలక్రమం',
    'ಖಾತೆ ಕಾಲರೇಖೆ',
    'അക്കൗണ്ട് സമയരേഖ',
    'खाता समयरेखा',
  ],
  'Account Created': [
    'Account Created',
    'கணக்கு உருவாக்கப்பட்டது',
    'ఖాతా సృష్టించబడింది',
    'ಖಾತೆ ರಚಿಸಲಾಗಿದೆ',
    'അക്കൗണ്ട് സൃഷ്ടിച്ചു',
    'खाता बनाया गया',
  ],
  'Last Updated': [
    'Last Updated',
    'கடைசியாகப் புதுப்பிக்கப்பட்டது',
    'చివరిగా నవీకరించబడింది',
    'ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ',
    'അവസാനം അപ്ഡേറ്റ് ചെയ്തത്',
    'अंतिम अपडेट',
  ],
  'Account ID': [
    'Account ID',
    'கணக்கு ID',
    'ఖాతా ID',
    'ಖಾತೆ ID',
    'അക്കൗണ്ട് ID',
    'खाता ID',
  ],
  'Your unique account identifier.': [
    'Your unique account identifier.',
    'உங்கள் தனித்துவமான கணக்கு அடையாள எண்.',
    'మీ ప్రత్యేక ఖాతా గుర్తింపు సంఖ్య.',
    'ನಿಮ್ಮ ವಿಶಿಷ್ಟ ಖಾತೆ ಗುರುತಿಸುವಿಕೆ.',
    'നിങ്ങളുടെ തനതായ അക്കൗണ്ട് തിരിച്ചറിയൽ നമ്പർ.',
    'आपकी विशिष्ट खाता पहचान संख्या।',
  ],
  'Account Security': [
    'Account Security',
    'கணக்கு பாதுகாப்பு',
    'ఖాతా భద్రత',
    'ಖಾತೆ ಭದ್ರತೆ',
    'അക്കൗണ്ട് സുരക്ഷ',
    'खाता सुरक्षा',
  ],
  'Your profile is accessible only through authenticated requests. Your password is never displayed or returned by the profile API. Email and account status are read-only on this page.': [
    'Your profile is accessible only through authenticated requests. Your password is never displayed or returned by the profile API. Email and account status are read-only on this page.',
    'அங்கீகரிக்கப்பட்ட கோரிக்கைகள் மூலம் மட்டுமே உங்கள் சுயவிவரத்தை அணுக முடியும். உங்கள் கடவுச்சொல் ஒருபோதும் காட்டப்படாது. மின்னஞ்சல் மற்றும் கணக்கு நிலையை இந்தப் பக்கத்தில் மாற்ற முடியாது.',
    'ధృవీకరించబడిన అభ్యర్థనల ద్వారా మాత్రమే మీ ప్రొఫైల్‌ను యాక్సెస్ చేయవచ్చు. మీ పాస్‌వర్డ్ ఎప్పుడూ చూపబడదు. ఈ పేజీలో ఇమెయిల్ మరియు ఖాతా స్థితిని మార్చలేరు.',
    'ದೃಢೀಕೃತ ವಿನಂತಿಗಳ ಮೂಲಕ ಮಾತ್ರ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪ್ರವೇಶಿಸಬಹುದು. ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಎಂದಿಗೂ ಪ್ರದರ್ಶಿಸಲಾಗುವುದಿಲ್ಲ. ಈ ಪುಟದಲ್ಲಿ ಇಮೇಲ್ ಮತ್ತು ಖಾತೆಯ ಸ್ಥಿತಿಯನ್ನು ಬದಲಾಯಿಸಲಾಗುವುದಿಲ್ಲ.',
    'അംഗീകൃത അഭ്യർത്ഥനകളിലൂടെ മാത്രമേ നിങ്ങളുടെ പ്രൊഫൈൽ ആക്സസ് ചെയ്യാൻ കഴിയൂ. നിങ്ങളുടെ പാസ്‌വേഡ് ഒരിക്കലും പ്രദർശിപ്പിക്കില്ല. ഈ പേജിൽ ഇമെയിലും അക്കൗണ്ട് നിലയും മാറ്റാൻ കഴിയില്ല.',
    'आपकी प्रोफ़ाइल केवल प्रमाणित अनुरोधों के माध्यम से उपलब्ध है। आपका पासवर्ड कभी प्रदर्शित नहीं किया जाता। इस पृष्ठ पर ईमेल और खाता स्थिति केवल पढ़ने के लिए हैं।',
  ],
}

// --------------------------------------------------
// DATE FORMATTERS
// --------------------------------------------------

const formatDate = (value, locale) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const formatDateTime = (value, locale) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// --------------------------------------------------
// PROFILE COMPONENT
// --------------------------------------------------

export default function Profile() {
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

  const [profile, setProfile] = useState(null)

  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // --------------------------------------------------
  // LOAD PROFILE
  // --------------------------------------------------

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await userService.getProfile()
      const data = response.data

      setProfile(data)
      setFullName(data.full_name || '')
      setPhoneNumber(data.phone_number || '')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        tr('Unable to load your profile. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }, [tr])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  // --------------------------------------------------
  // SAVE PROFILE
  // --------------------------------------------------

  const handleSave = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    const trimmedName = fullName.trim()
    const trimmedPhone = phoneNumber.trim()

    if (trimmedName.length < 2) {
      setError(tr('Full name must contain at least 2 characters.'))
      return
    }

    if (trimmedName.length > 150) {
      setError(tr('Full name cannot exceed 150 characters.'))
      return
    }

    if (trimmedPhone.length > 30) {
      setError(tr('Phone number cannot exceed 30 characters.'))
      return
    }

    setSaving(true)

    try {
      const response = await userService.updateProfile({
        full_name: trimmedName,
        phone_number: trimmedPhone || null,
      })

      const updated = response.data

      setProfile(updated)
      setFullName(updated.full_name || '')
      setPhoneNumber(updated.phone_number || '')

      setEditing(false)
      setSuccess(tr('Your profile has been updated successfully.'))
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        tr('Unable to update your profile. Please try again.')
      )
    } finally {
      setSaving(false)
    }
  }

  // --------------------------------------------------
  // CANCEL EDITING
  // --------------------------------------------------

  const handleCancel = () => {
    setFullName(profile?.full_name || '')
    setPhoneNumber(profile?.phone_number || '')
    setEditing(false)
    setError('')
  }

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50">
        <RefreshCw size={30} className="animate-spin text-blue-600" />

        <p className="mt-4 text-sm font-medium text-slate-600">
          {tr('Loading your profile...')}
        </p>
      </div>
    )
  }

  // --------------------------------------------------
  // PROFILE ERROR STATE
  // --------------------------------------------------

  if (!profile) {
    return (
      <div className="m-4 rounded-2xl border border-red-200 bg-white p-8 text-center sm:m-8">
        <AlertCircle size={32} className="mx-auto text-red-500" />

        <h2 className="mt-3 font-semibold text-slate-900">
          {tr('Profile unavailable')}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error || tr('We could not retrieve your account information.')}
        </p>

        <button
          onClick={loadProfile}
          className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {tr('Try Again')}
        </button>
      </div>
    )
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
            <UserRound size={17} />
            {tr('Account Management')}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {tr('My Profile')}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {tr('View and manage your account information.')}
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setEditing(true)
              setError('')
              setSuccess('')
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Edit3 size={16} />
            {tr('Edit Profile')}
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            onClick={() => setError('')}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />

          <p className="flex-1">{success}</p>

          <button
            onClick={() => setSuccess('')}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Profile Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-32 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 text-3xl font-bold text-blue-700 shadow-sm">
                {(profile.full_name || 'U')
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-slate-900">
                  {profile.full_name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {profile.email}
                </p>
              </div>
            </div>

            <span
              className={`mb-1 inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                profile.is_active
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  profile.is_active ? 'bg-green-500' : 'bg-red-500'
                }`}
              />

              {profile.is_active
                ? tr('Active Account')
                : tr('Inactive Account')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Personal Information */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 className="font-bold text-slate-900">
                {tr('Personal Information')}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {tr('Your registered account details')}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <User size={20} />
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5 p-5 sm:p-6">

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {tr('Full Name')}
              </label>

              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  disabled={!editing || saving}
                  maxLength={150}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-80"
                  placeholder={tr('Enter your full name')}
                />
              </div>

              {editing && (
                <p className="mt-1 text-xs text-slate-400">
                  2–150 {tr('characters')}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {tr('Email Address')}
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={profile.email || ''}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3 pl-10 pr-4 text-sm text-slate-500"
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">
                {tr('Email address cannot be changed here.')}
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {tr('Phone Number')}
              </label>

              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  disabled={!editing || saving}
                  maxLength={30}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-80"
                  placeholder={tr('Enter your phone number')}
                />
              </div>

              {editing && (
                <p className="mt-1 text-xs text-slate-400">
                  {tr('Optional · Maximum 30 characters')}
                </p>
              )}
            </div>

            {/* Buttons */}
            {editing && (
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  {tr('Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      {tr('Saving...')}
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {tr('Save Changes')}
                    </>
                  )}
                </button>
              </div>
            )}

          </form>
        </div>

        {/* Account Information */}
        <div className="space-y-6">

          {/* Account Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  {tr('Account Status')}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {tr('Account verification state')}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">
                  {tr('Status')}
                </span>

                <span
                  className={`text-sm font-semibold ${
                    profile.is_active ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {profile.is_active ? tr('Active') : tr('Inactive')}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">
                  {tr('Authentication')}
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {tr('Protected')}
                </span>
              </div>
            </div>
          </div>

          {/* Account Dates */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              {tr('Account Timeline')}
            </h2>

            <div className="mt-5 space-y-5">

              <div className="flex gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <CalendarDays size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    {tr('Account Created')}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(profile.created_at, locale)}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="rounded-xl bg-purple-50 p-2.5 text-purple-600">
                  <Clock size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    {tr('Last Updated')}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDateTime(profile.updated_at, locale)}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* User ID */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              {tr('Account ID')}
            </p>

            <p className="mt-2 break-all font-mono text-xs text-slate-700">
              {profile.id}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {tr('Your unique account identifier.')}
            </p>
          </div>

        </div>
      </div>

      {/* Security Note */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            {tr('Account Security')}
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            {tr('Your profile is accessible only through authenticated requests. Your password is never displayed or returned by the profile API. Email and account status are read-only on this page.')}
          </p>
        </div>
      </div>

    </div>
  )
}