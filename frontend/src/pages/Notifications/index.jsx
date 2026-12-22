import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Info,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react'

import * as notificationService from '../../services/notificationService'
import api from '../../services/api'
import { useLanguage } from '../../context/LanguageContext'

// --------------------------------------------------
// TRANSLATIONS
// Order: English, Tamil, Telugu, Kannada, Malayalam, Hindi
// --------------------------------------------------

const TRANSLATIONS = {
  'Notifications': [
    'Notifications',
    'அறிவிப்புகள்',
    'నోటిఫికేషన్లు',
    'ಅಧಿಸೂಚನೆಗಳು',
    'അറിയിപ്പുകൾ',
    'सूचनाएं',
  ],
  'Emergency alerts, resource updates and relief operations.': [
    'Emergency alerts, resource updates and relief operations.',
    'அவசர எச்சரிக்கைகள், வள புதுப்பிப்புகள் மற்றும் நிவாரண நடவடிக்கைகள்.',
    'అత్యవసర హెచ్చరికలు, వనరుల నవీకరణలు మరియు సహాయక చర్యలు.',
    'ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು, ಸಂಪನ್ಮೂಲ ನವೀಕರಣಗಳು ಮತ್ತು ಪರಿಹಾರ ಕಾರ್ಯಾಚರಣೆಗಳು.',
    'അടിയന്തര മുന്നറിയിപ്പുകൾ, വിഭവ അപ്‌ഡേറ്റുകൾ, ദുരിതാശ്വാസ പ്രവർത്തനങ്ങൾ.',
    'आपातकालीन अलर्ट, संसाधन अपडेट और राहत कार्य।',
  ],
  'Refresh': ['Refresh', 'புதுப்பிக்கவும்', 'రిఫ్రెష్', 'ರಿಫ್ರೆಶ್', 'പുതുക്കുക', 'रिफ्रेश करें'],
  'Test Alert': ['Test Alert', 'சோதனை எச்சரிக்கை', 'పరీక్ష హెచ్చరిక', 'ಪರೀಕ್ಷಾ ಎಚ್ಚರಿಕೆ', 'പരീക്ഷണ അലേർട്ട്', 'परीक्षण अलर्ट'],
  'Sending...': ['Sending...', 'அனுப்பப்படுகிறது...', 'పంపుతోంది...', 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...', 'അയയ്ക്കുന്നു...', 'भेजा जा रहा है...'],
  'Total Notifications': ['Total Notifications', 'மொத்த அறிவிப்புகள்', 'మొత్తం నోటిఫికేషన్లు', 'ಒಟ್ಟು ಅಧಿಸೂಚನೆಗಳು', 'ആകെ അറിയിപ്പുകൾ', 'कुल सूचनाएं'],
  'Unread Notifications': ['Unread Notifications', 'படிக்காத அறிவிப்புகள்', 'చదవని నోటిఫికేషన్లు', 'ಓದದ ಅಧಿಸೂಚನೆಗಳು', 'വായിക്കാത്ത അറിയിപ്പുകൾ', 'अपठित सूचनाएं'],
  'Emergency Alerts': ['Emergency Alerts', 'அவசர எச்சரிக்கைகள்', 'అత్యవసర హెచ్చరికలు', 'ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು', 'അടിയന്തര അലേർട്ടുകൾ', 'आपातकालीन अलर्ट'],
  'Resource Shortages': ['Resource Shortages', 'வள பற்றாக்குறைகள்', 'వనరుల కొరతలు', 'ಸಂಪನ್ಮೂಲ ಕೊರತೆಗಳು', 'വിഭവ ക്ഷാമങ്ങൾ', 'संसाधनों की कमी'],
  'Warehouse Stock Alerts': ['Warehouse Stock Alerts', 'கிடங்கு இருப்பு எச்சரிக்கைகள்', 'గిడ్డంగి నిల్వ హెచ్చరికలు', 'ಗೋದಾಮಿನ ದಾಸ್ತಾನು ಎಚ್ಚರಿಕೆಗಳು', 'വെയർഹൗസ് സ്റ്റോക്ക് അലേർട്ടുകൾ', 'गोदाम स्टॉक अलर्ट'],
  'Allocation Updates': ['Allocation Updates', 'ஒதுக்கீடு புதுப்பிப்புகள்', 'కేటాయింపు నవీకరణలు', 'ಹಂಚಿಕೆ ನವೀಕರಣಗಳು', 'വിതരണ അപ്‌ഡേറ്റുകൾ', 'आवंटन अपडेट'],
  'Read Notifications': ['Read Notifications', 'படித்த அறிவிப்புகள்', 'చదివిన నోటిఫికేషన్లు', 'ಓದಿದ ಅಧಿಸೂಚನೆಗಳು', 'വായിച്ച അറിയിപ്പുകൾ', 'पढ़ी गई सूचनाएं'],
  'Inbox': ['Inbox', 'பெறப்பட்டவை', 'ఇన్‌బాక్స్', 'ಇನ್‌ಬಾಕ್ಸ್', 'ഇൻബോക്സ്', 'इनबॉक्स'],
  'Preferences': ['Preferences', 'விருப்பத்தேர்வுகள்', 'ప్రాధాన్యతలు', 'ಆದ್ಯತೆಗಳು', 'മുൻഗണനകൾ', 'प्राथमिकताएं'],
  'Search notifications...': ['Search notifications...', 'அறிவிப்புகளைத் தேடுங்கள்...', 'నోటిఫికేషన్లను శోధించండి...', 'ಅಧಿಸೂಚನೆಗಳನ್ನು ಹುಡುಕಿ...', 'അറിയിപ്പുകൾ തിരയുക...', 'सूचनाएं खोजें...'],
  'Updating...': ['Updating...', 'புதுப்பிக்கப்படுகிறது...', 'నవీకరిస్తోంది...', 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ...', 'അപ്‌ഡേറ്റ് ചെയ്യുന്നു...', 'अपडेट हो रहा है...'],
  'Mark All as Read': ['Mark All as Read', 'அனைத்தையும் படித்ததாகக் குறிக்கவும்', 'అన్నింటినీ చదివినట్లుగా గుర్తించండి', 'ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ', 'എല്ലാം വായിച്ചതായി അടയാളപ്പെടുത്തുക', 'सभी को पढ़ा हुआ चिह्नित करें'],
  'All': ['All', 'அனைத்தும்', 'అన్నీ', 'ಎಲ್ಲವೂ', 'എല്ലാം', 'सभी'],
  'Unread': ['Unread', 'படிக்காதவை', 'చదవనివి', 'ಓದದವು', 'വായിക്കാത്തവ', 'अपठित'],
  'Read': ['Read', 'படித்தவை', 'చదివినవి', 'ಓದಿದವು', 'വായിച്ചവ', 'पढ़ी गई'],
  'Emergency': ['Emergency', 'அவசரம்', 'అత్యవసరం', 'ತುರ್ತು', 'അടിയന്തരാവസ്ഥ', 'आपातकाल'],
  'Resource Shortages': ['Resource Shortages', 'வள பற்றாக்குறைகள்', 'వనరుల కొరతలు', 'ಸಂಪನ್ಮೂಲ ಕೊರತೆಗಳು', 'വിഭവ ക്ഷാമങ്ങൾ', 'संसाधनों की कमी'],
  'Warehouse Stock': ['Warehouse Stock', 'கிடங்கு இருப்பு', 'గిడ్డంగి నిల్వ', 'ಗೋದಾಮಿನ ದಾಸ್ತಾನು', 'വെയർഹൗസ് സ്റ്റോക്ക്', 'गोदाम स्टॉक'],
  'Allocation Updates': ['Allocation Updates', 'ஒதுக்கீடு புதுப்பிப்புகள்', 'కేటాయింపు నవీకరణలు', 'ಹಂಚಿಕೆ ನವೀಕರಣಗಳು', 'വിതരണ അപ്‌ഡേറ്റുകൾ', 'आवंटन अपडेट'],
  'Notification Inbox': ['Notification Inbox', 'அறிவிப்பு பெட்டி', 'నోటిఫికేషన్ ఇన్‌బాక్స్', 'ಅಧಿಸೂಚನೆ ಇನ್‌ಬಾಕ್ಸ್', 'അറിയിപ്പ് ഇൻബോക്സ്', 'सूचना इनबॉक्स'],
  'result(s)': ['result(s)', 'முடிவு(கள்)', 'ఫలితం(లు)', 'ಫಲಿತಾಂಶ(ಗಳು)', 'ഫലം(ങ്ങൾ)', 'परिणाम'],
  'Loading notifications...': ['Loading notifications...', 'அறிவிப்புகள் ஏற்றப்படுகின்றன...', 'నోటిఫికేషన్లు లోడ్ అవుతున్నాయి...', 'ಅಧಿಸೂಚನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...', 'അറിയിപ്പുകൾ ലോഡ് ചെയ്യുന്നു...', 'सूचनाएं लोड हो रही हैं...'],
  'No notifications found': ['No notifications found', 'அறிவிப்புகள் எதுவும் இல்லை', 'నోటిఫికేషన్లు కనుగొనబడలేదు', 'ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ', 'അറിയിപ്പുകളൊന്നും കണ്ടെത്തിയില്ല', 'कोई सूचना नहीं मिली'],
  'No notifications match the selected filter.': [
    'No notifications match the selected filter.',
    'தேர்ந்தெடுக்கப்பட்ட வடிகட்டிக்கு பொருந்தும் அறிவிப்புகள் இல்லை.',
    'ఎంచుకున్న ఫిల్టర్‌కు సరిపోయే నోటిఫికేషన్లు లేవు.',
    'ಆಯ್ಕೆಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.',
    'തിരഞ്ഞെടുത്ത ഫിൽട്ടറുമായി പൊരുത്തപ്പെടുന്ന അറിയിപ്പുകളില്ല.',
    'चयनित फ़िल्टर से मेल खाने वाली कोई सूचना नहीं है।',
  ],
  'Clear filters': ['Clear filters', 'வடிகட்டிகளை நீக்கவும்', 'ఫిల్టర్లను క్లియర్ చేయండి', 'ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ', 'ഫിൽട്ടറുകൾ മായ്ക്കുക', 'फ़िल्टर साफ़ करें'],
  'Notification Preferences': ['Notification Preferences', 'அறிவிப்பு விருப்பத்தேர்வுகள்', 'నోటిఫికేషన్ ప్రాధాన్యతలు', 'ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳು', 'അറിയിപ്പ് മുൻഗണനകൾ', 'सूचना प्राथमिकताएं'],
  'Manage your notification settings.': ['Manage your notification settings.', 'உங்கள் அறிவிப்பு அமைப்புகளை நிர்வகிக்கவும்.', 'మీ నోటిఫికేషన్ సెట్టింగ్‌లను నిర్వహించండి.', 'ನಿಮ್ಮ ಅಧಿಸೂಚನೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ.', 'നിങ്ങളുടെ അറിയിപ്പ് ക്രമീകരണങ്ങൾ നിയന്ത്രിക്കുക.', 'अपनी सूचना सेटिंग प्रबंधित करें।'],
  'Email Notifications': ['Email Notifications', 'மின்னஞ்சல் அறிவிப்புகள்', 'ఇమెయిల్ నోటిఫికేషన్లు', 'ಇಮೇಲ್ ಅಧಿಸೂಚನೆಗಳು', 'ഇമെയിൽ അറിയിപ്പുകൾ', 'ईमेल सूचनाएं'],
  'Sms Notifications': ['SMS Notifications', 'SMS அறிவிப்புகள்', 'SMS నోటిఫికేషన్లు', 'SMS ಅಧಿಸೂಚನೆಗಳು', 'SMS അറിയിപ്പുകൾ', 'SMS सूचनाएं'],
  'Push Notifications': ['Push Notifications', 'புஷ் அறிவிப்புகள்', 'పుష్ నోటిఫికేషన్లు', 'ಪುಶ್ ಅಧಿಸೂಚನೆಗಳು', 'പുഷ് അറിയിപ്പുകൾ', 'पुश सूचनाएं'],
  'Emergency Alerts': ['Emergency Alerts', 'அவசர எச்சரிக்கைகள்', 'అత్యవసర హెచ్చరికలు', 'ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು', 'അടിയന്തര അലേർട്ടുകൾ', 'आपातकालीन अलर्ट'],
  'System Updates': ['System Updates', 'கணினி புதுப்பிப்புகள்', 'సిస్టమ్ నవీకరణలు', 'ಸಿಸ್ಟಮ್ ನವೀಕರಣಗಳು', 'സിസ്റ്റം അപ്‌ഡേറ്റുകൾ', 'सिस्टम अपडेट'],
  'Request Status Updates': ['Request Status Updates', 'கோரிக்கை நிலை புதுப்பிப்புகள்', 'అభ్యర్థన స్థితి నవీకరణలు', 'ವಿನಂತಿ ಸ್ಥಿತಿ ನವೀಕರಣಗಳು', 'അഭ്യർത്ഥന നില അപ്‌ഡേറ്റുകൾ', 'अनुरोध स्थिति अपडेट'],
  'Manage': ['Manage', 'நிர்வகிக்கவும்', 'నిర్వహించండి', 'ನಿರ್ವಹಿಸಿ', 'നിയന്ത്രിക്കുക', 'प्रबंधित करें'],
  'preferences.': ['preferences.', 'விருப்பத்தேர்வுகள்.', 'ప్రాధాన్యతలు.', 'ಆದ್ಯತೆಗಳು.', 'മുൻഗണനകൾ.', 'प्राथमिकताएं।'],
  'Reset': ['Reset', 'மீட்டமைக்கவும்', 'రీసెట్ చేయండి', 'ಮರುಹೊಂದಿಸಿ', 'പുനഃസജ്ജമാക്കുക', 'रीसेट करें'],
  'Saving...': ['Saving...', 'சேமிக்கப்படுகிறது...', 'సేవ్ చేస్తోంది...', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...', 'സംരക്ഷിക്കുന്നു...', 'सहेजा जा रहा है...'],
  'Save Preferences': ['Save Preferences', 'விருப்பத்தேர்வுகளைச் சேமிக்கவும்', 'ప్రాధాన్యతలను సేవ్ చేయండి', 'ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಿ', 'മുൻഗണനകൾ സംരക്ഷിക്കുക', 'प्राथमिकताएं सहेजें'],
  'Email, SMS and push delivery require their respective providers to be configured separately.': [
    'Email, SMS and push delivery require their respective providers to be configured separately.',
    'மின்னஞ்சல், SMS மற்றும் புஷ் அறிவிப்புகளைப் பெற அவற்றுக்கான சேவைகள் தனியாக அமைக்கப்பட வேண்டும்.',
    'ఇమెయిల్, SMS మరియు పుష్ నోటిఫికేషన్ల కోసం సంబంధిత సేవలను విడిగా కాన్ఫిగర్ చేయాలి.',
    'ಇಮೇಲ್, SMS ಮತ್ತು ಪುಶ್ ಅಧಿಸೂಚನೆಗಳಿಗಾಗಿ ಸಂಬಂಧಿತ ಸೇವೆಗಳನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಕಾನ್ಫಿಗರ್ ಮಾಡಬೇಕು.',
    'ഇമെയിൽ, SMS, പുഷ് അറിയിപ്പുകൾക്കായി ബന്ധപ്പെട്ട സേവനങ്ങൾ പ്രത്യേകം ക്രമീകരിക്കണം.',
    'ईमेल, SMS और पुश सूचनाओं के लिए संबंधित सेवाओं को अलग से कॉन्फ़िगर करना होगा।',
  ],
  'Close': ['Close', 'மூடவும்', 'మూసివేయండి', 'ಮುಚ್ಚಿ', 'അടയ്ക്കുക', 'बंद करें'],
  'Mark as read': ['Mark as read', 'படித்ததாகக் குறிக்கவும்', 'చదివినట్లుగా గుర్తించండి', 'ಓದಿದಂತೆ ಗುರುತಿಸಿ', 'വായിച്ചതായി അടയാളപ്പെടുത്തുക', 'पढ़ा हुआ चिह्नित करें'],
  'Just now': ['Just now', 'இப்போது', 'ఇప్పుడే', 'ಈಗಷ್ಟೇ', 'ഇപ്പോൾ തന്നെ', 'अभी-अभी'],
  'minutes ago': ['minutes ago', 'நிமிடங்களுக்கு முன்பு', 'నిమిషాల క్రితం', 'ನಿಮಿಷಗಳ ಹಿಂದೆ', 'മിനിറ്റുകൾക്ക് മുമ്പ്', 'मिनट पहले'],
  'hours ago': ['hours ago', 'மணி நேரங்களுக்கு முன்பு', 'గంటల క్రితం', 'ಗಂಟೆಗಳ ಹಿಂದೆ', 'മണിക്കൂറുകൾക്ക് മുമ്പ്', 'घंटे पहले'],
  'days ago': ['days ago', 'நாட்களுக்கு முன்பு', 'రోజుల క్రితం', 'ದಿನಗಳ ಹಿಂದೆ', 'ദിവസങ്ങൾക്ക് മുമ്പ്', 'दिन पहले'],
  'Date unavailable': ['Date unavailable', 'தேதி கிடைக்கவில்லை', 'తేదీ అందుబాటులో లేదు', 'ದಿನಾಂಕ ಲಭ್ಯವಿಲ್ಲ', 'തീയതി ലഭ്യമല്ല', 'तारीख उपलब्ध नहीं है'],
  'Notification': ['Notification', 'அறிவிப்பு', 'నోటిఫికేషన్', 'ಅಧಿಸೂಚನೆ', 'അറിയിപ്പ്', 'सूचना'],
  'General': ['General', 'பொது', 'సాధారణం', 'ಸಾಮಾನ್ಯ', 'പൊതുവായ', 'सामान्य'],
  'Resource Shortage': ['Resource Shortage', 'வள பற்றாக்குறை', 'వనరుల కొరత', 'ಸಂಪನ್ಮೂಲ ಕೊರತೆ', 'വിഭവ ക്ഷാമം', 'संसाधनों की कमी'],
  'Out of Stock': ['Out of Stock', 'இருப்பு இல்லை', 'స్టాక్ లేదు', 'ದಾಸ್ತಾನು ಇಲ್ಲ', 'സ്റ്റോക്കില്ല', 'स्टॉक समाप्त'],
  'Low Stock': ['Low Stock', 'குறைந்த இருப்பு', 'తక్కువ స్టాక్', 'ಕಡಿಮೆ ದಾಸ್ತಾನು', 'കുറഞ്ഞ സ്റ്റോക്ക്', 'कम स्टॉक'],
  'Warning': ['Warning', 'எச்சரிக்கை', 'హెచ్చరిక', 'ಎಚ್ಚರಿಕೆ', 'മുന്നറിയിപ്പ്', 'चेतावनी'],
  'Allocation Update': ['Allocation Update', 'ஒதுக்கீடு புதுப்பிப்பு', 'కేటాయింపు నవీకరణ', 'ಹಂಚಿಕೆ ನವೀಕರಣ', 'വിതരണ അപ്‌ഡേറ്റ്', 'आवंटन अपडेट'],
  'Stock Replenished': ['Stock Replenished', 'இருப்பு நிரப்பப்பட்டது', 'స్టాక్ తిరిగి నింపబడింది', 'ದಾಸ್ತಾನು ಮರುಪೂರಣಗೊಂಡಿದೆ', 'സ്റ്റോക്ക് പുനഃസ്ഥാപിച്ചു', 'स्टॉक फिर से भर दिया गया'],
  'Success': ['Success', 'வெற்றி', 'విజయం', 'ಯಶಸ್ಸು', 'വിജയം', 'सफलता'],
  'System': ['System', 'கணினி', 'సిస్టమ్', 'ಸಿಸ್ಟಮ್', 'സിസ്റ്റം', 'सिस्टम'],
  'No additional information available.': [
    'No additional information available.',
    'கூடுதல் தகவல்கள் எதுவும் இல்லை.',
    'అదనపు సమాచారం అందుబాటులో లేదు.',
    'ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    'കൂടുതൽ വിവരങ്ങൾ ലഭ്യമല്ല.',
    'कोई अतिरिक्त जानकारी उपलब्ध नहीं है।',
  ],
  'Unable to load notifications.': [
    'Unable to load notifications.',
    'அறிவிப்புகளை ஏற்ற முடியவில்லை.',
    'నోటిఫికేషన్లను లోడ్ చేయలేకపోయింది.',
    'ಅಧಿಸೂಚನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'അറിയിപ്പുകൾ ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.',
    'सूचनाएं लोड नहीं हो सकीं।',
  ],
  'Unable to mark notification as read.': [
    'Unable to mark notification as read.',
    'அறிவிப்பைப் படித்ததாகக் குறிக்க முடியவில்லை.',
    'నోటిఫికేషన్‌ను చదివినట్లుగా గుర్తించలేకపోయింది.',
    'ಅಧಿಸೂಚನೆಯನ್ನು ಓದಿದಂತೆ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'അറിയിപ്പ് വായിച്ചതായി അടയാളപ്പെടുത്താൻ കഴിഞ്ഞില്ല.',
    'सूचना को पढ़ा हुआ चिह्नित नहीं किया जा सका।',
  ],
  'All notifications are already read.': [
    'All notifications are already read.',
    'அனைத்து அறிவிப்புகளும் ஏற்கனவே படிக்கப்பட்டுள்ளன.',
    'అన్ని నోటిఫికేషన్లు ఇప్పటికే చదవబడ్డాయి.',
    'ಎಲ್ಲಾ ಅಧಿಸೂಚನೆಗಳನ್ನು ಈಗಾಗಲೇ ಓದಲಾಗಿದೆ.',
    'എല്ലാ അറിയിപ്പുകളും ഇതിനകം വായിച്ചിട്ടുണ്ട്.',
    'सभी सूचनाएं पहले से पढ़ी जा चुकी हैं।',
  ],
  'All notifications marked as read.': [
    'All notifications marked as read.',
    'அனைத்து அறிவிப்புகளும் படித்ததாகக் குறிக்கப்பட்டன.',
    'అన్ని నోటిఫికేషన్లు చదివినట్లుగా గుర్తించబడ్డాయి.',
    'ಎಲ್ಲಾ ಅಧಿಸೂಚನೆಗಳನ್ನು ಓದಿದಂತೆ ಗುರುತಿಸಲಾಗಿದೆ.',
    'എല്ലാ അറിയിപ്പുകളും വായിച്ചതായി അടയാളപ്പെടുത്തി.',
    'सभी सूचनाओं को पढ़ा हुआ चिह्नित किया गया।',
  ],
  'Some notifications could not be marked as read.': [
    'Some notifications could not be marked as read.',
    'சில அறிவிப்புகளைப் படித்ததாகக் குறிக்க முடியவில்லை.',
    'కొన్ని నోటిఫికేషన్లను చదివినట్లుగా గుర్తించలేకపోయింది.',
    'ಕೆಲವು ಅಧಿಸೂಚನೆಗಳನ್ನು ಓದಿದಂತೆ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'ചില അറിയിപ്പുകൾ വായിച്ചതായി അടയാളപ്പെടുത്താൻ കഴിഞ്ഞില്ല.',
    'कुछ सूचनाओं को पढ़ा हुआ चिह्नित नहीं किया जा सका।',
  ],
  'Notification preferences saved successfully.': [
    'Notification preferences saved successfully.',
    'அறிவிப்பு விருப்பத்தேர்வுகள் வெற்றிகரமாகச் சேமிக்கப்பட்டன.',
    'నోటిఫికేషన్ ప్రాధాన్యతలు విజయవంతంగా సేవ్ చేయబడ్డాయి.',
    'ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
    'അറിയിപ്പ് മുൻഗണനകൾ വിജയകരമായി സംരക്ഷിച്ചു.',
    'सूचना प्राथमिकताएं सफलतापूर्वक सहेजी गईं।',
  ],
  'Unable to save notification preferences.': [
    'Unable to save notification preferences.',
    'அறிவிப்பு விருப்பத்தேர்வுகளைச் சேமிக்க முடியவில்லை.',
    'నోటిఫికేషన్ ప్రాధాన్యతలను సేవ్ చేయలేకపోయింది.',
    'ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'അറിയിപ്പ് മുൻഗണനകൾ സംരക്ഷിക്കാൻ കഴിഞ്ഞില്ല.',
    'सूचना प्राथमिकताएं सहेजी नहीं जा सकीं।',
  ],
  'Test notification sent successfully.': [
    'Test notification sent successfully.',
    'சோதனை அறிவிப்பு வெற்றிகரமாக அனுப்பப்பட்டது.',
    'పరీక్ష నోటిఫికేషన్ విజయవంతంగా పంపబడింది.',
    'ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ.',
    'പരീക്ഷണ അറിയിപ്പ് വിജയകരമായി അയച്ചു.',
    'परीक्षण सूचना सफलतापूर्वक भेजी गई।',
  ],
  'Unable to send test notification.': [
    'Unable to send test notification.',
    'சோதனை அறிவிப்பை அனுப்ப முடியவில்லை.',
    'పరీక్ష నోటిఫికేషన్‌ను పంపలేకపోయింది.',
    'ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಯನ್ನು ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    'പരീക്ഷണ അറിയിപ്പ് അയയ്ക്കാൻ കഴിഞ്ഞില്ല.',
    'परीक्षण सूचना नहीं भेजी जा सकी।',
  ],
}

const LANGUAGE_INDEX = {
  en: 0,
  ta: 1,
  te: 2,
  kn: 3,
  ml: 4,
  hi: 5,
}

const LOCALE_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

const DEFAULT_PREFERENCES = {
  email_notifications: true,
  sms_notifications: false,
  push_notifications: true,
  emergency_alerts: true,
  system_updates: true,
  request_status_updates: true,
}

const PREFERENCE_LABELS = {
  email_notifications: 'Email Notifications',
  sms_notifications: 'Sms Notifications',
  push_notifications: 'Push Notifications',
  emergency_alerts: 'Emergency Alerts',
  system_updates: 'System Updates',
  request_status_updates: 'Request Status Updates',
}

const FILTERS = [
  { id: 'all', label: 'All', icon: Bell },
  { id: 'unread', label: 'Unread', icon: BellRing },
  { id: 'read', label: 'Read', icon: CheckCheck },
  { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
  { id: 'shortage', label: 'Resource Shortages', icon: AlertTriangle },
  { id: 'warehouse', label: 'Warehouse Stock', icon: Package },
  { id: 'allocation', label: 'Allocation Updates', icon: Truck },
]

const TYPE_STYLES = {
  emergency: 'bg-rose-50 text-rose-700 border-rose-200',
  resource_shortage: 'bg-rose-50 text-rose-700 border-rose-200',
  out_of_stock: 'bg-rose-50 text-rose-700 border-rose-200',
  low_stock: 'bg-amber-50 text-amber-700 border-amber-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  allocation_success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  stock_replenished: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  system: 'bg-violet-50 text-violet-700 border-violet-200',
  general: 'bg-blue-50 text-blue-700 border-blue-200',
}

const TYPE_LABELS = {
  emergency: 'Emergency',
  resource_shortage: 'Resource Shortage',
  out_of_stock: 'Out of Stock',
  low_stock: 'Low Stock',
  warning: 'Warning',
  allocation_success: 'Allocation Update',
  stock_replenished: 'Stock Replenished',
  success: 'Success',
  system: 'System',
  general: 'General',
}

const TYPE_ICONS = {
  emergency: ShieldAlert,
  resource_shortage: AlertTriangle,
  out_of_stock: AlertCircle,
  low_stock: AlertCircle,
  warning: AlertTriangle,
  allocation_success: CheckCircle2,
  stock_replenished: CheckCircle2,
  success: CheckCircle2,
  system: Settings,
  general: Info,
}

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function unwrapResponse(response) {
  let result = response

  if (result && !Array.isArray(result) && result.data !== undefined) {
    result = result.data
  }

  return result
}

function normalizeNotifications(response) {
  let result = unwrapResponse(response)

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(result)) {
      return result
    }

    if (!result || typeof result !== 'object') {
      return []
    }

    if (Array.isArray(result.notifications)) return result.notifications
    if (Array.isArray(result.items)) return result.items
    if (Array.isArray(result.results)) return result.results
    if (Array.isArray(result.data)) return result.data

    if (result.notifications && typeof result.notifications === 'object') {
      result = result.notifications
      continue
    }

    if (result.data && typeof result.data === 'object') {
      result = result.data
      continue
    }

    break
  }

  console.warn('Unexpected notifications API response:', response)
  return []
}

function getType(notification) {
  return String(
    notification?.notification_type ||
    notification?.type ||
    'general'
  ).toLowerCase()
}

function getTitle(notification) {
  return notification?.title || 'Notification'
}

function getMessage(notification) {
  return notification?.message || 'No additional information available.'
}

function getDate(notification) {
  return (
    notification?.created_at ||
    notification?.timestamp ||
    notification?.date ||
    null
  )
}

function isRead(notification) {
  return Boolean(notification?.is_read)
}

function formatDate(value, language, tr) {
  if (!value) return tr('Date unavailable')

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return tr('Date unavailable')
  }

  return date.toLocaleString(LOCALE_MAP[language] || 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function relativeTime(value, language, tr) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000)

  if (minutes < 1) return tr('Just now')

  if (minutes < 60) {
    return `${minutes} ${tr('minutes ago')}`
  }

  const hours = Math.floor(minutes / 60)

  if (hours < 24) {
    return `${hours} ${tr('hours ago')}`
  }

  const days = Math.floor(hours / 24)

  if (days < 7) {
    return `${days} ${tr('days ago')}`
  }

  return formatDate(value, language, tr)
}

function isShortage(type) {
  return ['resource_shortage', 'shortage'].includes(type)
}

function isWarehouse(type) {
  return [
    'low_stock',
    'out_of_stock',
    'stock_replenished',
    'warehouse',
  ].includes(type)
}

function isAllocation(type) {
  return ['allocation_success', 'allocation'].includes(type)
}

function normalizePreferences(response) {
  const result = unwrapResponse(response)

  return {
    ...DEFAULT_PREFERENCES,
    ...(result?.preferences || result || {}),
  }
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function Notifications() {
  const { language } = useLanguage()

  const langIndex = LANGUAGE_INDEX[language] ?? 0

  const tr = useCallback(
    (key) => {
      return TRANSLATIONS[key]?.[langIndex] || TRANSLATIONS[key]?.[0] || key
    },
    [langIndex]
  )

  const [notifications, setNotifications] = useState([])
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)

  const [loading, setLoading] = useState(true)
  const [savingPreferences, setSavingPreferences] = useState(false)
  const [markingAllRead, setMarkingAllRead] = useState(false)
  const [sendingTest, setSendingTest] = useState(false)

  const [activeTab, setActiveTab] = useState('inbox')
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const [selectedNotification, setSelectedNotification] = useState(null)

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const showSuccess = (message) => {
    setSuccessMessage(message)

    window.setTimeout(() => {
      setSuccessMessage('')
    }, 3000)
  }

  // --------------------------------------------------
  // LOAD NOTIFICATIONS
  // --------------------------------------------------

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await notificationService.getAll()

      console.log('Notifications API response:', response)

      const notificationList = normalizeNotifications(response)

      console.log('Notifications loaded:', notificationList)

      setNotifications(notificationList)
    } catch (err) {
      console.error('Notification loading error:', err)

      setError(
        err?.response?.data?.detail ||
        tr('Unable to load notifications.')
      )
    } finally {
      setLoading(false)
    }
  }, [tr])

  // --------------------------------------------------
  // LOAD PREFERENCES
  // --------------------------------------------------

  const loadPreferences = useCallback(async () => {
    try {
      const response = await notificationService.getPreferences()

      setPreferences(normalizePreferences(response))
    } catch (err) {
      console.error('Preference loading error:', err)
      setPreferences(DEFAULT_PREFERENCES)
    }
  }, [])

  useEffect(() => {
    loadNotifications()
    loadPreferences()
  }, [loadNotifications, loadPreferences])

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(() => {
    const unread = notifications.filter((item) => !isRead(item)).length

    return {
      total: notifications.length,
      unread,
      read: notifications.length - unread,
      emergency: notifications.filter(
        (item) => getType(item) === 'emergency'
      ).length,
      shortages: notifications.filter(
        (item) => isShortage(getType(item))
      ).length,
      warehouse: notifications.filter(
        (item) => isWarehouse(getType(item))
      ).length,
      allocations: notifications.filter(
        (item) => isAllocation(getType(item))
      ).length,
    }
  }, [notifications])

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredNotifications = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return notifications.filter((item) => {
      const type = getType(item)

      const matchesSearch =
        getTitle(item).toLowerCase().includes(search) ||
        getMessage(item).toLowerCase().includes(search) ||
        type.includes(search)

      let matchesFilter = true

      switch (activeFilter) {
        case 'unread':
          matchesFilter = !isRead(item)
          break

        case 'read':
          matchesFilter = isRead(item)
          break

        case 'emergency':
          matchesFilter = type === 'emergency'
          break

        case 'shortage':
          matchesFilter = isShortage(type)
          break

        case 'warehouse':
          matchesFilter = isWarehouse(type)
          break

        case 'allocation':
          matchesFilter = isAllocation(type)
          break

        default:
          matchesFilter = true
      }

      return matchesSearch && matchesFilter
    })
  }, [notifications, activeFilter, searchTerm])

  // --------------------------------------------------
  // MARK ONE NOTIFICATION AS READ
  // --------------------------------------------------

  const handleMarkRead = async (notification) => {
    if (!notification?.id || isRead(notification)) return

    try {
      await notificationService.markRead(notification.id)

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      )

      setSelectedNotification((previous) =>
        previous?.id === notification.id
          ? { ...previous, is_read: true }
          : previous
      )
    } catch (err) {
      console.error(err)
      setError(tr('Unable to mark notification as read.'))
    }
  }

  // --------------------------------------------------
  // MARK ALL AS READ
  // --------------------------------------------------

  const handleMarkAllRead = async () => {
    const unreadItems = notifications.filter((item) => !isRead(item))

    if (!unreadItems.length) {
      showSuccess(tr('All notifications are already read.'))
      return
    }

    try {
      setMarkingAllRead(true)
      setError('')

      const results = await Promise.allSettled(
        unreadItems.map((item) =>
          notificationService.markRead(item.id)
        )
      )

      const successfulIds = new Set(
        unreadItems
          .filter((item, index) => results[index].status === 'fulfilled')
          .map((item) => item.id)
      )

      setNotifications((previous) =>
        previous.map((item) =>
          successfulIds.has(item.id)
            ? { ...item, is_read: true }
            : item
        )
      )

      if (successfulIds.size === unreadItems.length) {
        showSuccess(tr('All notifications marked as read.'))
      } else {
        setError(tr('Some notifications could not be marked as read.'))
      }
    } finally {
      setMarkingAllRead(false)
    }
  }

  // --------------------------------------------------
  // PREFERENCE TOGGLE
  // --------------------------------------------------

  const handlePreferenceChange = (key) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }))
  }

  // --------------------------------------------------
  // SAVE PREFERENCES
  // --------------------------------------------------

  const handleSavePreferences = async () => {
    try {
      setSavingPreferences(true)
      setError('')

      await notificationService.updatePreferences(preferences)

      showSuccess(tr('Notification preferences saved successfully.'))
    } catch (err) {
      console.error(err)

      setError(
        err?.response?.data?.detail ||
        tr('Unable to save notification preferences.')
      )
    } finally {
      setSavingPreferences(false)
    }
  }

  // --------------------------------------------------
  // RESET PREFERENCES
  // --------------------------------------------------

  const handleResetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES)
  }

  // --------------------------------------------------
  // TEST ALERT
  // --------------------------------------------------

  const handleTestAlert = async () => {
    try {
      setSendingTest(true)
      setError('')

      await api.post('/api/notifications/test')

      await loadNotifications()

      showSuccess(tr('Test notification sent successfully.'))
    } catch (err) {
      console.error('Test alert error:', err)

      setError(
        err?.response?.data?.detail ||
        tr('Unable to send test notification.')
      )
    } finally {
      setSendingTest(false)
    }
  }

  // --------------------------------------------------
  // OPEN NOTIFICATION
  // --------------------------------------------------

  const handleOpenNotification = async (notification) => {
    setSelectedNotification(notification)

    if (!isRead(notification)) {
      await handleMarkRead(notification)
    }
  }

  // --------------------------------------------------
  // RENDER NOTIFICATION
  // --------------------------------------------------

  const renderNotification = (notification) => {
    const type = getType(notification)
    const Icon = TYPE_ICONS[type] || Info
    const style = TYPE_STYLES[type] || TYPE_STYLES.general
    const read = isRead(notification)

    const typeLabel = TYPE_LABELS[type] || 'General'

    return (
      <div
        key={notification.id}
        onClick={() => handleOpenNotification(notification)}
        className={`cursor-pointer rounded-xl border p-4 transition hover:shadow-md ${
          read
            ? 'border-slate-200 bg-white'
            : 'border-blue-200 bg-blue-50/40'
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.split(' ')[0]}`}
          >
            <Icon size={21} className={style.split(' ')[1]} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
              >
                {tr(typeLabel)}
              </span>

              {!read && (
                <span className="h-2 w-2 rounded-full bg-blue-600" />
              )}
            </div>

            <h3 className="text-sm font-bold text-slate-900">
              {getTitle(notification)}
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              {getMessage(notification)}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock size={13} />
                {relativeTime(getDate(notification), language, tr)}
              </span>

              <span>
                {formatDate(getDate(notification), language, tr)}
              </span>
            </div>
          </div>

          {!read && (
            <button
              type="button"
              title={tr('Mark as read')}
              aria-label={tr('Mark as read')}
              onClick={(event) => {
                event.stopPropagation()
                handleMarkRead(notification)
              }}
              className="rounded-lg p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <Check size={17} />
            </button>
          )}
        </div>
      </div>
    )
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Bell size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {tr('Notifications')}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {tr('Emergency alerts, resource updates and relief operations.')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadNotifications}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              {tr('Refresh')}
            </button>

            <button
              onClick={handleTestAlert}
              disabled={sendingTest}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <BellRing size={16} />
              {sendingTest ? tr('Sending...') : tr('Test Alert')}
            </button>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="mr-2 inline" size={17} />
            {successMessage}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>
              <AlertCircle className="mr-2 inline" size={17} />
              {error}
            </span>

            <button
              onClick={() => setError('')}
              aria-label={tr('Close')}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title={tr('Total Notifications')}
            value={stats.total}
            icon={Bell}
          />

          <StatCard
            title={tr('Unread Notifications')}
            value={stats.unread}
            icon={BellRing}
          />

          <StatCard
            title={tr('Emergency Alerts')}
            value={stats.emergency}
            icon={ShieldAlert}
          />

          <StatCard
            title={tr('Resource Shortages')}
            value={stats.shortages}
            icon={Package}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title={tr('Warehouse Stock Alerts')}
            value={stats.warehouse}
            icon={Package}
          />

          <StatCard
            title={tr('Allocation Updates')}
            value={stats.allocations}
            icon={Truck}
          />

          <StatCard
            title={tr('Read Notifications')}
            value={stats.read}
            icon={CheckCheck}
          />
        </div>

        {/* TABS */}

        <div className="flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('inbox')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === 'inbox'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500'
            }`}
          >
            <Bell size={16} className="mr-2 inline" />
            {tr('Inbox')}
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === 'preferences'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500'
            }`}
          >
            <Settings size={16} className="mr-2 inline" />
            {tr('Preferences')}
          </button>
        </div>

        {/* INBOX */}

        {activeTab === 'inbox' && (
          <div className="space-y-5">

            {/* SEARCH AND MARK ALL */}

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
              <div className="relative w-full md:max-w-md">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={tr('Search notifications...')}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
                />
              </div>

              <button
                onClick={handleMarkAllRead}
                disabled={markingAllRead || stats.unread === 0}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 disabled:opacity-50"
              >
                <CheckCheck size={16} className="mr-2 inline" />
                {markingAllRead
                  ? tr('Updating...')
                  : tr('Mark All as Read')}
              </button>
            </div>

            {/* FILTERS */}

            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => {
                const Icon = filter.icon

                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${
                      activeFilter === filter.id
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
                    }`}
                  >
                    <Icon size={15} />
                    {tr(filter.label)}
                  </button>
                )
              })}
            </div>

            {/* INBOX TITLE */}

            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">
                {tr('Notification Inbox')}
              </h2>

              <span className="text-sm text-slate-500">
                {filteredNotifications.length} {tr('result(s)')}
              </span>
            </div>

            {/* LOADING */}

            {loading ? (
              <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-blue-600"
                />

                <p className="mt-3 text-sm text-slate-500">
                  {tr('Loading notifications...')}
                </p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              /* EMPTY STATE */

              <div className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center">
                <Bell size={32} className="mx-auto text-slate-300" />

                <h3 className="mt-4 font-semibold text-slate-800">
                  {tr('No notifications found')}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {tr('No notifications match the selected filter.')}
                </p>

                <button
                  onClick={() => {
                    setActiveFilter('all')
                    setSearchTerm('')
                  }}
                  className="mt-4 text-sm font-semibold text-blue-600"
                >
                  {tr('Clear filters')}
                </button>
              </div>
            ) : (
              /* NOTIFICATION LIST */

              <div className="space-y-3">
                {filteredNotifications.map(renderNotification)}
              </div>
            )}
          </div>
        )}

        {/* PREFERENCES */}

        {activeTab === 'preferences' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <h2 className="text-lg font-bold text-slate-900">
              {tr('Notification Preferences')}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {tr('Manage your notification settings.')}
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {Object.entries(DEFAULT_PREFERENCES).map(([key]) => {
                const label = PREFERENCE_LABELS[key]

                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-4 py-5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {tr(label)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {tr('Manage')} {tr(label).toLowerCase()} {tr('preferences.')}
                      </p>
                    </div>

                    <button
                      role="switch"
                      aria-label={tr(label)}
                      aria-checked={Boolean(preferences[key])}
                      onClick={() => handlePreferenceChange(key)}
                      className={`relative h-6 w-11 rounded-full transition ${
                        preferences[key] ? 'bg-blue-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                          preferences[key] ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                )
              })}
            </div>

            {/* SAVE AND RESET */}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                onClick={handleResetPreferences}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                {tr('Reset')}
              </button>

              <button
                onClick={handleSavePreferences}
                disabled={savingPreferences}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {savingPreferences
                  ? tr('Saving...')
                  : tr('Save Preferences')}
              </button>
            </div>

            {/* DELIVERY INFORMATION */}

            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-800">
              {tr(
                'Email, SMS and push delivery require their respective providers to be configured separately.'
              )}
            </div>
          </div>
        )}
      </div>

      {/* NOTIFICATION DETAILS MODAL */}

      {selectedNotification && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setSelectedNotification(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    TYPE_STYLES[getType(selectedNotification)] ||
                    TYPE_STYLES.general
                  }`}
                >
                  {tr(
                    TYPE_LABELS[getType(selectedNotification)] || 'General'
                  )}
                </span>

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {getTitle(selectedNotification)}
                </h2>
              </div>

              <button
                onClick={() => setSelectedNotification(null)}
                aria-label={tr('Close')}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {getMessage(selectedNotification)}
              </p>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              <Clock size={14} className="mr-1 inline" />
              {formatDate(
                getDate(selectedNotification),
                language,
                tr
              )}
            </p>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedNotification(null)}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {tr('Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}