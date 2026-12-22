
import api from '../services/api'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react'

const LanguageContext = createContext(null)

// --------------------------------------------------
// SUPPORTED LANGUAGES
// --------------------------------------------------

export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
]

// --------------------------------------------------
// TRANSLATION DICTIONARY
// Fixed interface labels are translated locally.
// --------------------------------------------------

const translations = {
  en: {
    dashboard: 'Dashboard',
    emergencyAnalyzer: 'Emergency Analyzer',
    warehouses: 'Warehouses',
    resourceAllocation: 'Resource Allocation',
    missingPersons: 'Missing Persons',
    volunteers: 'Volunteers',
    notifications: 'Notifications',
    activityHistory: 'Activity History',
    profile: 'My Profile',
    logout: 'Logout',
    settings: 'Settings',
    search: 'Search',
    welcome: 'Welcome',
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    submit: 'Submit',
    update: 'Update',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    close: 'Close',
    refresh: 'Refresh',
    language: 'Language',
    selectLanguage: 'Select Language',
    totalEmergencies: 'Total Emergencies',
    activeEmergencies: 'Active Emergencies',
    totalWarehouses: 'Total Warehouses',
    resourcesAvailable: 'Resources Available',
    recentActivity: 'Recent Activity',
    quickActions: 'Quick Actions',
    emergencyManagement: 'Emergency Management',
    resourceManagement: 'Resource Management',
    sosRequests: 'SOS Requests',
  },

  ta: {
    dashboard: 'டாஷ்போர்டு',
    emergencyAnalyzer: 'அவசரநிலை பகுப்பாய்வு',
    warehouses: 'கிடங்குகள்',
    resourceAllocation: 'வள ஒதுக்கீடு',
    missingPersons: 'காணாமல் போனவர்கள்',
    volunteers: 'தன்னார்வலர்கள்',
    notifications: 'அறிவிப்புகள்',
    activityHistory: 'செயல்பாட்டு வரலாறு',
    profile: 'எனது சுயவிவரம்',
    logout: 'வெளியேறு',
    settings: 'அமைப்புகள்',
    search: 'தேடல்',
    welcome: 'வரவேற்கிறோம்',
    loading: 'ஏற்றப்படுகிறது...',
    save: 'சேமி',
    cancel: 'ரத்து செய்',
    submit: 'சமர்ப்பி',
    update: 'புதுப்பி',
    delete: 'நீக்கு',
    edit: 'திருத்து',
    view: 'பார்',
    close: 'மூடு',
    refresh: 'புதுப்பி',
    language: 'மொழி',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    totalEmergencies: 'மொத்த அவசரநிலைகள்',
    activeEmergencies: 'செயலில் உள்ள அவசரநிலைகள்',
    totalWarehouses: 'மொத்த கிடங்குகள்',
    resourcesAvailable: 'கிடைக்கும் வளங்கள்',
    recentActivity: 'சமீபத்திய செயல்பாடுகள்',
    quickActions: 'விரைவான செயல்கள்',
    emergencyManagement: 'அவசரநிலை மேலாண்மை',
    resourceManagement: 'வள மேலாண்மை',
    sosRequests: 'அவசர உதவி கோரிக்கைகள்',
  },

  te: {
    dashboard: 'డాష్‌బోర్డ్',
    emergencyAnalyzer: 'అత్యవసర పరిస్థితుల విశ్లేషణ',
    warehouses: 'గిడ్డంగులు',
    resourceAllocation: 'వనరుల కేటాయింపు',
    missingPersons: 'కనిపించని వ్యక్తులు',
    volunteers: 'స్వచ్ఛంద సేవకులు',
    notifications: 'నోటిఫికేషన్‌లు',
    activityHistory: 'కార్యకలాపాల చరిత్ర',
    profile: 'నా ప్రొఫైల్',
    logout: 'లాగ్ అవుట్',
    settings: 'సెట్టింగ్‌లు',
    search: 'వెతకండి',
    welcome: 'స్వాగతం',
    loading: 'లోడ్ అవుతోంది...',
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    submit: 'సమర్పించండి',
    update: 'నవీకరించండి',
    delete: 'తొలగించండి',
    edit: 'సవరించండి',
    view: 'చూడండి',
    close: 'మూసివేయండి',
    refresh: 'రిఫ్రెష్ చేయండి',
    language: 'భాష',
    selectLanguage: 'భాషను ఎంచుకోండి',
    totalEmergencies: 'మొత్తం అత్యవసర పరిస్థితులు',
    activeEmergencies: 'ప్రస్తుతం ఉన్న అత్యవసర పరిస్థితులు',
    totalWarehouses: 'మొత్తం గిడ్డంగులు',
    resourcesAvailable: 'అందుబాటులో ఉన్న వనరులు',
    recentActivity: 'ఇటీవలి కార్యకలాపాలు',
    quickActions: 'త్వరిత చర్యలు',
    emergencyManagement: 'అత్యవసర నిర్వహణ',
    resourceManagement: 'వనరుల నిర్వహణ',
    sosRequests: 'అత్యవసర సహాయ అభ్యర్థనలు',
  },

  kn: {
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    emergencyAnalyzer: 'ತುರ್ತು ಪರಿಸ್ಥಿತಿ ವಿಶ್ಲೇಷಣೆ',
    warehouses: 'ಗೋದಾಮುಗಳು',
    resourceAllocation: 'ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ',
    missingPersons: 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿಗಳು',
    volunteers: 'ಸ್ವಯಂಸೇವಕರು',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    activityHistory: 'ಚಟುವಟಿಕೆ ಇತಿಹಾಸ',
    profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    logout: 'ಲಾಗ್ ಔಟ್',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    search: 'ಹುಡುಕಿ',
    welcome: 'ಸ್ವಾಗತ',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    submit: 'ಸಲ್ಲಿಸಿ',
    update: 'ನವೀಕರಿಸಿ',
    delete: 'ಅಳಿಸಿ',
    edit: 'ಸಂಪಾದಿಸಿ',
    view: 'ವೀಕ್ಷಿಸಿ',
    close: 'ಮುಚ್ಚಿ',
    refresh: 'ರಿಫ್ರೆಶ್ ಮಾಡಿ',
    language: 'ಭಾಷೆ',
    selectLanguage: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    totalEmergencies: 'ಒಟ್ಟು ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳು',
    activeEmergencies: 'ಸಕ್ರಿಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳು',
    totalWarehouses: 'ಒಟ್ಟು ಗೋದಾಮುಗಳು',
    resourcesAvailable: 'ಲಭ್ಯವಿರುವ ಸಂಪನ್ಮೂಲಗಳು',
    recentActivity: 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆಗಳು',
    quickActions: 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು',
    emergencyManagement: 'ತುರ್ತು ನಿರ್ವಹಣೆ',
    resourceManagement: 'ಸಂಪನ್ಮೂಲ ನಿರ್ವಹಣೆ',
    sosRequests: 'ತುರ್ತು ಸಹಾಯ ವಿನಂತಿಗಳು',
  },

  ml: {
    dashboard: 'ഡാഷ്ബോർഡ്',
    emergencyAnalyzer: 'അടിയന്തര സാഹചര്യം വിശകലനം',
    warehouses: 'വെയർഹൗസുകൾ',
    resourceAllocation: 'വിഭവങ്ങളുടെ വിതരണം',
    missingPersons: 'കാണാതായ വ്യക്തികൾ',
    volunteers: 'സന്നദ്ധപ്രവർത്തകർ',
    notifications: 'അറിയിപ്പുകൾ',
    activityHistory: 'പ്രവർത്തന ചരിത്രം',
    profile: 'എന്റെ പ്രൊഫൈൽ',
    logout: 'ലോഗ് ഔട്ട്',
    settings: 'ക്രമീകരണങ്ങൾ',
    search: 'തിരയുക',
    welcome: 'സ്വാഗതം',
    loading: 'ലോഡ് ചെയ്യുന്നു...',
    save: 'സേവ് ചെയ്യുക',
    cancel: 'റദ്ദാക്കുക',
    submit: 'സമർപ്പിക്കുക',
    update: 'പുതുക്കുക',
    delete: 'നീക്കം ചെയ്യുക',
    edit: 'തിരുത്തുക',
    view: 'കാണുക',
    close: 'അടയ്ക്കുക',
    refresh: 'പുതുക്കുക',
    language: 'ഭാഷ',
    selectLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
    totalEmergencies: 'ആകെ അടിയന്തര സാഹചര്യങ്ങൾ',
    activeEmergencies: 'നിലവിലുള്ള അടിയന്തര സാഹചര്യങ്ങൾ',
    totalWarehouses: 'ആകെ വെയർഹൗസുകൾ',
    resourcesAvailable: 'ലഭ്യമായ വിഭവങ്ങൾ',
    recentActivity: 'സമീപകാല പ്രവർത്തനങ്ങൾ',
    quickActions: 'ദ്രുത പ്രവർത്തനങ്ങൾ',
    emergencyManagement: 'അടിയന്തര സാഹചര്യം നിയന്ത്രണം',
    resourceManagement: 'വിഭവ നിയന്ത്രണം',
    sosRequests: 'അടിയന്തര സഹായ അഭ്യർത്ഥനകൾ',
  },

  hi: {
    dashboard: 'डैशबोर्ड',
    emergencyAnalyzer: 'आपातकालीन विश्लेषण',
    warehouses: 'गोदाम',
    resourceAllocation: 'संसाधन आवंटन',
    missingPersons: 'लापता व्यक्ति',
    volunteers: 'स्वयंसेवक',
    notifications: 'सूचनाएं',
    activityHistory: 'गतिविधि इतिहास',
    profile: 'मेरी प्रोफ़ाइल',
    logout: 'लॉग आउट',
    settings: 'सेटिंग्स',
    search: 'खोजें',
    welcome: 'स्वागत है',
    loading: 'लोड हो रहा है...',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    submit: 'जमा करें',
    update: 'अपडेट करें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    view: 'देखें',
    close: 'बंद करें',
    refresh: 'रीफ्रेश करें',
    language: 'भाषा',
    selectLanguage: 'भाषा चुनें',
    totalEmergencies: 'कुल आपातकालीन स्थितियां',
    activeEmergencies: 'सक्रिय आपातकालीन स्थितियां',
    totalWarehouses: 'कुल गोदाम',
    resourcesAvailable: 'उपलब्ध संसाधन',
    recentActivity: 'हाल की गतिविधियां',
    quickActions: 'त्वरित कार्य',
    emergencyManagement: 'आपातकालीन प्रबंधन',
    resourceManagement: 'संसाधन प्रबंधन',
    sosRequests: 'आपातकालीन सहायता अनुरोध',
  },
}

// --------------------------------------------------
// LANGUAGE PROVIDER
// --------------------------------------------------

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const savedLanguage = localStorage.getItem('resqai_language')

    return LANGUAGES.some((item) => item.code === savedLanguage)
      ? savedLanguage
      : 'en'
  })

  // Change application language
  const setLanguage = useCallback((newLanguage) => {
    const isSupported = LANGUAGES.some(
      (item) => item.code === newLanguage
    )

    if (!isSupported) return

    setLanguageState(newLanguage)

    localStorage.setItem(
      'resqai_language',
      newLanguage
    )
  }, [])

  // Translate fixed interface labels
  const t = useCallback((key) => {
    return (
      translations[language]?.[key] ||
      translations.en[key] ||
      key
    )
  }, [language])

  // Cache dynamic translations
  const translationCache = useMemo(() => new Map(), [])

  // Translate dynamic English content using backend translation API
  const translateText = useCallback(async (text) => {
    if (!text || typeof text !== 'string') {
      return text
    }

    if (language === 'en') {
      return text
    }

    const cacheKey = `${language}:${text}`

    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)
    }

    try {
      const response = await api.post(
        '/api/translation/translate',
        {
          text,
          target_language: language,
        }
      )

      const data = response.data

      const translatedText = data.translated_text || text

      translationCache.set(
        cacheKey,
        translatedText
      )

      return translatedText
    } catch (error) {
      console.error('Dynamic translation error:', error)

      return text
    }
  }, [language, translationCache])

  const value = useMemo(() => ({
    language,
    setLanguage,
    languages: LANGUAGES,
    t,
    translateText,
  }), [
    language,
    setLanguage,
    t,
    translateText,
  ])

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

// --------------------------------------------------
// CUSTOM HOOK
// --------------------------------------------------

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider'
    )
  }

  return context
}
