import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  MapPin,
  Briefcase,
  ClipboardList,
  CheckCircle,
  Clock,
  XCircle,
  Activity,
  Filter,
  Navigation,
  LoaderCircle,
  AlertCircle,
  Calendar,
  ShieldCheck,
  Phone,
  Mail,
} from 'lucide-react'

import * as volunteerService from '../../services/volunteerService'
import { useLanguage } from '../../context/LanguageContext'

// ==================================================
// TRANSLATIONS
// Order: English, Tamil, Telugu, Kannada, Malayalam, Hindi
// ==================================================

const translations = {
  'Volunteer Management': [
    'Volunteer Management',
    'தன்னார்வலர் மேலாண்மை',
    'స్వచ్ఛంద సేవకుల నిర్వహణ',
    'ಸ್ವಯಂಸೇವಕರ ನಿರ್ವಹಣೆ',
    'സന്നദ്ധപ്രവർത്തക മാനേജ്മെന്റ്',
    'स्वयंसेवक प्रबंधन',
  ],
  'Manage volunteers, match skills and coordinate emergency assignments.': [
    'Manage volunteers, match skills and coordinate emergency assignments.',
    'தன்னார்வலர்களை நிர்வகித்து, திறன்களைப் பொருத்தி, அவசரப் பணிகளை ஒருங்கிணைக்கவும்.',
    'స్వచ్ఛంద సేవకులను నిర్వహించి, నైపుణ్యాలను సరిపోల్చి, అత్యవసర పనులను సమన్వయం చేయండి.',
    'ಸ್ವಯಂಸೇವಕರನ್ನು ನಿರ್ವಹಿಸಿ, ಕೌಶಲ್ಯಗಳನ್ನು ಹೊಂದಿಸಿ ಮತ್ತು ತುರ್ತು ಕಾರ್ಯಗಳನ್ನು ಸಮನ್ವಯಗೊಳಿಸಿ.',
    'സന്നദ്ധപ്രവർത്തകരെ നിയന്ത്രിക്കുകയും കഴിവുകൾ പൊരുത്തപ്പെടുത്തുകയും അടിയന്തര ചുമതലകൾ ഏകോപിപ്പിക്കുകയും ചെയ്യുക.',
    'स्वयंसेवकों का प्रबंधन करें, कौशल मिलाएँ और आपातकालीन कार्यों का समन्वय करें।',
  ],
  Refresh: ['Refresh', 'புதுப்பிக்கவும்', 'రిఫ్రెష్ చేయండి', 'ರಿಫ್ರೆಶ್ ಮಾಡಿ', 'പുതുക്കുക', 'रिफ्रेश करें'],
  'Register Volunteer': ['Register Volunteer', 'தன்னார்வலரைப் பதிவு செய்யவும்', 'స్వచ్ఛంద సేవకుడిని నమోదు చేయండి', 'ಸ್ವಯಂಸೇವಕರನ್ನು ನೋಂದಾಯಿಸಿ', 'സന്നദ്ധപ്രവർത്തകനെ രജിസ്റ്റർ ചെയ്യുക', 'स्वयंसेवक पंजीकृत करें'],
  'Something went wrong. Please try again.': [
    'Something went wrong. Please try again.',
    'ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    'ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.',
    'ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'എന്തോ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.',
    'कुछ गलत हुआ। कृपया पुनः प्रयास करें।',
  ],
  'Volunteer registered successfully.': [
    'Volunteer registered successfully.',
    'தன்னார்வலர் வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்.',
    'స్వచ్ఛంద సేవకుడు విజయవంతంగా నమోదు చేయబడ్డారు.',
    'ಸ್ವಯಂಸೇವಕರನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ.',
    'സന്നദ്ധപ്രവർത്തകനെ വിജയകരമായി രജിസ്റ്റർ ചെയ്തു.',
    'स्वयंसेवक सफलतापूर्वक पंजीकृत हुआ।',
  ],
  'Volunteer availability updated.': [
    'Volunteer availability updated.',
    'தன்னார்வலரின் கிடைக்கும் நிலை புதுப்பிக்கப்பட்டது.',
    'స్వచ్ఛంద సేవకుడి లభ్యత నవీకరించబడింది.',
    'ಸ್ವಯಂಸೇವಕರ ಲಭ್ಯತೆಯನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.',
    'സന്നദ്ധപ്രവർത്തകന്റെ ലഭ്യത പുതുക്കി.',
    'स्वयंसेवक की उपलब्धता अपडेट की गई।',
  ],
  'Volunteer assigned successfully.': [
    'Volunteer assigned successfully.',
    'தன்னார்வலர் வெற்றிகரமாக ஒதுக்கப்பட்டார்.',
    'స్వచ్ఛంద సేవకుడు విజయవంతంగా కేటాయించబడ్డారు.',
    'ಸ್ವಯಂಸೇವಕರನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಿಯೋಜಿಸಲಾಗಿದೆ.',
    'സന്നദ്ധപ്രവർത്തകനെ വിജയകരമായി നിയോഗിച്ചു.',
    'स्वयंसेवक सफलतापूर्वक नियुक्त किया गया।',
  ],
  'Assignment status updated.': [
    'Assignment status updated.',
    'பணி நிலை புதுப்பிக்கப்பட்டது.',
    'పని స్థితి నవీకరించబడింది.',
    'ಕಾರ್ಯದ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.',
    'ചുമതലയുടെ നില പുതുക്കി.',
    'कार्य की स्थिति अपडेट की गई।',
  ],
  'Full name must contain at least 3 characters.': [
    'Full name must contain at least 3 characters.',
    'முழுப் பெயரில் குறைந்தது 3 எழுத்துகள் இருக்க வேண்டும்.',
    'పూర్తి పేరులో కనీసం 3 అక్షరాలు ఉండాలి.',
    'ಪೂರ್ಣ ಹೆಸರಿನಲ್ಲಿ ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳಿರಬೇಕು.',
    'പൂർണ്ണമായ പേരിൽ കുറഞ്ഞത് 3 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.',
    'पूरा नाम कम से कम 3 अक्षरों का होना चाहिए।',
  ],
  'Enter a valid 10-digit phone number.': [
    'Enter a valid 10-digit phone number.',
    'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.',
    'చెల్లుబాటు అయ్యే 10 అంకెల ఫోన్ నంబర్ నమోదు చేయండి.',
    'ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    'സാധുവായ 10 അക്ക ഫോൺ നമ്പർ നൽകുക.',
    'मान्य 10 अंकों का फ़ोन नंबर दर्ज करें।',
  ],
  'Enter a valid email address.': [
    'Enter a valid email address.',
    'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    'చెల్లుబాటు అయ్యే ఇమెయిల్ చిరునామాను నమోదు చేయండి.',
    'ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    'സാധുവായ ഇമെയിൽ വിലാസം നൽകുക.',
    'मान्य ईमेल पता दर्ज करें।',
  ],
  'Enter at least one volunteer skill.': [
    'Enter at least one volunteer skill.',
    'குறைந்தது ஒரு தன்னார்வலர் திறனை உள்ளிடவும்.',
    'కనీసం ఒక స్వచ్ఛంద సేవా నైపుణ్యాన్ని నమోదు చేయండి.',
    'ಕನಿಷ್ಠ ಒಂದು ಸ್ವಯಂಸೇವಕ ಕೌಶಲ್ಯವನ್ನು ನಮೂದಿಸಿ.',
    'കുറഞ്ഞത് ഒരു സന്നദ്ധപ്രവർത്തന കഴിവെങ്കിലും നൽകുക.',
    'कम से कम एक स्वयंसेवक कौशल दर्ज करें।',
  ],
  'Experience cannot be negative.': [
    'Experience cannot be negative.',
    'அனுபவம் எதிர்மறையாக இருக்க முடியாது.',
    'అనుభవం ప్రతికూలంగా ఉండకూడదు.',
    'ಅನುಭವವು ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು.',
    'പരിചയം നെഗറ്റീവ് ആയിരിക്കരുത്.',
    'अनुभव नकारात्मक नहीं हो सकता।',
  ],
  'Latitude must be between -90 and 90.': [
    'Latitude must be between -90 and 90.',
    'அட்சரேகை -90 முதல் 90 வரை இருக்க வேண்டும்.',
    'అక్షాంశం -90 మరియు 90 మధ్య ఉండాలి.',
    'ಅಕ್ಷಾಂಶವು -90 ಮತ್ತು 90 ರ ನಡುವೆ ಇರಬೇಕು.',
    'അക്ഷാംശം -90 നും 90 നും ഇടയിലായിരിക്കണം.',
    'अक्षांश -90 और 90 के बीच होना चाहिए।',
  ],
  'Longitude must be between -180 and 180.': [
    'Longitude must be between -180 and 180.',
    'தீர்க்கரேகை -180 முதல் 180 வரை இருக்க வேண்டும்.',
    'రేఖాంశం -180 మరియు 180 మధ్య ఉండాలి.',
    'ರೇಖಾಂಶವು -180 ಮತ್ತು 180 ರ ನಡುವೆ ಇರಬೇಕು.',
    'രേഖാംശം -180 നും 180 നും ഇടയിലായിരിക്കണം.',
    'देशांतर -180 और 180 के बीच होना चाहिए।',
  ],
  'Enter an emergency request ID.': [
    'Enter an emergency request ID.',
    'அவசர கோரிக்கை ID-ஐ உள்ளிடவும்.',
    'అత్యవసర అభ్యర్థన ID నమోదు చేయండి.',
    'ತುರ್ತು ವಿನಂತಿ ID ನಮೂದಿಸಿ.',
    'അടിയന്തര അഭ്യർത്ഥന ID നൽകുക.',
    'आपातकालीन अनुरोध ID दर्ज करें।',
  ],
  'Overview': ['Overview', 'கண்ணோட்டம்', 'అవలోకనం', 'ಅವಲೋಕನ', 'അവലോകനം', 'अवलोकन'],
  Volunteers: ['Volunteers', 'தன்னார்வலர்கள்', 'స్వచ్ఛంద సేవకులు', 'ಸ್ವಯಂಸೇವಕರು', 'സന്നദ്ധപ്രവർത്തകർ', 'स्वयंसेवक'],
  'Skill Matching': ['Skill Matching', 'திறன் பொருத்தம்', 'నైపుణ్య సరిపోలిక', 'ಕೌಶಲ್ಯ ಹೊಂದಾಣಿಕೆ', 'കഴിവ് പൊരുത്തപ്പെടുത്തൽ', 'कौशल मिलान'],
  Assignments: ['Assignments', 'பணிகள்', 'కేటాయింపులు', 'ನಿಯೋಜನೆಗಳು', 'ചുമതലകൾ', 'कार्य'],
  'Total Volunteers': ['Total Volunteers', 'மொத்த தன்னார்வலர்கள்', 'మొత్తం స్వచ్ఛంద సేవకులు', 'ಒಟ್ಟು ಸ್ವಯಂಸೇವಕರು', 'ആകെ സന്നദ്ധപ്രവർത്തകർ', 'कुल स्वयंसेवक'],
  'Registered profiles': ['Registered profiles', 'பதிவு செய்யப்பட்ட சுயவிவரங்கள்', 'నమోదైన ప్రొఫైళ్లు', 'ನೋಂದಾಯಿತ ಪ್ರೊಫೈಲ್‌ಗಳು', 'രജിസ്റ്റർ ചെയ്ത പ്രൊഫൈലുകൾ', 'पंजीकृत प्रोफ़ाइल'],
  Available: ['Available', 'கிடைக்கின்றனர்', 'అందుబాటులో ఉన్నారు', 'ಲಭ್ಯವಿದೆ', 'ലഭ്യമാണ്', 'उपलब्ध'],
  'Ready for deployment': ['Ready for deployment', 'பணியில் ஈடுபடத் தயார்', 'పనికి సిద్ధంగా ఉన్నారు', 'ನಿಯೋಜನೆಗೆ ಸಿದ್ಧ', 'നിയോഗിക്കാൻ തയ്യാറാണ്', 'तैनाती के लिए तैयार'],
  'Currently Busy': ['Currently Busy', 'தற்போது பணியில் உள்ளனர்', 'ప్రస్తుతం పనిలో ఉన్నారు', 'ಪ್ರಸ್ತುತ ಕಾರ್ಯನಿರತರು', 'നിലവിൽ തിരക്കിലാണ്', 'वर्तमान में व्यस्त'],
  'Assigned volunteers': ['Assigned volunteers', 'ஒதுக்கப்பட்ட தன்னார்வலர்கள்', 'కేటాయించిన స్వచ్ఛంద సేవకులు', 'ನಿಯೋಜಿಸಲಾದ ಸ್ವಯಂಸೇವಕರು', 'നിയോഗിച്ച സന്നദ്ധപ്രവർത്തകർ', 'नियुक्त स्वयंसेवक'],
  Unavailable: ['Unavailable', 'கிடைக்கவில்லை', 'అందుబాటులో లేరు', 'ಲಭ್ಯವಿಲ್ಲ', 'ലഭ്യമല്ല', 'अनुपलब्ध'],
  'Not accepting assignments': ['Not accepting assignments', 'பணிகளை ஏற்கவில்லை', 'పనులను స్వీకరించడం లేదు', 'ಕಾರ್ಯಗಳನ್ನು ಸ್ವೀಕರಿಸುತ್ತಿಲ್ಲ', 'ചുമതലകൾ സ്വീകരിക്കുന്നില്ല', 'कार्य स्वीकार नहीं कर रहे'],
  'Total Assignments': ['Total Assignments', 'மொத்த பணிகள்', 'మొత్తం కేటాయింపులు', 'ಒಟ್ಟು ನಿಯೋಜನೆಗಳು', 'ആകെ ചുമതലകൾ', 'कुल कार्य'],
  'Active Assignments': ['Active Assignments', 'செயலில் உள்ள பணிகள்', 'క్రియాశీల కేటాయింపులు', 'ಸಕ್ರಿಯ ನಿಯೋಜನೆಗಳು', 'സജീവ ചുമതലകൾ', 'सक्रिय कार्य'],
  'Completed Assignments': ['Completed Assignments', 'முடிக்கப்பட்ட பணிகள்', 'పూర్తయిన కేటాయింపులు', 'ಪೂರ್ಣಗೊಂಡ ನಿಯೋಜನೆಗಳು', 'പൂർത്തിയായ ചുമതലകൾ', 'पूर्ण किए गए कार्य'],
  'Volunteer Availability': ['Volunteer Availability', 'தன்னார்வலர் கிடைக்கும் நிலை', 'స్వచ్ఛంద సేవకుల లభ్యత', 'ಸ್ವಯಂಸೇವಕರ ಲಭ್ಯತೆ', 'സന്നദ്ധപ്രവർത്തകരുടെ ലഭ്യത', 'स्वयंसेवक उपलब्धता'],
  Busy: ['Busy', 'பணியில் உள்ளனர்', 'పనిలో ఉన్నారు', 'ಕಾರ್ಯನಿರತ', 'തിരക്കിലാണ്', 'व्यस्त'],
  'Recent Assignments': ['Recent Assignments', 'சமீபத்திய பணிகள்', 'ఇటీవలి కేటాయింపులు', 'ಇತ್ತೀಚಿನ ನಿಯೋಜನೆಗಳು', 'സമീപകാല ചുമതലകൾ', 'हाल के कार्य'],
  'No assignments have been created yet.': ['No assignments have been created yet.', 'இதுவரை எந்தப் பணியும் உருவாக்கப்படவில்லை.', 'ఇంకా ఎలాంటి కేటాయింపులు సృష్టించబడలేదు.', 'ಇನ್ನೂ ಯಾವುದೇ ನಿಯೋಜನೆಗಳನ್ನು ರಚಿಸಲಾಗಿಲ್ಲ.', 'ഇതുവരെ ചുമതലകളൊന്നും സൃഷ്ടിച്ചിട്ടില്ല.', 'अभी तक कोई कार्य नहीं बनाया गया है।'],
  Emergency: ['Emergency', 'அவசரம்', 'అత్యవసరం', 'ತುರ್ತು ಪರಿಸ್ಥಿತಿ', 'അടിയന്തരാവസ്ഥ', 'आपातकाल'],
  'Search name, phone, email, skills or volunteer ID...': [
    'Search name, phone, email, skills or volunteer ID...',
    'பெயர், தொலைபேசி, மின்னஞ்சல், திறன்கள் அல்லது தன்னார்வலர் ID மூலம் தேடவும்...',
    'పేరు, ఫోన్, ఇమెయిల్, నైపుణ్యాలు లేదా వాలంటీర్ ID ద్వారా వెతకండి...',
    'ಹೆಸರು, ಫೋನ್, ಇಮೇಲ್, ಕೌಶಲ್ಯಗಳು ಅಥವಾ ಸ್ವಯಂಸೇವಕ ID ಮೂಲಕ ಹುಡುಕಿ...',
    'പേര്, ഫോൺ, ഇമെയിൽ, കഴിവുകൾ അല്ലെങ്കിൽ സന്നദ്ധപ്രവർത്തക ID ഉപയോഗിച്ച് തിരയുക...',
    'नाम, फ़ोन, ईमेल, कौशल या स्वयंसेवक ID खोजें...',
  ],
  'All availability statuses': ['All availability statuses', 'அனைத்து கிடைக்கும் நிலைகளும்', 'అన్ని లభ్యత స్థితులు', 'ಎಲ್ಲಾ ಲಭ್ಯತೆ ಸ್ಥಿತಿಗಳು', 'എല്ലാ ലഭ്യത നിലകളും', 'सभी उपलब्धता स्थितियाँ'],
  'No volunteers found': ['No volunteers found', 'தன்னார்வலர்கள் எவரும் இல்லை', 'స్వచ్ఛంద సేవకులు కనుగొనబడలేదు', 'ಯಾವುದೇ ಸ್ವಯಂಸೇವಕರು ಕಂಡುಬಂದಿಲ್ಲ', 'സന്നദ്ധപ്രവർത്തകരെ കണ്ടെത്തിയില്ല', 'कोई स्वयंसेवक नहीं मिला'],
  'Try changing your search or availability filter.': ['Try changing your search or availability filter.', 'தேடல் அல்லது கிடைக்கும் வடிகட்டியை மாற்றிப் பார்க்கவும்.', 'మీ శోధన లేదా లభ్యత ఫిల్టర్‌ను మార్చి ప్రయత్నించండి.', 'ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಲಭ್ಯತೆ ಫಿಲ್ಟರ್ ಬದಲಾಯಿಸಿ ಪ್ರಯತ್ನಿಸಿ.', 'തിരയൽ അല്ലെങ്കിൽ ലഭ്യത ഫിൽട്ടർ മാറ്റി നോക്കുക.', 'अपनी खोज या उपलब्धता फ़िल्टर बदलकर देखें।'],
  Volunteer: ['Volunteer', 'தன்னார்வலர்', 'స్వచ్ఛంద సేవకుడు', 'ಸ್ವಯಂಸೇವಕ', 'സന്നദ്ധപ്രവർത്തകൻ', 'स्वयंसेवक'],
  'Phone not provided': ['Phone not provided', 'தொலைபேசி எண் வழங்கப்படவில்லை', 'ఫోన్ నంబర్ ఇవ్వలేదు', 'ಫೋನ್ ಸಂಖ್ಯೆ ನೀಡಲಾಗಿಲ್ಲ', 'ഫോൺ നമ്പർ നൽകിയിട്ടില്ല', 'फ़ोन नंबर उपलब्ध नहीं'],
  'Email not provided': ['Email not provided', 'மின்னஞ்சல் வழங்கப்படவில்லை', 'ఇమెయిల్ ఇవ్వలేదు', 'ಇಮೇಲ್ ನೀಡಲಾಗಿಲ್ಲ', 'ഇമെയിൽ നൽകിയിട്ടില്ല', 'ईमेल उपलब्ध नहीं'],
  'years experience': ['years experience', 'ஆண்டுகள் அனுபவம்', 'సంవత్సరాల అనుభవం', 'ವರ್ಷಗಳ ಅನುಭವ', 'വർഷത്തെ പരിചയം', 'वर्ष का अनुभव'],
  'Location not provided': ['Location not provided', 'இடம் வழங்கப்படவில்லை', 'స్థానం ఇవ్వలేదు', 'ಸ್ಥಳ ನೀಡಲಾಗಿಲ್ಲ', 'സ്ഥലം നൽകിയിട്ടില്ല', 'स्थान उपलब्ध नहीं'],
  Skills: ['Skills', 'திறன்கள்', 'నైపుణ్యాలు', 'ಕೌಶಲ್ಯಗಳು', 'കഴിവുകൾ', 'कौशल'],
  'Update availability': ['Update availability', 'கிடைக்கும் நிலையைப் புதுப்பிக்கவும்', 'లభ్యతను నవీకరించండి', 'ಲಭ್ಯತೆಯನ್ನು ನವೀಕರಿಸಿ', 'ലഭ്യത പുതുക്കുക', 'उपलब्धता अपडेट करें'],
  'Geographic & Skill-Based Matching': ['Geographic & Skill-Based Matching', 'இடம் மற்றும் திறன் அடிப்படையிலான பொருத்தம்', 'భౌగోళిక మరియు నైపుణ్య ఆధారిత సరిపోలిక', 'ಭೌಗೋಳಿಕ ಮತ್ತು ಕೌಶಲ್ಯ ಆಧಾರಿತ ಹೊಂದಾಣಿಕೆ', 'ഭൂമിശാസ്ത്രപരവും കഴിവ് അടിസ്ഥാനമാക്കിയുള്ളതുമായ പൊരുത്തപ്പെടുത്തൽ', 'भौगोलिक और कौशल-आधारित मिलान'],
  'Find available volunteers based on required skills and their distance from an emergency location.': [
    'Find available volunteers based on required skills and their distance from an emergency location.',
    'தேவையான திறன்கள் மற்றும் அவசர இடத்திலிருந்து உள்ள தூரத்தின் அடிப்படையில் தன்னார்வலர்களைக் கண்டறியவும்.',
    'అవసరమైన నైపుణ్యాలు మరియు అత్యవసర స్థానం నుండి దూరం ఆధారంగా అందుబాటులో ఉన్న స్వచ్ఛంద సేవకులను కనుగొనండి.',
    'ಅಗತ್ಯ ಕೌಶಲ್ಯಗಳು ಮತ್ತು ತುರ್ತು ಸ್ಥಳದಿಂದ ದೂರದ ಆಧಾರದ ಮೇಲೆ ಲಭ್ಯವಿರುವ ಸ್ವಯಂಸೇವಕರನ್ನು ಹುಡುಕಿ.',
    'ആവശ്യമായ കഴിവുകളും അടിയന്തര സ്ഥലത്തുനിന്നുള്ള ദൂരവും അടിസ്ഥാനമാക്കി സന്നദ്ധപ്രവർത്തകരെ കണ്ടെത്തുക.',
    'आवश्यक कौशल और आपातकालीन स्थान से दूरी के आधार पर उपलब्ध स्वयंसेवकों को खोजें।',
  ],
  'Emergency Request ID': ['Emergency Request ID', 'அவசர கோரிக்கை ID', 'అత్యవసర అభ్యర్థన ID', 'ತುರ್ತು ವಿನಂತಿ ID', 'അടിയന്തര അഭ്യർത്ഥന ID', 'आपातकालीन अनुरोध ID'],
  'Enter actual emergency request ID': ['Enter actual emergency request ID', 'உண்மையான அவசர கோரிக்கை ID-ஐ உள்ளிடவும்', 'అసలైన అత్యవసర అభ్యర్థన ID నమోదు చేయండి', 'ನಿಜವಾದ ತುರ್ತು ವಿನಂತಿ ID ನಮೂದಿಸಿ', 'യഥാർത്ഥ അടിയന്തര അഭ്യർത്ഥന ID നൽകുക', 'वास्तविक आपातकालीन अनुरोध ID दर्ज करें'],
  'Required Skill (optional)': ['Required Skill (optional)', 'தேவையான திறன் (விருப்பத்தேர்வு)', 'అవసరమైన నైపుణ్యం (ఐచ్ఛికం)', 'ಅಗತ್ಯ ಕೌಶಲ್ಯ (ಐಚ್ಛಿಕ)', 'ആവശ്യമായ കഴിവ് (ഓപ്ഷണൽ)', 'आवश्यक कौशल (वैकल्पिक)'],
  'Search Radius (km)': ['Search Radius (km)', 'தேடல் ஆரம் (கி.மீ)', 'శోధన వ్యాసార్థం (కి.మీ)', 'ಹುಡುಕಾಟದ ತ್ರಿಜ್ಯ (ಕಿ.ಮೀ)', 'തിരയൽ പരിധി (കി.മീ)', 'खोज त्रिज्या (किमी)'],
  'Searching...': ['Searching...', 'தேடுகிறது...', 'వెతుకుతోంది...', 'ಹುಡುಕಲಾಗುತ್ತಿದೆ...', 'തിരയുന്നു...', 'खोजा जा रहा है...'],
  'Find Matching Volunteers': ['Find Matching Volunteers', 'பொருத்தமான தன்னார்வலர்களைக் கண்டறியவும்', 'సరిపోలే స్వచ్ఛంద సేవకులను కనుగొనండి', 'ಹೊಂದಾಣಿಕೆಯಾಗುವ ಸ್ವಯಂಸೇವಕರನ್ನು ಹುಡುಕಿ', 'പൊരുത്തപ്പെടുന്ന സന്നദ്ധപ്രവർത്തകരെ കണ്ടെത്തുക', 'मिलते-जुलते स्वयंसेवकों को खोजें'],
  'Matching Results': ['Matching Results', 'பொருத்த முடிவுகள்', 'సరిపోలిక ఫలితాలు', 'ಹೊಂದಾಣಿಕೆ ಫಲಿತಾಂಶಗಳು', 'പൊരുത്ത ഫലങ്ങൾ', 'मिलान परिणाम'],
  'result(s)': ['result(s)', 'முடிவுகள்', 'ఫలితాలు', 'ಫಲಿತಾಂಶಗಳು', 'ഫലങ്ങൾ', 'परिणाम'],
  'No matching volunteers found': ['No matching volunteers found', 'பொருத்தமான தன்னார்வலர்கள் எவரும் இல்லை', 'సరిపోలే స్వచ్ఛంద సేవకులు కనుగొనబడలేదు', 'ಹೊಂದಾಣಿಕೆಯಾಗುವ ಸ್ವಯಂಸೇವಕರು ಕಂಡುಬಂದಿಲ್ಲ', 'പൊരുത്തപ്പെടുന്ന സന്നദ്ധപ്രവർത്തകരെ കണ്ടെത്തിയില്ല', 'कोई मेल खाने वाला स्वयंसेवक नहीं मिला'],
  'Try a larger search radius or a different skill.': ['Try a larger search radius or a different skill.', 'பெரிய தேடல் ஆரம் அல்லது வேறு திறனை முயற்சிக்கவும்.', 'పెద్ద శోధన పరిధి లేదా వేరే నైపుణ్యాన్ని ప్రయత్నించండి.', 'ದೊಡ್ಡ ಹುಡುಕಾಟದ ತ್ರಿಜ್ಯ ಅಥವಾ ಬೇರೆ ಕೌಶಲ್ಯವನ್ನು ಪ್ರಯತ್ನಿಸಿ.', 'കൂടുതൽ തിരയൽ പരിധിയോ മറ്റൊരു കഴിവോ പരീക്ഷിക്കുക.', 'बड़ी खोज त्रिज्या या अलग कौशल आज़माएँ।'],
  'km away': ['km away', 'கி.மீ தொலைவில்', 'కి.మీ దూరంలో', 'ಕಿ.ಮೀ ದೂರದಲ್ಲಿ', 'കി.മീ അകലെ', 'किमी दूर'],
  'Assign Volunteer': ['Assign Volunteer', 'தன்னார்வலரை ஒதுக்கவும்', 'స్వచ్ఛంద సేవకుడిని కేటాయించండి', 'ಸ್ವಯಂಸೇವಕರನ್ನು ನಿಯೋಜಿಸಿ', 'സന്നദ്ധപ്രവർത്തകനെ നിയോഗിക്കുക', 'स्वयंसेवक नियुक्त करें'],
  'Matching results are based on available volunteers, their registered skills and geographical distance. A match does not automatically create an assignment.': [
    'Matching results are based on available volunteers, their registered skills and geographical distance. A match does not automatically create an assignment.',
    'பொருத்த முடிவுகள் கிடைக்கும் தன்னார்வலர்கள், அவர்களின் பதிவு செய்யப்பட்ட திறன்கள் மற்றும் புவியியல் தூரத்தை அடிப்படையாகக் கொண்டவை. பொருத்தம் தானாகவே பணியை உருவாக்காது.',
    'సరిపోలిక ఫలితాలు అందుబాటులో ఉన్న స్వచ్ఛంద సేవకులు, వారి నమోదైన నైపుణ్యాలు మరియు భౌగోళిక దూరంపై ఆధారపడి ఉంటాయి. సరిపోలిక స్వయంచాలకంగా పనిని సృష్టించదు.',
    'ಹೊಂದಾಣಿಕೆ ಫಲಿತಾಂಶಗಳು ಲಭ್ಯವಿರುವ ಸ್ವಯಂಸೇವಕರು, ಅವರ ನೋಂದಾಯಿತ ಕೌಶಲ್ಯಗಳು ಮತ್ತು ಭೌಗೋಳಿಕ ದೂರವನ್ನು ಆಧರಿಸಿವೆ. ಹೊಂದಾಣಿಕೆಯು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿಯೋಜನೆಯನ್ನು ರಚಿಸುವುದಿಲ್ಲ.',
    'പൊരുത്ത ഫലങ്ങൾ ലഭ്യമായ സന്നദ്ധപ്രവർത്തകർ, അവരുടെ രജിസ്റ്റർ ചെയ്ത കഴിവുകൾ, ഭൂമിശാസ്ത്രപരമായ ദൂരം എന്നിവയെ അടിസ്ഥാനമാക്കിയുള്ളതാണ്. പൊരുത്തം സ്വയം ഒരു ചുമതല സൃഷ്ടിക്കില്ല.',
    'मिलान परिणाम उपलब्ध स्वयंसेवकों, उनके पंजीकृत कौशल और भौगोलिक दूरी पर आधारित हैं। मिलान अपने आप कोई कार्य नहीं बनाता।',
  ],
  'Create Volunteer Assignment': ['Create Volunteer Assignment', 'தன்னார்வலர் பணியை உருவாக்கவும்', 'స్వచ్ఛంద సేవకుడి కేటాయింపును సృష్టించండి', 'ಸ್ವಯಂಸೇವಕರ ನಿಯೋಜನೆಯನ್ನು ರಚಿಸಿ', 'സന്നദ്ധപ്രവർത്തകന്റെ ചുമതല സൃഷ്ടിക്കുക', 'स्वयंसेवक कार्य बनाएँ'],
  'Select Volunteer': ['Select Volunteer', 'தன்னார்வலரைத் தேர்ந்தெடுக்கவும்', 'స్వచ్ఛంద సేవకుడిని ఎంచుకోండి', 'ಸ್ವಯಂಸೇವಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'സന്നദ്ധപ്രവർത്തകനെ തിരഞ്ഞെടുക്കുക', 'स्वयंसेवक चुनें'],
  'Choose available volunteer': ['Choose available volunteer', 'கிடைக்கும் தன்னார்வலரைத் தேர்ந்தெடுக்கவும்', 'అందుబాటులో ఉన్న స్వచ్ఛంద సేవకుడిని ఎంచుకోండి', 'ಲಭ್ಯವಿರುವ ಸ್ವಯಂಸೇವಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'ലഭ്യമായ സന്നദ്ധപ്രവർത്തകനെ തിരഞ്ഞെടുക്കുക', 'उपलब्ध स्वयंसेवक चुनें'],
  'e.g. medical assistance': ['e.g. medical assistance', 'எ.கா. மருத்துவ உதவி', 'ఉదా. వైద్య సహాయం', 'ಉದಾ. ವೈದ್ಯಕೀಯ ನೆರವು', 'ഉദാ. മെഡിക്കൽ സഹായം', 'जैसे चिकित्सा सहायता'],
  'Task Description': ['Task Description', 'பணி விவரம்', 'పని వివరణ', 'ಕಾರ್ಯದ ವಿವರಣೆ', 'ചുമതലയുടെ വിവരണം', 'कार्य विवरण'],
  'Describe the emergency response task...': ['Describe the emergency response task...', 'அவசரகாலப் பணியை விவரிக்கவும்...', 'అత్యవసర ప్రతిస్పందన పనిని వివరించండి...', 'ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಕಾರ್ಯವನ್ನು ವಿವರಿಸಿ...', 'അടിയന്തര പ്രതികരണ ചുമതല വിവരിക്കുക...', 'आपातकालीन प्रतिक्रिया कार्य का वर्णन करें...'],
  'Assigning...': ['Assigning...', 'ஒதுக்கப்படுகிறது...', 'కేటాయిస్తోంది...', 'ನಿಯೋಜಿಸಲಾಗುತ್ತಿದೆ...', 'നിയോഗിക്കുന്നു...', 'नियुक्त किया जा रहा है...'],
  'Create Assignment': ['Create Assignment', 'பணியை உருவாக்கவும்', 'కేటాయింపును సృష్టించండి', 'ನಿಯೋಜನೆಯನ್ನು ರಚಿಸಿ', 'ചുമതല സൃഷ്ടിക്കുക', 'कार्य बनाएँ'],
  'Assigning a volunteer automatically changes their availability to Busy.': [
    'Assigning a volunteer automatically changes their availability to Busy.',
    'தன்னார்வலரை ஒதுக்கும்போது அவரின் கிடைக்கும் நிலை தானாகவே பணியில் உள்ளது என மாறும்.',
    'స్వచ్ఛంద సేవకుడిని కేటాయించినప్పుడు వారి లభ్యత స్వయంచాలకంగా బిజీగా మారుతుంది.',
    'ಸ್ವಯಂಸೇವಕರನ್ನು ನಿಯೋಜಿಸಿದಾಗ ಅವರ ಲಭ್ಯತೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಾರ್ಯನಿರತ ಎಂದು ಬದಲಾಗುತ್ತದೆ.',
    'സന്നദ്ധപ്രവർത്തകനെ നിയോഗിക്കുമ്പോൾ ലഭ്യത സ്വയമേവ തിരക്കിലാണ് എന്നായി മാറും.',
    'स्वयंसेवक को नियुक्त करने पर उसकी उपलब्धता अपने आप व्यस्त हो जाती है।',
  ],
  'All Assignments': ['All Assignments', 'அனைத்து பணிகளும்', 'అన్ని కేటాయింపులు', 'ಎಲ್ಲಾ ನಿಯೋಜನೆಗಳು', 'എല്ലാ ചുമതലകളും', 'सभी कार्य'],
  total: ['total', 'மொத்தம்', 'మొత్తం', 'ಒಟ್ಟು', 'ആകെ', 'कुल'],
  'No assignments yet': ['No assignments yet', 'இன்னும் பணிகள் இல்லை', 'ఇంకా కేటాయింపులు లేవు', 'ಇನ್ನೂ ಯಾವುದೇ ನಿಯೋಜನೆಗಳಿಲ್ಲ', 'ഇതുവരെ ചുമതലകളില്ല', 'अभी तक कोई कार्य नहीं है'],
  'Create an assignment using the form above.': ['Create an assignment using the form above.', 'மேலே உள்ள படிவத்தைப் பயன்படுத்தி ஒரு பணியை உருவாக்கவும்.', 'పై ఫారమ్‌ను ఉపయోగించి కేటాయింపును సృష్టించండి.', 'ಮೇಲಿನ ಫಾರ್ಮ್ ಬಳಸಿ ನಿಯೋಜನೆಯನ್ನು ರಚಿಸಿ.', 'മുകളിലെ ഫോം ഉപയോഗിച്ച് ഒരു ചുമതല സൃഷ്ടിക്കുക.', 'ऊपर दिए गए फ़ॉर्म का उपयोग करके कार्य बनाएँ।'],
  'Update status': ['Update status', 'நிலையைப் புதுப்பிக்கவும்', 'స్థితిని నవీకరించండి', 'ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ', 'നില പുതുക്കുക', 'स्थिति अपडेट करें'],
  Assigned: ['Assigned', 'ஒதுக்கப்பட்டது', 'కేటాయించబడింది', 'ನಿಯೋಜಿಸಲಾಗಿದೆ', 'നിയോഗിച്ചു', 'नियुक्त'],
  Accepted: ['Accepted', 'ஏற்கப்பட்டது', 'ఆమోదించబడింది', 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ', 'സ്വീകരിച്ചു', 'स्वीकृत'],
  'In Progress': ['In Progress', 'செயலில் உள்ளது', 'పురోగతిలో ఉంది', 'ಪ್ರಗತಿಯಲ್ಲಿದೆ', 'പുരോഗതിയിലാണ്', 'प्रगति पर'],
  Completed: ['Completed', 'முடிக்கப்பட்டது', 'పూర్తయింది', 'ಪೂರ್ಣಗೊಂಡಿದೆ', 'പൂർത്തിയായി', 'पूर्ण'],
  Cancelled: ['Cancelled', 'ரத்து செய்யப்பட்டது', 'రద్దు చేయబడింది', 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ', 'റദ്ദാക്കി', 'रद्द'],
  unknown: ['Unknown', 'தெரியவில்லை', 'తెలియదు', 'ಅಜ್ಞಾತ', 'അജ്ഞാതം', 'अज्ञात'],
  'Registering...': ['Registering...', 'பதிவு செய்யப்படுகிறது...', 'నమోదు చేస్తోంది...', 'ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...', 'രജിസ്റ്റർ ചെയ്യുന്നു...', 'पंजीकरण हो रहा है...'],
  'Enter personal details, skills, experience and service location.': [
    'Enter personal details, skills, experience and service location.',
    'தனிப்பட்ட விவரங்கள், திறன்கள், அனுபவம் மற்றும் சேவை இடத்தை உள்ளிடவும்.',
    'వ్యక్తిగత వివరాలు, నైపుణ్యాలు, అనుభవం మరియు సేవా స్థానాన్ని నమోదు చేయండి.',
    'ವೈಯಕ್ತಿಕ ವಿವರಗಳು, ಕೌಶಲ್ಯಗಳು, ಅನುಭವ ಮತ್ತು ಸೇವಾ ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ.',
    'വ്യക്തിഗത വിവരങ്ങൾ, കഴിവുകൾ, പരിചയം, സേവന സ്ഥലം എന്നിവ നൽകുക.',
    'व्यक्तिगत विवरण, कौशल, अनुभव और सेवा स्थान दर्ज करें।',
  ],
  'Close registration form': ['Close registration form', 'பதிவு படிவத்தை மூடவும்', 'నమోదు ఫారమ్‌ను మూసివేయండి', 'ನೋಂದಣಿ ಫಾರ್ಮ್ ಮುಚ್ಚಿ', 'രജിസ്ട്രേഷൻ ഫോം അടയ്ക്കുക', 'पंजीकरण फ़ॉर्म बंद करें'],
  'Personal Information': ['Personal Information', 'தனிப்பட்ட தகவல்கள்', 'వ్యక్తిగత సమాచారం', 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ', 'വ്യക്തിഗത വിവരങ്ങൾ', 'व्यक्तिगत जानकारी'],
  "Enter the volunteer's basic contact details.": [
    "Enter the volunteer's basic contact details.",
    'தன்னார்வலரின் அடிப்படை தொடர்பு விவரங்களை உள்ளிடவும்.',
    'స్వచ్ఛంద సేవకుడి ప్రాథమిక సంప్రదింపు వివరాలను నమోదు చేయండి.',
    'ಸ್ವಯಂಸೇವಕರ ಮೂಲ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
    'സന്നദ്ധപ്രവർത്തകന്റെ അടിസ്ഥാന ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ നൽകുക.',
    'स्वयंसेवक के बुनियादी संपर्क विवरण दर्ज करें।',
  ],
  'Full Name *': ['Full Name *', 'முழுப் பெயர் *', 'పూర్తి పేరు *', 'ಪೂರ್ಣ ಹೆಸರು *', 'പൂർണ്ണമായ പേര് *', 'पूरा नाम *'],
  'Enter volunteer name': ['Enter volunteer name', 'தன்னார்வலரின் பெயரை உள்ளிடவும்', 'స్వచ్ఛంద సేవకుడి పేరు నమోదు చేయండి', 'ಸ್ವಯಂಸೇವಕರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ', 'സന്നദ്ധപ്രവർത്തകന്റെ പേര് നൽകുക', 'स्वयंसेवक का नाम दर्ज करें'],
  'Phone Number *': ['Phone Number *', 'தொலைபேசி எண் *', 'ఫోన్ నంబర్ *', 'ಫೋನ್ ಸಂಖ್ಯೆ *', 'ഫോൺ നമ്പർ *', 'फ़ोन नंबर *'],
  'Enter 10-digit phone number': ['Enter 10-digit phone number', '10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்', '10 అంకెల ఫోన్ నంబర్ నమోదు చేయండి', '10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ', '10 അക്ക ഫോൺ നമ്പർ നൽകുക', '10 अंकों का फ़ोन नंबर दर्ज करें'],
  'Email Address *': ['Email Address *', 'மின்னஞ்சல் முகவரி *', 'ఇమెయిల్ చిరునామా *', 'ಇಮೇಲ್ ವಿಳಾಸ *', 'ഇമെയിൽ വിലാസം *', 'ईमेल पता *'],
  'Volunteer Skills & Experience': ['Volunteer Skills & Experience', 'தன்னார்வலர் திறன்கள் மற்றும் அனுபவம்', 'స్వచ్ఛంద సేవా నైపుణ్యాలు మరియు అనుభవం', 'ಸ್ವಯಂಸೇವಕರ ಕೌಶಲ್ಯಗಳು ಮತ್ತು ಅನುಭವ', 'സന്നദ്ധപ്രവർത്തന കഴിവുകളും പരിചയവും', 'स्वयंसेवक कौशल और अनुभव'],
  'List the skills you can contribute during emergency response.': [
    'List the skills you can contribute during emergency response.',
    'அவசரகாலப் பணிகளில் நீங்கள் வழங்கக்கூடிய திறன்களைப் பட்டியலிடவும்.',
    'అత్యవసర ప్రతిస్పందనలో మీరు అందించగల నైపుణ్యాలను జాబితా చేయండి.',
    'ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆಯಲ್ಲಿ ನೀವು ಕೊಡುಗೆ ನೀಡಬಹುದಾದ ಕೌಶಲ್ಯಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಿ.',
    'അടിയന്തര പ്രതികരണത്തിൽ നിങ്ങൾക്ക് നൽകാൻ കഴിയുന്ന കഴിവുകൾ പട്ടികപ്പെടുത്തുക.',
    'आपातकालीन प्रतिक्रिया में योगदान देने वाले कौशल सूचीबद्ध करें।',
  ],
  'Skills *': ['Skills *', 'திறன்கள் *', 'నైపుణ్యాలు *', 'ಕೌಶಲ್ಯಗಳು *', 'കഴിവുകൾ *', 'कौशल *'],
  'e.g. First Aid, Medical Assistance, Rescue, Logistics': [
    'e.g. First Aid, Medical Assistance, Rescue, Logistics',
    'எ.கா. முதலுதவி, மருத்துவ உதவி, மீட்பு, தளவாடங்கள்',
    'ఉదా. ప్రథమ చికిత్స, వైద్య సహాయం, రక్షణ, లాజిస్టిక్స్',
    'ಉದಾ. ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ, ವೈದ್ಯಕೀಯ ನೆರವು, ರಕ್ಷಣೆ, ಲಾಜಿಸ್ಟಿಕ್ಸ್',
    'ഉദാ. പ്രഥമശുശ്രൂഷ, മെഡിക്കൽ സഹായം, രക്ഷാപ്രവർത്തനം, ലോജിസ്റ്റിക്സ്',
    'जैसे प्राथमिक चिकित्सा, चिकित्सा सहायता, बचाव, लॉजिस्टिक्स',
  ],
  'Separate multiple skills with commas.': [
    'Separate multiple skills with commas.',
    'பல திறன்களை காற்புள்ளிகளால் பிரிக்கவும்.',
    'బహుళ నైపుణ్యాలను కామాలతో వేరు చేయండి.',
    'ಬಹು ಕೌಶಲ್ಯಗಳನ್ನು ಅಲ್ಪವಿರಾಮಗಳಿಂದ ಬೇರ್ಪಡಿಸಿ.',
    'ഒന്നിലധികം കഴിവുകൾ കോമ ഉപയോഗിച്ച് വേർതിരിക്കുക.',
    'कई कौशलों को अल्पविराम से अलग करें।',
  ],
  'Experience (years) *': ['Experience (years) *', 'அனுபவம் (ஆண்டுகள்) *', 'అనుభవం (సంవత్సరాలు) *', 'ಅನುಭವ (ವರ್ಷಗಳು) *', 'പരിചയം (വർഷം) *', 'अनुभव (वर्ष) *'],
  'Service Location': ['Service Location', 'சேவை இடம்', 'సేవా స్థానం', 'ಸೇವಾ ಸ್ಥಳ', 'സേവന സ്ഥലം', 'सेवा स्थान'],
  'Add your area so emergency coordinators can identify nearby volunteers.': [
    'Add your area so emergency coordinators can identify nearby volunteers.',
    'அவசரகால ஒருங்கிணைப்பாளர்கள் அருகிலுள்ள தன்னார்வலர்களைக் கண்டறிய உங்கள் பகுதியைச் சேர்க்கவும்.',
    'అత్యవసర సమన్వయకర్తలు సమీపంలోని స్వచ్ఛంద సేవకులను గుర్తించేందుకు మీ ప్రాంతాన్ని నమోదు చేయండి.',
    'ತುರ್ತು ಸಂಯೋಜಕರು ಹತ್ತಿರದ ಸ್ವಯಂಸೇವಕರನ್ನು ಗುರುತಿಸಲು ನಿಮ್ಮ ಪ್ರದೇಶವನ್ನು ಸೇರಿಸಿ.',
    'അടിയന്തര ഏകോപകർക്ക് സമീപത്തുള്ള സന്നദ്ധപ്രവർത്തകരെ കണ്ടെത്താൻ നിങ്ങളുടെ പ്രദേശം ചേർക്കുക.',
    'आपातकालीन समन्वयक पास के स्वयंसेवकों को पहचान सकें, इसके लिए अपना क्षेत्र जोड़ें।',
  ],
  'Location address': ['Location address', 'இருப்பிட முகவரி', 'స్థాన చిరునామా', 'ಸ್ಥಳದ ವಿಳಾಸ', 'സ്ഥല വിലാസം', 'स्थान का पता'],
  'City, district, area or landmark': ['City, district, area or landmark', 'நகரம், மாவட்டம், பகுதி அல்லது அடையாள இடம்', 'నగరం, జిల్లా, ప్రాంతం లేదా గుర్తింపు స్థలం', 'ನಗರ, ಜಿಲ್ಲೆ, ಪ್ರದೇಶ ಅಥವಾ ಹೆಗ್ಗುರುತು', 'നഗരം, ജില്ല, പ്രദേശം അല്ലെങ്കിൽ ലാൻഡ്മാർക്ക്', 'शहर, जिला, क्षेत्र या लैंडमार्क'],
  'Latitude (optional)': ['Latitude (optional)', 'அட்சரேகை (விருப்பத்தேர்வு)', 'అక్షాంశం (ఐచ్ఛికం)', 'ಅಕ್ಷಾಂಶ (ಐಚ್ಛಿಕ)', 'അക്ഷാംശം (ഓപ്ഷണൽ)', 'अक्षांश (वैकल्पिक)'],
  'Longitude (optional)': ['Longitude (optional)', 'தீர்க்கரேகை (விருப்பத்தேர்வு)', 'రేఖాంశం (ఐచ్ఛికం)', 'ರೇಖಾಂಶ (ಐಚ್ಛಿಕ)', 'രേഖാംശം (ഓപ്ഷണൽ)', 'देशांतर (वैकल्पिक)'],
  'Coordinates are optional, but help the volunteer matching system calculate distance.': [
    'Coordinates are optional, but help the volunteer matching system calculate distance.',
    'ஆயத்தொலைவுகள் விருப்பத்தேர்வாகும். ஆனால் தன்னார்வலர் பொருத்த அமைப்பு தூரத்தைக் கணக்கிட உதவும்.',
    'కోఆర్డినేట్లు ఐచ్ఛికం, కానీ స్వచ్ఛంద సేవకుల సరిపోలిక వ్యవస్థ దూరాన్ని లెక్కించడానికి సహాయపడతాయి.',
    'ನಿರ್ದೇಶಾಂಕಗಳು ಐಚ್ಛಿಕವಾಗಿವೆ, ಆದರೆ ಸ್ವಯಂಸೇವಕರ ಹೊಂದಾಣಿಕೆ ವ್ಯವಸ್ಥೆಯು ದೂರವನ್ನು ಲೆಕ್ಕಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
    'കോർഡിനേറ്റുകൾ ഓപ്ഷണലാണ്, എന്നാൽ സന്നദ്ധപ്രവർത്തകരെ പൊരുത്തപ്പെടുത്തുന്ന സംവിധാനം ദൂരം കണക്കാക്കാൻ സഹായിക്കും.',
    'निर्देशांक वैकल्पिक हैं, लेकिन स्वयंसेवक मिलान प्रणाली को दूरी की गणना में मदद करते हैं।',
  ],
  Cancel: ['Cancel', 'ரத்துசெய்', 'రద్దు చేయండి', 'ರದ್ದುಮಾಡಿ', 'റദ്ദാക്കുക', 'रद्द करें'],
  'Registration creates a volunteer profile for the currently authenticated user. A user can have only one volunteer profile.': [
    'Registration creates a volunteer profile for the currently authenticated user. A user can have only one volunteer profile.',
    'பதிவு செய்வது தற்போது உள்நுழைந்துள்ள பயனருக்கான தன்னார்வலர் சுயவிவரத்தை உருவாக்கும். ஒரு பயனருக்கு ஒரு சுயவிவரம் மட்டுமே இருக்க முடியும்.',
    'నమోదు ప్రస్తుతం లాగిన్ అయిన వినియోగదారునికి స్వచ్ఛంద సేవకుడి ప్రొఫైల్‌ను సృష్టిస్తుంది. ఒక వినియోగదారునికి ఒక ప్రొఫైల్ మాత్రమే ఉంటుంది.',
    'ನೋಂದಣಿಯು ಪ್ರಸ್ತುತ ದೃಢೀಕರಿಸಲಾದ ಬಳಕೆದಾರರಿಗಾಗಿ ಸ್ವಯಂಸೇವಕರ ಪ್ರೊಫೈಲ್ ರಚಿಸುತ್ತದೆ. ಒಬ್ಬ ಬಳಕೆದಾರರಿಗೆ ಒಂದೇ ಪ್ರೊಫೈಲ್ ಇರಬಹುದು.',
    'രജിസ്ട്രേഷൻ നിലവിൽ ലോഗിൻ ചെയ്ത ഉപയോക്താവിനായി സന്നദ്ധപ്രവർത്തക പ്രൊഫൈൽ സൃഷ്ടിക്കുന്നു. ഒരു ഉപയോക്താവിന് ഒരു പ്രൊഫൈൽ മാത്രമേ ഉണ്ടാകൂ.',
    'पंजीकरण वर्तमान प्रमाणित उपयोगकर्ता के लिए स्वयंसेवक प्रोफ़ाइल बनाता है। एक उपयोगकर्ता की केवल एक प्रोफ़ाइल हो सकती है।',
  ],
  'Assignment ID': ['Assignment ID', 'பணி ID', 'కేటాయింపు ID', 'ನಿಯೋಜನೆ ID', 'ചുമതല ID', 'कार्य ID'],
  'Volunteer ID': ['Volunteer ID', 'தன்னார்வலர் ID', 'స్వచ్ఛంద సేవకుడి ID', 'ಸ್ವಯಂಸೇವಕ ID', 'സന്നദ്ധപ്രവർത്തക ID', 'स्वयंसेवक ID'],
  'Emergency ID': ['Emergency ID', 'அவசர ID', 'అత్యవసర ID', 'ತುರ್ತು ID', 'അടിയന്തര ID', 'आपातकालीन ID'],
  'Required skill': ['Required skill', 'தேவையான திறன்', 'అవసరమైన నైపుణ్యం', 'ಅಗತ್ಯ ಕೌಶಲ್ಯ', 'ആവശ്യമായ കഴിവ്', 'आवश्यक कौशल'],
  Assigned: ['Assigned', 'ஒதுக்கப்பட்டது', 'కేటాయించబడింది', 'ನಿಯೋಜಿಸಲಾಗಿದೆ', 'നിയോഗിച്ചു', 'नियुक्त'],
  'Assigned:': ['Assigned:', 'ஒதுக்கப்பட்ட தேதி:', 'కేటాయించిన తేదీ:', 'ನಿಯೋಜಿಸಿದ ದಿನಾಂಕ:', 'നിയോഗിച്ച തീയതി:', 'नियुक्ति की तारीख:'],
  'Completed:': ['Completed:', 'முடிக்கப்பட்ட தேதி:', 'పూర్తయిన తేదీ:', 'ಪೂರ್ಣಗೊಂಡ ದಿನಾಂಕ:', 'പൂർത്തിയായ തീയതി:', 'पूर्ण होने की तारीख:'],
  'Volunteer records, contact details, availability, matching results and assignments are retrieved from your FastAPI backend. Assignment status changes follow the backend workflow.': [
    'Volunteer records, contact details, availability, matching results and assignments are retrieved from your FastAPI backend. Assignment status changes follow the backend workflow.',
    'தன்னார்வலர் பதிவுகள், தொடர்பு விவரங்கள், கிடைக்கும் நிலை, பொருத்த முடிவுகள் மற்றும் பணிகள் உங்கள் FastAPI backend இலிருந்து பெறப்படுகின்றன. பணி நிலை மாற்றங்கள் backend செயல்முறையைப் பின்பற்றுகின்றன.',
    'స్వచ్ఛంద సేవకుల రికార్డులు, సంప్రదింపు వివరాలు, లభ్యత, సరిపోలిక ఫలితాలు మరియు కేటాయింపులు మీ FastAPI బ్యాకెండ్ నుండి పొందబడతాయి. కేటాయింపు స్థితి మార్పులు బ్యాకెండ్ విధానాన్ని అనుసరిస్తాయి.',
    'ಸ್ವಯಂಸೇವಕರ ದಾಖಲೆಗಳು, ಸಂಪರ್ಕ ವಿವರಗಳು, ಲಭ್ಯತೆ, ಹೊಂದಾಣಿಕೆ ಫಲಿತಾಂಶಗಳು ಮತ್ತು ನಿಯೋಜನೆಗಳನ್ನು ನಿಮ್ಮ FastAPI ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ಪಡೆಯಲಾಗುತ್ತದೆ. ನಿಯೋಜನೆ ಸ್ಥಿತಿ ಬದಲಾವಣೆಗಳು ಬ್ಯಾಕೆಂಡ್ ಕಾರ್ಯವಿಧಾನವನ್ನು ಅನುಸರಿಸುತ್ತವೆ.',
    'സന്നദ്ധപ്രവർത്തകരുടെ രേഖകൾ, ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ, ലഭ്യത, പൊരുത്ത ഫലങ്ങൾ, ചുമതലകൾ എന്നിവ നിങ്ങളുടെ FastAPI ബാക്കെൻഡിൽ നിന്ന് ലഭിക്കുന്നു. ചുമതല നിലയിലെ മാറ്റങ്ങൾ ബാക്കെൻഡ് പ്രവർത്തനരീതി പിന്തുടരുന്നു.',
    'स्वयंसेवक रिकॉर्ड, संपर्क विवरण, उपलब्धता, मिलान परिणाम और कार्य आपके FastAPI बैकएंड से प्राप्त होते हैं। कार्य स्थिति में बदलाव बैकएंड प्रक्रिया का पालन करते हैं।',
  ],
}

// ==================================================
// HELPERS
// ==================================================

const localeMap = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

const getError = (error, tr) => {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  return tr('Something went wrong. Please try again.')
}

const formatDate = (date, language) => {
  if (!date) return '—'

  try {
    return new Date(date).toLocaleString(localeMap[language] || 'en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return new Date(date).toLocaleString('en-IN')
  }
}

const statusStyle = (status) => {
  const styles = {
    available: 'bg-emerald-50 text-emerald-700',
    unavailable: 'bg-slate-100 text-slate-600',
    busy: 'bg-amber-50 text-amber-700',
    assigned: 'bg-blue-50 text-blue-700',
    accepted: 'bg-cyan-50 text-cyan-700',
    in_progress: 'bg-amber-50 text-amber-700',
    completed: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-rose-50 text-rose-700',
  }

  return styles[status] || 'bg-slate-100 text-slate-600'
}

// ==================================================
// REUSABLE COMPONENTS
// ==================================================

const StatusBadge = ({ status, tr }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}
  >
    {tr(
      status
        ? status.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
        : 'unknown'
    )}
  </span>
)

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
)

const Input = ({ label, ...props }) => (
  <label className="block min-w-0">
    <span className="mb-2 block text-sm font-medium text-slate-700">
      {label}
    </span>
    <input
      {...props}
      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  </label>
)

const Select = ({ label, children, ...props }) => (
  <label className="block min-w-0">
    <span className="mb-2 block text-sm font-medium text-slate-700">
      {label}
    </span>
    <select
      {...props}
      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    >
      {children}
    </select>
  </label>
)

const Button = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
  secondary = false,
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
      secondary
        ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        : 'bg-blue-600 text-white hover:bg-blue-700'
    }`}
  >
    {children}
  </button>
)

// ==================================================
// MAIN COMPONENT
// ==================================================

export default function Volunteers() {
  const { language } = useLanguage()

  const langIndex = {
    en: 0,
    ta: 1,
    te: 2,
    kn: 3,
    ml: 4,
    hi: 5,
  }[language] ?? 0

  const tr = (key) =>
    translations[key]?.[langIndex] ||
    translations[key]?.[0] ||
    key

  const [activeTab, setActiveTab] = useState('overview')

  const [volunteers, setVolunteers] = useState([])
  const [assignments, setAssignments] = useState([])

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')

  const [showRegister, setShowRegister] = useState(false)

  const [registration, setRegistration] = useState({
    full_name: '',
    phone: '',
    email: '',
    skills: '',
    experience_years: '0',
    latitude: '',
    longitude: '',
    location_address: '',
  })

  const [matchForm, setMatchForm] = useState({
    emergency_request_id: '',
    required_skill: '',
    radius_km: '50',
  })

  const [matches, setMatches] = useState([])
  const [matchingDone, setMatchingDone] = useState(false)

  const [assignmentForm, setAssignmentForm] = useState({
    volunteer_id: '',
    emergency_request_id: '',
    task_description: '',
    required_skill: '',
  })

  // ==================================================
  // LOAD DATA
  // ==================================================

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [volunteerResponse, assignmentResponse] =
        await Promise.all([
          volunteerService.getAll(),
          volunteerService.getAssignments(),
        ])

      setVolunteers(volunteerResponse.data || [])
      setAssignments(assignmentResponse.data || [])
    } catch (err) {
      setError(getError(err, tr))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // ==================================================
  // SUCCESS MESSAGE
  // ==================================================

  const showSuccess = (message) => {
    setSuccess(message)
    setError('')

    setTimeout(() => setSuccess(''), 3500)
  }

  // ==================================================
  // STATISTICS
  // ==================================================

  const stats = useMemo(() => ({
    total: volunteers.length,
    available: volunteers.filter(
      (v) => v.availability_status === 'available'
    ).length,
    busy: volunteers.filter(
      (v) => v.availability_status === 'busy'
    ).length,
    unavailable: volunteers.filter(
      (v) => v.availability_status === 'unavailable'
    ).length,
    assignments: assignments.length,
    completed: assignments.filter(
      (a) => a.status === 'completed'
    ).length,
    activeAssignments: assignments.filter(
      (a) => ['assigned', 'accepted', 'in_progress'].includes(a.status)
    ).length,
  }), [volunteers, assignments])

  // ==================================================
  // VOLUNTEER FILTERING
  // ==================================================

  const filteredVolunteers = useMemo(() => {
    return volunteers.filter((volunteer) => {
      const query = search.toLowerCase()

      const matchesSearch =
        volunteer.full_name?.toLowerCase().includes(query) ||
        volunteer.phone?.toLowerCase().includes(query) ||
        volunteer.email?.toLowerCase().includes(query) ||
        volunteer.user_id?.toLowerCase().includes(query) ||
        volunteer.skills?.some((skill) =>
          skill.toLowerCase().includes(query)
        ) ||
        volunteer.location_address?.toLowerCase().includes(query) ||
        volunteer.id?.toLowerCase().includes(query)

      const matchesAvailability =
        availabilityFilter === 'all' ||
        volunteer.availability_status === availabilityFilter

      return matchesSearch && matchesAvailability
    })
  }, [volunteers, search, availabilityFilter])

  // ==================================================
  // REGISTER VOLUNTEER
  // ==================================================

  const handleRegister = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    setError('')

    try {
      const fullName = registration.full_name.trim()
      const phone = registration.phone.trim()
      const email = registration.email.trim()

      if (fullName.length < 3) {
        throw new Error(tr('Full name must contain at least 3 characters.'))
      }

      if (!/^[0-9]{10}$/.test(phone)) {
        throw new Error(tr('Enter a valid 10-digit phone number.'))
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error(tr('Enter a valid email address.'))
      }

      const skills = registration.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)

      if (!skills.length) {
        throw new Error(tr('Enter at least one volunteer skill.'))
      }

      if (Number(registration.experience_years) < 0) {
        throw new Error(tr('Experience cannot be negative.'))
      }

      const latitude = registration.latitude.trim()
      const longitude = registration.longitude.trim()

      if (
        latitude &&
        (Number(latitude) < -90 || Number(latitude) > 90)
      ) {
        throw new Error(tr('Latitude must be between -90 and 90.'))
      }

      if (
        longitude &&
        (Number(longitude) < -180 || Number(longitude) > 180)
      ) {
        throw new Error(tr('Longitude must be between -180 and 180.'))
      }

      const payload = {
        full_name: fullName,
        phone,
        email,
        skills,
        experience_years: Number(registration.experience_years),
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        location_address: registration.location_address.trim() || null,
      }

      await volunteerService.register(payload)

      setRegistration({
        full_name: '',
        phone: '',
        email: '',
        skills: '',
        experience_years: '0',
        latitude: '',
        longitude: '',
        location_address: '',
      })

      setShowRegister(false)
      await loadData()
      showSuccess(tr('Volunteer registered successfully.'))
    } catch (err) {
      setError(err.message?.startsWith(' ') ? err.message : getError(err, tr))
    } finally {
      setActionLoading(false)
    }
  }

  // ==================================================
  // UPDATE VOLUNTEER AVAILABILITY
  // ==================================================

  const handleAvailability = async (id, status) => {
    setActionLoading(true)
    setError('')

    try {
      await volunteerService.updateAvailability(id, {
        availability_status: status,
      })

      await loadData()
      showSuccess(tr('Volunteer availability updated.'))
    } catch (err) {
      setError(getError(err, tr))
    } finally {
      setActionLoading(false)
    }
  }

  // ==================================================
  // FIND MATCHING VOLUNTEERS
  // ==================================================

  const handleFindMatches = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    setError('')
    setMatches([])
    setMatchingDone(false)

    try {
      if (!matchForm.emergency_request_id.trim()) {
        throw new Error(tr('Enter an emergency request ID.'))
      }

      const response = await volunteerService.findMatching(
        matchForm.emergency_request_id.trim(),
        {
          required_skill: matchForm.required_skill.trim() || undefined,
          radius_km: Number(matchForm.radius_km),
        }
      )

      setMatches(response.data || [])
      setMatchingDone(true)

      showSuccess(
        `${response.data?.length || 0} ${tr('result(s)')}`
      )
    } catch (err) {
      setError(getError(err, tr))
    } finally {
      setActionLoading(false)
    }
  }

  // ==================================================
  // CREATE ASSIGNMENT
  // ==================================================

  const handleAssignment = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    setError('')

    try {
      const payload = {
        volunteer_id: assignmentForm.volunteer_id,
        emergency_request_id: assignmentForm.emergency_request_id.trim(),
        task_description: assignmentForm.task_description.trim(),
        required_skill: assignmentForm.required_skill.trim() || null,
      }

      await volunteerService.createAssignment(payload)

      setAssignmentForm({
        volunteer_id: '',
        emergency_request_id: '',
        task_description: '',
        required_skill: '',
      })

      await loadData()
      showSuccess(tr('Volunteer assigned successfully.'))
    } catch (err) {
      setError(getError(err, tr))
    } finally {
      setActionLoading(false)
    }
  }

  // ==================================================
  // UPDATE ASSIGNMENT STATUS
  // ==================================================

  const handleAssignmentStatus = async (id, status) => {
    setActionLoading(true)
    setError('')

    try {
      await volunteerService.updateAssignmentStatus(id, { status })
      await loadData()
      showSuccess(tr('Assignment status updated.'))
    } catch (err) {
      setError(getError(err, tr))
    } finally {
      setActionLoading(false)
    }
  }

  // ==================================================
  // TABS
  // ==================================================

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'volunteers', label: 'Volunteers', icon: Users },
    { id: 'matching', label: 'Skill Matching', icon: Navigation },
    { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  ]

  // ==================================================
  // LOADING
  // ==================================================

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={35} />
      </div>
    )
  }

  // ==================================================
  // MAIN UI
  // ==================================================

  return (
    <div className="space-y-6 pb-10">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
              <Users size={23} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {tr('Volunteer Management')}
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {tr('Manage volunteers, match skills and coordinate emergency assignments.')}
          </p>
        </div>

        <div className="flex gap-2">
          <Button secondary loading={actionLoading} onClick={loadData}>
            <RefreshCw size={16} />
            {tr('Refresh')}
          </Button>

          <Button
            loading={actionLoading}
            onClick={() => setShowRegister(!showRegister)}
          >
            <UserPlus size={17} />
            {tr('Register Volunteer')}
          </Button>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button
            className="ml-auto font-bold"
            onClick={() => setError('')}
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      {/* REGISTER VOLUNTEER FORM */}

      {showRegister && (
        <form
          onSubmit={handleRegister}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {tr('Register Volunteer')}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {tr('Enter personal details, skills, experience and service location.')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={tr('Close registration form')}
            >
              ×
            </button>
          </div>

          <div className="space-y-6 p-6">

            {/* PERSONAL INFORMATION */}

            <section>
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  {tr('Personal Information')}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {tr("Enter the volunteer's basic contact details.")}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label={tr('Full Name *')}
                  type="text"
                  placeholder={tr('Enter volunteer name')}
                  value={registration.full_name}
                  onChange={(e) =>
                    setRegistration((current) => ({
                      ...current,
                      full_name: e.target.value,
                    }))
                  }
                  minLength={3}
                  maxLength={100}
                  required
                />

                <Input
                  label={tr('Phone Number *')}
                  type="tel"
                  placeholder={tr('Enter 10-digit phone number')}
                  value={registration.phone}
                  onChange={(e) =>
                    setRegistration((current) => ({
                      ...current,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  required
                />

                <div className="md:col-span-2">
                  <Input
                    label={tr('Email Address *')}
                    type="email"
                    placeholder="example@gmail.com"
                    value={registration.email}
                    onChange={(e) =>
                      setRegistration((current) => ({
                        ...current,
                        email: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>
            </section>

            {/* SKILLS AND EXPERIENCE */}

            <section className="border-t border-slate-100 pt-6">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  {tr('Volunteer Skills & Experience')}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {tr('List the skills you can contribute during emergency response.')}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Input
                    label={tr('Skills *')}
                    placeholder={tr('e.g. First Aid, Medical Assistance, Rescue, Logistics')}
                    value={registration.skills}
                    onChange={(e) =>
                      setRegistration((current) => ({
                        ...current,
                        skills: e.target.value,
                      }))
                    }
                    required
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    {tr('Separate multiple skills with commas.')}
                  </p>
                </div>

                <Input
                  label={tr('Experience (years) *')}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={registration.experience_years}
                  onChange={(e) =>
                    setRegistration((current) => ({
                      ...current,
                      experience_years: e.target.value,
                    }))
                  }
                  required
                />
              </div>
            </section>

            {/* LOCATION */}

            <section className="border-t border-slate-100 pt-6">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  {tr('Service Location')}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {tr('Add your area so emergency coordinators can identify nearby volunteers.')}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Input
                    label={tr('Location address')}
                    placeholder={tr('City, district, area or landmark')}
                    value={registration.location_address}
                    onChange={(e) =>
                      setRegistration((current) => ({
                        ...current,
                        location_address: e.target.value,
                      }))
                    }
                  />
                </div>

                <Input
                  label={tr('Latitude (optional)')}
                  type="number"
                  step="any"
                  placeholder="e.g. 13.0827"
                  value={registration.latitude}
                  onChange={(e) =>
                    setRegistration((current) => ({
                      ...current,
                      latitude: e.target.value,
                    }))
                  }
                />

                <Input
                  label={tr('Longitude (optional)')}
                  type="number"
                  step="any"
                  placeholder="e.g. 80.2707"
                  value={registration.longitude}
                  onChange={(e) =>
                    setRegistration((current) => ({
                      ...current,
                      longitude: e.target.value,
                    }))
                  }
                />
              </div>

              <p className="mt-3 text-xs text-slate-400">
                {tr('Coordinates are optional, but help the volunteer matching system calculate distance.')}
              </p>
            </section>
          </div>

          {/* FORM ACTIONS */}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              secondary
              loading={actionLoading}
              onClick={() => setShowRegister(false)}
            >
              {tr('Cancel')}
            </Button>

            <Button type="submit" loading={actionLoading}>
              <UserPlus size={16} />
              {actionLoading
                ? tr('Registering...')
                : tr('Register Volunteer')}
            </Button>
          </div>

          <p className="px-6 pb-5 text-xs text-slate-500">
            {tr('Registration creates a volunteer profile for the currently authenticated user. A user can have only one volunteer profile.')}
          </p>
        </form>
      )}

      {/* NAVIGATION */}

      <div className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={17} />
              {tr(tab.label)}
            </button>
          )
        })}
      </div>

      {/* OVERVIEW */}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title={tr('Total Volunteers')}
              value={stats.total}
              icon={Users}
              color="bg-blue-50 text-blue-700"
              subtitle={tr('Registered profiles')}
            />

            <StatCard
              title={tr('Available')}
              value={stats.available}
              icon={CheckCircle}
              color="bg-emerald-50 text-emerald-700"
              subtitle={tr('Ready for deployment')}
            />

            <StatCard
              title={tr('Currently Busy')}
              value={stats.busy}
              icon={Activity}
              color="bg-amber-50 text-amber-700"
              subtitle={tr('Assigned volunteers')}
            />

            <StatCard
              title={tr('Unavailable')}
              value={stats.unavailable}
              icon={XCircle}
              color="bg-slate-100 text-slate-700"
              subtitle={tr('Not accepting assignments')}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title={tr('Total Assignments')}
              value={stats.assignments}
              icon={ClipboardList}
              color="bg-indigo-50 text-indigo-700"
            />

            <StatCard
              title={tr('Active Assignments')}
              value={stats.activeAssignments}
              icon={Clock}
              color="bg-cyan-50 text-cyan-700"
            />

            <StatCard
              title={tr('Completed Assignments')}
              value={stats.completed}
              icon={ShieldCheck}
              color="bg-emerald-50 text-emerald-700"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">

            {/* AVAILABILITY */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 font-bold text-slate-900">
                {tr('Volunteer Availability')}
              </h2>

              {[
                {
                  label: 'Available',
                  value: stats.available,
                  color: 'bg-emerald-500',
                },
                {
                  label: 'Busy',
                  value: stats.busy,
                  color: 'bg-amber-500',
                },
                {
                  label: 'Unavailable',
                  value: stats.unavailable,
                  color: 'bg-slate-400',
                },
              ].map((item) => (
                <div key={item.label} className="mb-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-slate-600">
                      {tr(item.label)}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${
                          stats.total
                            ? (item.value / stats.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* RECENT ASSIGNMENTS */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 font-bold text-slate-900">
                {tr('Recent Assignments')}
              </h2>

              {assignments.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  {tr('No assignments have been created yet.')}
                </p>
              ) : (
                <div className="space-y-4">
                  {assignments.slice(0, 5).map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {assignment.task_description}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {tr('Emergency')}: {assignment.emergency_request_id}
                        </p>
                      </div>
                      <StatusBadge status={assignment.status} tr={tr} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VOLUNTEERS */}

      {activeTab === 'volunteers' && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr('Search name, phone, email, skills or volunteer ID...')}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">{tr('All availability statuses')}</option>
                <option value="available">{tr('Available')}</option>
                <option value="busy">{tr('Busy')}</option>
                <option value="unavailable">{tr('Unavailable')}</option>
              </select>
            </div>
          </div>

          {filteredVolunteers.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <Users size={35} className="mx-auto text-slate-300" />
              <h3 className="mt-3 font-semibold text-slate-800">
                {tr('No volunteers found')}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {tr('Try changing your search or availability filter.')}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredVolunteers.map((volunteer) => (
                <div
                  key={volunteer.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                        <Users size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-900">
                          {volunteer.full_name || tr('Volunteer')}
                        </h3>
                        <p className="truncate text-xs text-slate-500">
                          ID: {volunteer.id}
                        </p>
                      </div>
                    </div>

                    <StatusBadge
                      status={volunteer.availability_status}
                      tr={tr}
                    />
                  </div>

                  {/* CONTACT DETAILS */}

                  <div className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone size={16} className="shrink-0 text-slate-400" />
                      <span className="break-all">
                        {volunteer.phone || tr('Phone not provided')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail size={16} className="shrink-0 text-slate-400" />
                      <span className="break-all">
                        {volunteer.email || tr('Email not provided')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Briefcase size={16} className="text-slate-400" />
                      {volunteer.experience_years} {tr('years experience')}
                    </div>

                    <div className="flex items-start gap-2 text-slate-600">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                      <span>
                        {volunteer.location_address || tr('Location not provided')}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-slate-600">
                      <Calendar size={16} className="mt-0.5 shrink-0 text-slate-400" />
                      <span>{formatDate(volunteer.created_at, language)}</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {tr('Skills')}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {volunteer.skills?.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <Select
                      label={tr('Update availability')}
                      value={volunteer.availability_status}
                      onChange={(e) =>
                        handleAvailability(volunteer.id, e.target.value)
                      }
                    >
                      <option value="available">{tr('Available')}</option>
                      <option value="unavailable">{tr('Unavailable')}</option>
                      <option value="busy">{tr('Busy')}</option>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SKILL MATCHING */}

      {activeTab === 'matching' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white p-3 text-blue-700">
                <Navigation size={22} />
              </div>

              <div>
                <h2 className="font-bold text-blue-900">
                  {tr('Geographic & Skill-Based Matching')}
                </h2>
                <p className="mt-1 text-sm text-blue-800">
                  {tr('Find available volunteers based on required skills and their distance from an emergency location.')}
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleFindMatches}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <Input
                label={tr('Emergency Request ID')}
                placeholder={tr('Enter actual emergency request ID')}
                value={matchForm.emergency_request_id}
                onChange={(e) =>
                  setMatchForm((current) => ({
                    ...current,
                    emergency_request_id: e.target.value,
                  }))
                }
                required
              />

              <Input
                label={tr('Required Skill (optional)')}
                placeholder="e.g. first aid"
                value={matchForm.required_skill}
                onChange={(e) =>
                  setMatchForm((current) => ({
                    ...current,
                    required_skill: e.target.value,
                  }))
                }
              />

              <Input
                label={tr('Search Radius (km)')}
                type="number"
                min="1"
                max="500"
                value={matchForm.radius_km}
                onChange={(e) =>
                  setMatchForm((current) => ({
                    ...current,
                    radius_km: e.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="mt-5">
              <Button type="submit" loading={actionLoading}>
                <Search size={16} />
                {actionLoading
                  ? tr('Searching...')
                  : tr('Find Matching Volunteers')}
              </Button>
            </div>
          </form>

          {/* MATCHING RESULTS */}

          {matchingDone && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  {tr('Matching Results')}
                </h2>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {matches.length} {tr('result(s)')}
                </span>
              </div>

              {matches.length === 0 ? (
                <div className="py-10 text-center">
                  <Users size={35} className="mx-auto text-slate-300" />
                  <p className="mt-3 font-semibold text-slate-800">
                    {tr('No matching volunteers found')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {tr('Try a larger search radius or a different skill.')}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {matches.map((item) => (
                    <div
                      key={item.volunteer.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.volunteer.full_name || tr('Volunteer')}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          ID: {item.volunteer.id}
                        </p>

                        {item.volunteer.phone && (
                          <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                            <Phone size={14} />
                            {item.volunteer.phone}
                          </p>
                        )}

                        {item.volunteer.email && (
                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                            <Mail size={14} />
                            {item.volunteer.email}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.volunteer.skills?.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <p className="mt-3 text-sm text-slate-600">
                          {item.volunteer.experience_years} {tr('years experience')}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <StatusBadge
                          status={item.volunteer.availability_status}
                          tr={tr}
                        />

                        <p className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                          <MapPin size={15} />
                          {item.distance_km} {tr('km away')}
                        </p>

                        <Button
                          loading={actionLoading}
                          onClick={() => {
                            setAssignmentForm({
                              volunteer_id: item.volunteer.id,
                              emergency_request_id: matchForm.emergency_request_id,
                              task_description: '',
                              required_skill: matchForm.required_skill,
                            })
                            setActiveTab('assignments')
                          }}
                        >
                          <UserPlus size={15} />
                          {tr('Assign Volunteer')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-slate-500">
            {tr('Matching results are based on available volunteers, their registered skills and geographical distance. A match does not automatically create an assignment.')}
          </p>
        </div>
      )}

      {/* ASSIGNMENTS */}

      {activeTab === 'assignments' && (
        <div className="space-y-6">

          {/* CREATE ASSIGNMENT */}

          <form
            onSubmit={handleAssignment}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-5 text-lg font-bold text-slate-900">
              {tr('Create Volunteer Assignment')}
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <Select
                label={tr('Select Volunteer')}
                value={assignmentForm.volunteer_id}
                onChange={(e) =>
                  setAssignmentForm((current) => ({
                    ...current,
                    volunteer_id: e.target.value,
                  }))
                }
                required
              >
                <option value="">{tr('Choose available volunteer')}</option>

                {volunteers
                  .filter((v) => v.availability_status === 'available')
                  .map((volunteer) => (
                    <option key={volunteer.id} value={volunteer.id}>
                      {volunteer.full_name || volunteer.id} — {(volunteer.skills || []).join(', ')}
                    </option>
                  ))}
              </Select>

              <Input
                label={tr('Emergency Request ID')}
                placeholder={tr('Enter actual emergency request ID')}
                value={assignmentForm.emergency_request_id}
                onChange={(e) =>
                  setAssignmentForm((current) => ({
                    ...current,
                    emergency_request_id: e.target.value,
                  }))
                }
                required
              />

              <Input
                label={tr('Required Skill (optional)')}
                placeholder={tr('e.g. medical assistance')}
                value={assignmentForm.required_skill}
                onChange={(e) =>
                  setAssignmentForm((current) => ({
                    ...current,
                    required_skill: e.target.value,
                  }))
                }
              />

              <div className="md:col-span-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    {tr('Task Description')}
                  </span>

                  <textarea
                    value={assignmentForm.task_description}
                    onChange={(e) =>
                      setAssignmentForm((current) => ({
                        ...current,
                        task_description: e.target.value,
                      }))
                    }
                    placeholder={tr('Describe the emergency response task...')}
                    rows={3}
                    minLength={5}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5">
              <Button type="submit" loading={actionLoading}>
                <ClipboardList size={16} />
                {actionLoading
                  ? tr('Assigning...')
                  : tr('Create Assignment')}
              </Button>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              {tr('Assigning a volunteer automatically changes their availability to Busy.')}
            </p>
          </form>

          {/* ASSIGNMENT LIST */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">
                {tr('All Assignments')}
              </h2>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                {assignments.length} {tr('total')}
              </span>
            </div>

            {assignments.length === 0 ? (
              <div className="py-10 text-center">
                <ClipboardList size={35} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-800">
                  {tr('No assignments yet')}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {tr('Create an assignment using the form above.')}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {assignments.map((assignment) => {
                  const assignedVolunteer = volunteers.find(
                    (v) => v.id === assignment.volunteer_id
                  )

                  return (
                    <div
                      key={assignment.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900">
                            {assignment.task_description}
                          </h3>

                          <div className="mt-2 space-y-1 text-xs text-slate-500">
                            <p>
                              {tr('Assignment ID')}: {assignment.id}
                            </p>

                            <p>
                              {tr('Volunteer')}: {assignedVolunteer?.full_name || assignment.volunteer_id}
                            </p>

                            <p>
                              {tr('Volunteer ID')}: {assignment.volunteer_id}
                            </p>

                            <p>
                              {tr('Emergency ID')}: {assignment.emergency_request_id}
                            </p>

                            {assignment.required_skill && (
                              <p>
                                {tr('Required skill')}: {assignment.required_skill}
                              </p>
                            )}

                            <p>
                              {tr('Assigned:')} {formatDate(assignment.assigned_at, language)}
                            </p>

                            {assignment.completed_at && (
                              <p>
                                {tr('Completed:')} {formatDate(assignment.completed_at, language)}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-start gap-3 sm:items-end">
                          <StatusBadge status={assignment.status} tr={tr} />

                          {assignment.status !== 'completed' &&
                            assignment.status !== 'cancelled' && (
                              <Select
                                label={tr('Update status')}
                                value={assignment.status}
                                onChange={(e) =>
                                  handleAssignmentStatus(
                                    assignment.id,
                                    e.target.value
                                  )
                                }
                              >
                                {assignment.status === 'assigned' && (
                                  <option value="assigned">
                                    {tr('Assigned')}
                                  </option>
                                )}

                                <option value="accepted">{tr('Accepted')}</option>
                                <option value="in_progress">{tr('In Progress')}</option>
                                <option value="completed">{tr('Completed')}</option>
                                <option value="cancelled">{tr('Cancelled')}</option>
                              </Select>
                            )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <ShieldCheck
          size={19}
          className="mt-0.5 shrink-0 text-slate-500"
        />
        <p className="text-xs leading-5 text-slate-500">
          {tr('Volunteer records, contact details, availability, matching results and assignments are retrieved from your FastAPI backend. Assignment status changes follow the backend workflow.')}
        </p>
      </div>
    </div>
  )
}