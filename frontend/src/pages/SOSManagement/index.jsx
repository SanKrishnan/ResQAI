import { useCallback, useEffect, useState } from 'react'

import {
  Siren,
  RefreshCw,
  MapPin,
  Phone,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader,
  ExternalLink,
  Brain,
  ShieldAlert,
  Droplets,
  Package,
  Activity,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Truck,
  PackageCheck,
  Send,
} from 'lucide-react'

import api, { extractApiErrorMessage } from '../../services/api'
import { toast } from '../../utils/toast'
import { useLanguage } from '../../context/LanguageContext'


// --------------------------------------------------
// LANGUAGE TRANSLATION COMPONENT
// --------------------------------------------------

// --------------------------------------------------
// FAST LOCAL UI TRANSLATIONS
// No backend API calls while rendering the page.
// --------------------------------------------------

const SOS_TRANSLATIONS = {
  en: {},
  ta: {
    'SOS Management': 'SOS மேலாண்மை',
    'Review and manage citizen emergency requests.': 'குடிமக்களின் அவசர கோரிக்கைகளை மதிப்பாய்வு செய்து நிர்வகிக்கவும்.',
    'Refresh': 'புதுப்பிக்கவும்',
    'Total Requests': 'மொத்த கோரிக்கைகள்',
    'Pending': 'நிலுவையில்',
    'Accepted': 'ஏற்கப்பட்டது',
    'Rejected': 'நிராகரிக்கப்பட்டது',
    'All Requests': 'அனைத்து கோரிக்கைகளும்',
    'Loading SOS requests...': 'SOS கோரிக்கைகள் ஏற்றப்படுகின்றன...',
    'No SOS requests found': 'SOS கோரிக்கைகள் எதுவும் இல்லை',
    'There are no requests in this category.': 'இந்தப் பிரிவில் கோரிக்கைகள் இல்லை.',
    'Request ID:': 'கோரிக்கை எண்:',
    'people affected': 'பாதிக்கப்பட்டவர்கள்',
    'View Location': 'இடத்தைக் காண்க',
    'Accept': 'ஏற்கவும்',
    'Reject': 'நிராகரிக்கவும்',
    'AI Emergency Prediction': 'AI அவசரநிலை கணிப்பு',
    'Severity Level': 'தீவிர நிலை',
    'Severity Score': 'தீவிர மதிப்பெண்',
    'Escalation Risk': 'ஆபத்து அதிகரிப்பு',
    'Estimated Response Time Target': 'மதிப்பிடப்பட்ட பதில் நேரம்',
    'Estimated Resource Requirements': 'மதிப்பிடப்பட்ட வளத் தேவைகள்',
    'Food Kits': 'உணவுப் பொதிகள்',
    'Drinking Water': 'குடிநீர்',
    'Medical Kits': 'மருத்துவப் பொதிகள்',
    'Identified Risk Factors': 'கண்டறியப்பட்ட ஆபத்து காரணிகள்',
    'Recommended Emergency Actions': 'பரிந்துரைக்கப்பட்ட அவசர நடவடிக்கைகள்',
    'Prediction Basis': 'கணிப்பின் அடிப்படை',
    'Resource Allocation & Delivery': 'வள ஒதுக்கீடு மற்றும் விநியோகம்',
    'Resource Recommendations': 'வளப் பரிந்துரைகள்',
    'Delivery Tracking': 'விநியோகக் கண்காணிப்பு',
    'Delivery Summary': 'விநியோகச் சுருக்கம்',
    'Create Delivery': 'விநியோகத்தை உருவாக்கவும்',
    'Dispatch Resource': 'வளத்தை அனுப்பவும்',
    'Mark In Transit': 'போக்குவரத்தில் எனக் குறிக்கவும்',
    'Mark Delivered': 'வழங்கப்பட்டது எனக் குறிக்கவும்',
    'Delivery Completed': 'விநியோகம் முடிந்தது',
    'Total Deliveries': 'மொத்த விநியோகங்கள்',
    'In Transit': 'போக்குவரத்தில்',
    'Delivered': 'வழங்கப்பட்டது',
    'Quantity:': 'அளவு:',
    'Distance:': 'தூரம்:',
    'Warehouse ID:': 'கிடங்கு எண்:',
    'Delivery Person': 'விநியோக நபர்',
    'Vehicle Number': 'வாகன எண்',
    'Receiver': 'பெறுநர்',
    'Last Updated': 'கடைசியாகப் புதுப்பிக்கப்பட்டது',
    'Not assigned': 'ஒதுக்கப்படவில்லை',
    'Not received yet': 'இன்னும் பெறப்படவில்லை',
    'Not available': 'கிடைக்கவில்லை',
    'minutes': 'நிமிடங்கள்',
    'Rule-based emergency intelligence analysis': 'விதிமுறை அடிப்படையிலான அவசரநிலை பகுப்பாய்வு',
    'No risk factors available.': 'ஆபத்து காரணிகள் எதுவும் இல்லை.',
    'No recommended actions available.': 'பரிந்துரைக்கப்பட்ட நடவடிக்கைகள் இல்லை.',
    'No resource recommendations found.': 'வளப் பரிந்துரைகள் எதுவும் இல்லை.',
    'Loading resource and delivery information...': 'வள மற்றும் விநியோக விவரங்கள் ஏற்றப்படுகின்றன...',
    'Generate recommendations through the resource allocation workflow first.': 'முதலில் வள ஒதுக்கீட்டு செயல்முறையில் பரிந்துரைகளை உருவாக்கவும்.',
    'These are planning estimates, not verified operational requirements or guaranteed response times. Confirm recommendations with emergency responders before acting.':
      'இவை திட்டமிடலுக்கான மதிப்பீடுகள் மட்டுமே. உறுதிப்படுத்தப்பட்ட செயல்பாட்டுத் தேவைகளோ உத்தரவாதமான பதில் நேரங்களோ அல்ல. நடவடிக்கை எடுப்பதற்கு முன் அவசரநிலைப் பணியாளர்களுடன் உறுதிப்படுத்தவும்.',
    'Generated:': 'உருவாக்கப்பட்டது:',
    'Hide AI Prediction': 'AI கணிப்பை மறைக்கவும்',
    'View AI Prediction': 'AI கணிப்பைக் காண்க',
    'Hide Delivery Tracking': 'விநியோகக் கண்காணிப்பை மறைக்கவும்',
    'Resource & Delivery Tracking': 'வள மற்றும் விநியோகக் கண்காணிப்பு',
    'Ready / Dispatched': 'தயார் / அனுப்பப்பட்டது',
  },
  hi: {
    'SOS Management': 'SOS प्रबंधन',
    'Review and manage citizen emergency requests.': 'नागरिकों के आपातकालीन अनुरोधों की समीक्षा और प्रबंधन करें।',
    'Refresh': 'रीफ़्रेश करें',
    'Total Requests': 'कुल अनुरोध',
    'Pending': 'लंबित',
    'Accepted': 'स्वीकृत',
    'Rejected': 'अस्वीकृत',
    'All Requests': 'सभी अनुरोध',
    'Loading SOS requests...': 'SOS अनुरोध लोड हो रहे हैं...',
    'No SOS requests found': 'कोई SOS अनुरोध नहीं मिला',
    'View Location': 'स्थान देखें',
    'Accept': 'स्वीकार करें',
    'Reject': 'अस्वीकार करें',
    'AI Emergency Prediction': 'AI आपातकालीन पूर्वानुमान',
    'Severity Level': 'गंभीरता स्तर',
    'Severity Score': 'गंभीरता स्कोर',
    'Escalation Risk': 'जोखिम बढ़ने की संभावना',
    'Food Kits': 'खाद्य किट',
    'Drinking Water': 'पीने का पानी',
    'Medical Kits': 'चिकित्सा किट',
    'Resource Allocation & Delivery': 'संसाधन आवंटन और वितरण',
    'Resource Recommendations': 'संसाधन सुझाव',
    'Delivery Tracking': 'वितरण ट्रैकिंग',
    'Delivery Summary': 'वितरण सारांश',
    'Create Delivery': 'वितरण बनाएँ',
    'Dispatch Resource': 'संसाधन भेजें',
    'Mark In Transit': 'रास्ते में चिह्नित करें',
    'Mark Delivered': 'वितरित चिह्नित करें',
    'Delivery Completed': 'वितरण पूरा हुआ',
    'Total Deliveries': 'कुल वितरण',
    'Delivered': 'वितरित',
    'In Transit': 'रास्ते में',
    'Quantity:': 'मात्रा:',
    'Distance:': 'दूरी:',
    'Not assigned': 'आवंटित नहीं',
    'Not available': 'उपलब्ध नहीं',
    'minutes': 'मिनट',
    'Generated:': 'बनाया गया:',
  },
  te: {
    'SOS Management': 'SOS నిర్వహణ',
    'Review and manage citizen emergency requests.': 'పౌరుల అత్యవసర అభ్యర్థనలను సమీక్షించి నిర్వహించండి.',
    'Refresh': 'రిఫ్రెష్ చేయండి',
    'Total Requests': 'మొత్తం అభ్యర్థనలు',
    'Pending': 'పెండింగ్‌లో ఉంది',
    'Accepted': 'ఆమోదించబడింది',
    'Rejected': 'తిరస్కరించబడింది',
    'All Requests': 'అన్ని అభ్యర్థనలు',
    'Loading SOS requests...': 'SOS అభ్యర్థనలు లోడ్ అవుతున్నాయి...',
    'No SOS requests found': 'SOS అభ్యర్థనలు కనుగొనబడలేదు',
    'View Location': 'స్థానాన్ని చూడండి',
    'Accept': 'ఆమోదించండి',
    'Reject': 'తిరస్కరించండి',
    'AI Emergency Prediction': 'AI అత్యవసర అంచనా',
    'Severity Level': 'తీవ్రత స్థాయి',
    'Severity Score': 'తీవ్రత స్కోర్',
    'Food Kits': 'ఆహార కిట్లు',
    'Drinking Water': 'తాగునీరు',
    'Medical Kits': 'వైద్య కిట్లు',
    'Resource Allocation & Delivery': 'వనరుల కేటాయింపు మరియు పంపిణీ',
    'Resource Recommendations': 'వనరుల సిఫార్సులు',
    'Delivery Tracking': 'పంపిణీ ట్రాకింగ్',
    'Delivery Summary': 'పంపిణీ సారాంశం',
    'Create Delivery': 'పంపిణీని సృష్టించండి',
    'Dispatch Resource': 'వనరును పంపండి',
    'Mark Delivered': 'పంపిణీ చేసినట్లు గుర్తించండి',
    'Delivery Completed': 'పంపిణీ పూర్తయింది',
    'Not assigned': 'కేటాయించబడలేదు',
    'Not available': 'అందుబాటులో లేదు',
    'minutes': 'నిమిషాలు',
  },
  kn: {
    'SOS Management': 'SOS ನಿರ್ವಹಣೆ',
    'Review and manage citizen emergency requests.': 'ನಾಗರಿಕರ ತುರ್ತು ವಿನಂತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ.',
    'Refresh': 'ರಿಫ್ರೆಶ್',
    'Total Requests': 'ಒಟ್ಟು ವಿನಂತಿಗಳು',
    'Pending': 'ಬಾಕಿ ಇದೆ',
    'Accepted': 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
    'Rejected': 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
    'All Requests': 'ಎಲ್ಲಾ ವಿನಂತಿಗಳು',
    'Loading SOS requests...': 'SOS ವಿನಂತಿಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ...',
    'No SOS requests found': 'ಯಾವುದೇ SOS ವಿನಂತಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
    'View Location': 'ಸ್ಥಳವನ್ನು ವೀಕ್ಷಿಸಿ',
    'Accept': 'ಸ್ವೀಕರಿಸಿ',
    'Reject': 'ತಿರಸ್ಕರಿಸಿ',
    'AI Emergency Prediction': 'AI ತುರ್ತು ಮುನ್ಸೂಚನೆ',
    'Severity Level': 'ತೀವ್ರತೆಯ ಮಟ್ಟ',
    'Food Kits': 'ಆಹಾರ ಕಿಟ್‌ಗಳು',
    'Drinking Water': 'ಕುಡಿಯುವ ನೀರು',
    'Medical Kits': 'ವೈದ್ಯಕೀಯ ಕಿಟ್‌ಗಳು',
    'Resource Allocation & Delivery': 'ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ ಮತ್ತು ವಿತರಣೆ',
    'Resource Recommendations': 'ಸಂಪನ್ಮೂಲ ಶಿಫಾರಸುಗಳು',
    'Delivery Tracking': 'ವಿತರಣಾ ಟ್ರ್ಯಾಕಿಂಗ್',
    'Delivery Summary': 'ವಿತರಣಾ ಸಾರಾಂಶ',
    'Create Delivery': 'ವಿತರಣೆಯನ್ನು ರಚಿಸಿ',
    'Delivery Completed': 'ವಿತರಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ',
    'Not assigned': 'ನಿಯೋಜಿಸಲಾಗಿಲ್ಲ',
    'Not available': 'ಲಭ್ಯವಿಲ್ಲ',
    'minutes': 'ನಿಮಿಷಗಳು',
  },
  ml: {
    'SOS Management': 'SOS മാനേജ്മെന്റ്',
    'Review and manage citizen emergency requests.': 'പൗരന്മാരുടെ അടിയന്തര അഭ്യർത്ഥനകൾ പരിശോധിച്ച് നിയന്ത്രിക്കുക.',
    'Refresh': 'പുതുക്കുക',
    'Total Requests': 'ആകെ അഭ്യർത്ഥനകൾ',
    'Pending': 'തീർപ്പാക്കാത്തത്',
    'Accepted': 'അംഗീകരിച്ചു',
    'Rejected': 'നിരസിച്ചു',
    'All Requests': 'എല്ലാ അഭ്യർത്ഥനകളും',
    'Loading SOS requests...': 'SOS അഭ്യർത്ഥനകൾ ലോഡ് ചെയ്യുന്നു...',
    'No SOS requests found': 'SOS അഭ്യർത്ഥനകളൊന്നും കണ്ടെത്തിയില്ല',
    'View Location': 'സ്ഥലം കാണുക',
    'Accept': 'അംഗീകരിക്കുക',
    'Reject': 'നിരസിക്കുക',
    'AI Emergency Prediction': 'AI അടിയന്തര പ്രവചനം',
    'Severity Level': 'തീവ്രതയുടെ നില',
    'Food Kits': 'ഭക്ഷണ കിറ്റുകൾ',
    'Drinking Water': 'കുടിവെള്ളം',
    'Medical Kits': 'മെഡിക്കൽ കിറ്റുകൾ',
    'Resource Allocation & Delivery': 'വിഭവ വിനിയോഗവും വിതരണവും',
    'Resource Recommendations': 'വിഭവ ശുപാർശകൾ',
    'Delivery Tracking': 'വിതരണ ട്രാക്കിംഗ്',
    'Delivery Summary': 'വിതരണ സംഗ്രഹം',
    'Create Delivery': 'വിതരണം സൃഷ്ടിക്കുക',
    'Delivery Completed': 'വിതരണം പൂർത്തിയായി',
    'Not assigned': 'നിയോഗിച്ചിട്ടില്ല',
    'Not available': 'ലഭ്യമല്ല',
    'minutes': 'മിനിറ്റ്',
  },
}

// This component is synchronous and does not call the backend.
function TT({ text, className = '' }) {
  const { language } = useLanguage()

  const original = String(text ?? '')
  const translated = SOS_TRANSLATIONS[language]?.[original] ?? original

  return <span className={className}>{translated}</span>
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  accepted: 'bg-green-100 text-green-700 border-green-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
}

const TYPE_LABELS = {
  flood: 'Flood',
  fire: 'Fire',
  earthquake: 'Earthquake',
  cyclone: 'Cyclone',
  medical: 'Medical Emergency',
  landslide: 'Landslide',
  other: 'Other Emergency',
}

const SEVERITY_STYLES = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-green-100 text-green-700 border-green-200',
}

const RISK_STYLES = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
}

const DELIVERY_STYLES = {
  ready_for_dispatch: 'bg-amber-100 text-amber-700',
  dispatched: 'bg-blue-100 text-blue-700',
  in_transit: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  allocated: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}


// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function SOSManagement() {
  const { language } = useLanguage()

  // SOS states
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('all')

  // AI prediction states
  const [predictions, setPredictions] = useState({})
  const [predictionLoadingId, setPredictionLoadingId] = useState(null)
  const [expandedPredictionId, setExpandedPredictionId] = useState(null)

  // Resource recommendation states
  const [recommendations, setRecommendations] = useState({})
  const [recommendationLoadingId, setRecommendationLoadingId] = useState(null)
  const [expandedResourceId, setExpandedResourceId] = useState(null)

  // Delivery tracking states
  const [deliveries, setDeliveries] = useState({})
  const [deliveryLoadingId, setDeliveryLoadingId] = useState(null)
  const [deliveryUpdatingId, setDeliveryUpdatingId] = useState(null)


  // --------------------------------------------------
  // FETCH SOS REQUESTS
  // --------------------------------------------------

  const fetchRequests = useCallback(async () => {
    setLoading(true)

    try {
      const response = await api.get('/api/sos')

      setRequests(response.data.requests ?? [])
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to load SOS requests.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])


  // --------------------------------------------------
  // UPDATE SOS STATUS
  // --------------------------------------------------

  const updateStatus = async (id, status) => {
    const action = status === 'accepted' ? 'accept' : 'reject'

    if (!window.confirm(
      `Are you sure you want to ${action} this SOS request?`
    )) {
      return
    }

    setUpdatingId(id)

    try {
      await api.patch(`/api/sos/${id}/status`, { status })

      toast.success(`SOS request ${status} successfully.`)

      await fetchRequests()
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to update SOS request.'
      )
    } finally {
      setUpdatingId(null)
    }
  }


  // --------------------------------------------------
  // FETCH AI PREDICTION
  // --------------------------------------------------

  const togglePrediction = async (sosId) => {
    if (expandedPredictionId === sosId) {
      setExpandedPredictionId(null)
      return
    }

    setExpandedPredictionId(sosId)

    if (predictions[sosId]) {
      return
    }

    setPredictionLoadingId(sosId)

    try {
      const response = await api.get(
        `/api/sos/${sosId}/prediction`
      )

      setPredictions((previous) => ({
        ...previous,
        [sosId]: response.data,
      }))
    } catch (error) {
      setExpandedPredictionId(null)

      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to load AI prediction.'
      )
    } finally {
      setPredictionLoadingId(null)
    }
  }


  // --------------------------------------------------
  // FETCH RESOURCE RECOMMENDATIONS AND DELIVERIES
  // --------------------------------------------------

  const loadResourceDeliveries = async (sosId) => {
    setRecommendationLoadingId(sosId)

    try {
      const [recommendationResponse, deliveryResponse] =
        await Promise.all([
          api.get(
            `/api/sos-resource-recommendations/request/${sosId}`
          ),
          api.get(
            `/api/sos-deliveries/request/${sosId}`
          ),
        ])

      const recommendationData = recommendationResponse.data

      const recommendationRows = Array.isArray(recommendationData)
        ? recommendationData
        : (
            recommendationData.recommendations ??
            recommendationData.items ??
            []
          )

      setRecommendations((previous) => ({
        ...previous,
        [sosId]: recommendationRows,
      }))

      setDeliveries((previous) => ({
        ...previous,
        [sosId]: Array.isArray(deliveryResponse.data)
          ? deliveryResponse.data
          : [],
      }))
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to load resource delivery information.'
      )
    } finally {
      setRecommendationLoadingId(null)
    }
  }


  // --------------------------------------------------
  // TOGGLE RESOURCE DELIVERY PANEL
  // --------------------------------------------------

  const toggleResourceDelivery = async (sosId) => {
    if (expandedResourceId === sosId) {
      setExpandedResourceId(null)
      return
    }

    setExpandedResourceId(sosId)

    await loadResourceDeliveries(sosId)
  }


  // --------------------------------------------------
  // CREATE DELIVERY RECORD
  // --------------------------------------------------

  const createResourceDelivery = async (
    sosId,
    recommendationId
  ) => {
    if (!window.confirm(
      'Create a delivery record for this allocated resource?'
    )) {
      return
    }

    setDeliveryLoadingId(recommendationId)

    try {
      await api.post('/api/sos-deliveries/create', {
        recommendation_id: recommendationId,
      })

      toast.success('Delivery record created successfully.')

      await loadResourceDeliveries(sosId)
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to create delivery record.'
      )
    } finally {
      setDeliveryLoadingId(null)
    }
  }


  // --------------------------------------------------
  // UPDATE DELIVERY STATUS
  // --------------------------------------------------

  const advanceDeliveryStatus = async (sosId, delivery) => {
    const nextStatus = {
      ready_for_dispatch: 'dispatched',
      dispatched: 'in_transit',
      in_transit: 'delivered',
    }

    const newStatus = nextStatus[delivery.status]

    if (!newStatus) return

    const payload = {
      status: newStatus,
    }

    if (newStatus === 'dispatched') {
      const deliveryPerson = window.prompt(
        'Enter delivery person name:'
      )

      if (!deliveryPerson?.trim()) {
        toast.error('Delivery person name is required.')
        return
      }

      const deliveryPhone = window.prompt(
        'Enter delivery person phone number:'
      )

      if (!deliveryPhone?.trim()) {
        toast.error('Delivery phone number is required.')
        return
      }

      const vehicleNumber = window.prompt(
        'Enter vehicle number:'
      )

      if (!vehicleNumber?.trim()) {
        toast.error('Vehicle number is required.')
        return
      }

      payload.delivery_person = deliveryPerson.trim()
      payload.delivery_phone = deliveryPhone.trim()
      payload.vehicle_number = vehicleNumber.trim()
      payload.dispatch_notes =
        'Resources dispatched from the warehouse.'
    }

    if (newStatus === 'delivered') {
      const receivedBy = window.prompt(
        'Enter the name of the person receiving resources:'
      )

      if (!receivedBy?.trim()) {
        toast.error('Receiver name is required.')
        return
      }

      payload.received_by = receivedBy.trim()
      payload.delivery_notes = 'Resources marked as delivered.'
    }

    setDeliveryUpdatingId(delivery.id)

    try {
      await api.patch(
        `/api/sos-deliveries/${delivery.id}/status`,
        payload
      )

      toast.success(
        `Delivery status updated to ${newStatus.replaceAll('_', ' ')}.`
      )

      await loadResourceDeliveries(sosId)
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error) ||
        'Unable to update delivery status.'
      )
    } finally {
      setDeliveryUpdatingId(null)
    }
  }


  // --------------------------------------------------
  // STATISTICS AND FILTERS
  // --------------------------------------------------

  const counts = {
    all: requests.length,

    pending: requests.filter(
      (r) => r.status === 'pending'
    ).length,

    accepted: requests.filter(
      (r) => r.status === 'accepted'
    ).length,

    rejected: requests.filter(
      (r) => r.status === 'rejected'
    ).length,
  }

  const filteredRequests =
    filter === 'all'
      ? requests
      : requests.filter(
          (request) => request.status === filter
        )


  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const locales = {
      en: 'en-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      kn: 'kn-IN',
      ml: 'ml-IN',
      hi: 'hi-IN',
    }

    return new Date(date).toLocaleString(
      locales[language] || 'en-IN',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      }
    )
  }

  const getMapUrl = (request) => {
    if (
      request.latitude !== null &&
      request.latitude !== undefined &&
      request.longitude !== null &&
      request.longitude !== undefined
    ) {
      return `https://www.google.com/maps?q=${request.latitude},${request.longitude}`
    }

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      request.location_address || ''
    )}`
  }

  const formatStatus = (status) => {
    return status?.replaceAll('_', ' ') || 'Unknown'
  }


  // --------------------------------------------------
  // AI PREDICTION PANEL
  // --------------------------------------------------

  const PredictionPanel = ({ prediction }) => {
    if (!prediction) return null

    return (
      <div className="mt-5 rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 p-5">

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <Brain size={24} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              <TT text="AI Emergency Prediction" />
            </h3>

            <p className="text-xs text-slate-500">
              <TT text="Rule-based emergency intelligence analysis" />
            </p>
          </div>
        </div>


        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-lg border bg-white p-4">
            <p className="text-sm text-slate-500">
              <TT text="Severity Level" />
            </p>

            <span className={`mt-2 inline-block rounded-full border px-3 py-1 text-sm font-bold uppercase ${
              SEVERITY_STYLES[prediction.severity] ||
              'bg-slate-100 text-slate-700'
            }`}>
              <TT text={prediction.severity} />
            </span>
          </div>


          <div className="rounded-lg border bg-white p-4">
            <p className="text-sm text-slate-500">
              <TT text="Severity Score" />
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {prediction.severity_score}
              </span>

              <span className="text-sm text-slate-400">
                / 100
              </span>
            </div>
          </div>


          <div className="rounded-lg border bg-white p-4">
            <p className="text-sm text-slate-500">
              <TT text="Escalation Risk" />
            </p>

            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold uppercase ${
              RISK_STYLES[prediction.escalation_risk] ||
              'bg-slate-100 text-slate-700'
            }`}>
              <TT text={prediction.escalation_risk} />
            </span>
          </div>

        </div>


        <div className="mt-4 flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Clock className="text-blue-600" size={23} />

          <div>
            <p className="text-sm font-semibold text-blue-700">
              <TT text="Estimated Response Time Target" />
            </p>

            <p className="text-xl font-bold text-blue-900">
              {prediction.estimated_response_time_minutes}{' '}
              <TT text="minutes" />
            </p>
          </div>
        </div>


        <div className="mt-5">
          <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
            <Package size={18} />
            <TT text="Estimated Resource Requirements" />
          </h4>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-lg border bg-white p-4">
              <Package className="mb-2 text-orange-500" size={21} />

              <p className="text-xs text-slate-500">
                <TT text="Food Kits" />
              </p>

              <p className="text-xl font-bold text-slate-900">
                {prediction.food_kits_required}
              </p>
            </div>


            <div className="rounded-lg border bg-white p-4">
              <Droplets className="mb-2 text-blue-500" size={21} />

              <p className="text-xs text-slate-500">
                <TT text="Drinking Water" />
              </p>

              <p className="text-xl font-bold text-slate-900">
                {prediction.water_litres_required} L
              </p>
            </div>


            <div className="rounded-lg border bg-white p-4">
              <Activity className="mb-2 text-red-500" size={21} />

              <p className="text-xs text-slate-500">
                <TT text="Medical Kits" />
              </p>

              <p className="text-xl font-bold text-slate-900">
                {prediction.medical_kits_required}
              </p>
            </div>

          </div>
        </div>


        <div className="mt-5">
          <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
            <ShieldAlert size={18} className="text-red-600" />
            <TT text="Identified Risk Factors" />
          </h4>

          <div className="rounded-lg border border-red-100 bg-white p-4">
            {prediction.risk_factors?.length > 0 ? (
              <ul className="space-y-2">
                {prediction.risk_factors.map((factor, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <AlertTriangle
                      size={15}
                      className="mt-0.5 shrink-0 text-red-500"
                    />

                    <TT text={factor} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                <TT text="No risk factors available." />
              </p>
            )}
          </div>
        </div>


        <div className="mt-5">
          <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
            <ClipboardList size={18} className="text-green-600" />
            <TT text="Recommended Emergency Actions" />
          </h4>

          <div className="rounded-lg border border-green-100 bg-white p-4">
            {prediction.recommended_actions?.length > 0 ? (
              <ol className="space-y-3">
                {prediction.recommended_actions.map((action, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-slate-700"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                      {index + 1}
                    </span>

                    <TT text={action} />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">
                <TT text="No recommended actions available." />
              </p>
            )}
          </div>
        </div>


        <div className="mt-5 rounded-lg bg-slate-100 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            <TT text="Prediction Basis" />
          </p>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            <TT text={prediction.prediction_basis} />
          </p>

          <p className="mt-2 text-xs text-amber-700">
            <TT text="These are planning estimates, not verified operational requirements or guaranteed response times. Confirm recommendations with emergency responders before acting." />
          </p>

          <p className="mt-2 text-xs text-slate-400">
            <TT text="Generated:" /> {formatDate(prediction.created_at)}
          </p>
        </div>

      </div>
    )
  }


  // --------------------------------------------------
  // RESOURCE AND DELIVERY PANEL
  // --------------------------------------------------

  const ResourceDeliveryPanel = ({ sosId }) => {
    const sosRecommendations = recommendations[sosId] || []
    const sosDeliveries = deliveries[sosId] || []

    if (recommendationLoadingId === sosId) {
      return (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-8">
          <Loader className="animate-spin text-blue-600" size={22} />

          <p className="text-sm font-medium text-blue-700">
            <TT text="Loading resource and delivery information..." />
          </p>
        </div>
      )
    }

    return (
      <div className="mt-5 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Truck size={24} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                <TT text="Resource Allocation & Delivery" />
              </h3>

              <p className="text-xs text-slate-500">
                <TT text="Manage allocated emergency resources and deliveries." />
              </p>
            </div>
          </div>

          <button
            onClick={() => loadResourceDeliveries(sosId)}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            <RefreshCw size={14} />
            <TT text="Refresh" />
          </button>
        </div>


        <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
          <Package size={18} />
          <TT text="Resource Recommendations" />
        </h4>


        {sosRecommendations.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-5 text-center">
            <Package size={25} className="mx-auto text-slate-300" />

            <p className="mt-2 text-sm text-slate-600">
              <TT text="No resource recommendations found." />
            </p>

            <p className="mt-1 text-xs text-slate-400">
              <TT text="Generate recommendations through the resource allocation workflow first." />
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sosRecommendations.map((recommendation) => {
              const delivery = sosDeliveries.find(
                (item) =>
                  item.recommendation_id === recommendation.id
              )

              const isAllocated =
                recommendation.status === 'allocated'

              return (
                <div
                  key={recommendation.id}
                  className="rounded-lg border border-slate-200 bg-white p-4"
                >

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                      <h5 className="font-bold capitalize text-slate-900">
                        <TT text={recommendation.resource_type?.replaceAll('_', ' ')} />
                      </h5>

                      <p className="mt-1 text-sm text-slate-600">
                        <TT text="Quantity:" /> {recommendation.recommended_quantity} {recommendation.unit}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        <TT text="Warehouse ID:" /> {recommendation.warehouse_id}
                      </p>

                      {recommendation.distance_km !== null &&
                        recommendation.distance_km !== undefined && (
                          <p className="mt-1 text-xs text-slate-500">
                            <TT text="Distance:" /> {Number(recommendation.distance_km).toFixed(2)} km
                          </p>
                        )}
                    </div>


                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        DELIVERY_STYLES[recommendation.status] ||
                        'bg-slate-100 text-slate-600'
                      }`}>
                        <TT text={formatStatus(recommendation.status)} />
                      </span>

                      {!delivery && isAllocated && (
                        <button
                          onClick={() =>
                            createResourceDelivery(
                              sosId,
                              recommendation.id
                            )
                          }
                          disabled={
                            deliveryLoadingId === recommendation.id
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {deliveryLoadingId === recommendation.id ? (
                            <Loader size={15} className="animate-spin" />
                          ) : (
                            <Send size={15} />
                          )}

                          <TT text="Create Delivery" />
                        </button>
                      )}
                    </div>

                  </div>


                  {delivery && (
                    <div className="mt-4 border-t border-slate-100 pt-4">

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <PackageCheck
                            size={19}
                            className="text-green-600"
                          />

                          <span className="text-sm font-semibold text-slate-800">
                            <TT text="Delivery Tracking" />
                          </span>
                        </div>

                        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                          DELIVERY_STYLES[delivery.status] ||
                          'bg-slate-100 text-slate-600'
                        }`}>
                          <TT text={formatStatus(delivery.status)} />
                        </span>
                      </div>


                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <div>
                          <p className="text-xs text-slate-400">
                            <TT text="Delivery Person" />
                          </p>

                          <p className="text-sm font-semibold text-slate-700">
                            <TT text={delivery.delivery_person || 'Not assigned'} />
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            <TT text="Vehicle Number" />
                          </p>

                          <p className="text-sm font-semibold text-slate-700">
                            {delivery.vehicle_number || 'Not assigned'}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            <TT text="Receiver" />
                          </p>

                          <p className="text-sm font-semibold text-slate-700">
                            <TT text={delivery.received_by || 'Not received yet'} />
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            <TT text="Last Updated" />
                          </p>

                          <p className="text-sm font-semibold text-slate-700">
                            {formatDate(delivery.updated_at)}
                          </p>
                        </div>

                      </div>


                      <div className="mt-4">
                        {delivery.status !== 'delivered' ? (
                          <button
                            onClick={() =>
                              advanceDeliveryStatus(sosId, delivery)
                            }
                            disabled={
                              deliveryUpdatingId === delivery.id
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            {deliveryUpdatingId === delivery.id ? (
                              <Loader
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Truck size={16} />
                            )}

                            <TT text={
                              delivery.status === 'ready_for_dispatch'
                                ? 'Dispatch Resource'
                                : delivery.status === 'dispatched'
                                  ? 'Mark In Transit'
                                  : 'Mark Delivered'
                            } />
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                            <CheckCircle size={16} />
                            <TT text="Delivery Completed" />
                          </div>
                        )}
                      </div>


                      {delivery.dispatched_at && (
                        <p className="mt-3 text-xs text-slate-500">
                          <TT text="Dispatched:" /> {formatDate(delivery.dispatched_at)}
                        </p>
                      )}

                      {delivery.delivered_at && (
                        <p className="mt-1 text-xs text-green-700">
                          <TT text="Delivered:" /> {formatDate(delivery.delivered_at)}
                        </p>
                      )}

                    </div>
                  )}

                </div>
              )
            })}
          </div>
        )}


        <div className="mt-5 rounded-lg border border-blue-100 bg-white p-4">
          <h4 className="mb-3 font-bold text-slate-800">
            <TT text="Delivery Summary" />
          </h4>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: 'Total Deliveries',
                value: sosDeliveries.length,
              },
              {
                label: 'Ready / Dispatched',
                value: sosDeliveries.filter(
                  (d) =>
                    d.status === 'ready_for_dispatch' ||
                    d.status === 'dispatched'
                ).length,
              },
              {
                label: 'In Transit',
                value: sosDeliveries.filter(
                  (d) => d.status === 'in_transit'
                ).length,
              },
              {
                label: 'Delivered',
                value: sosDeliveries.filter(
                  (d) => d.status === 'delivered'
                ).length,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-slate-50 p-3"
              >
                <p className="text-xs text-slate-500">
                  <TT text={item.label} />
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    )
  }


  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-red-100 p-3 text-red-600">
            <Siren size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              <TT text="SOS Management" />
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              <TT text="Review and manage citizen emergency requests." />
            </p>
          </div>
        </div>


        <button
          onClick={fetchRequests}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          <TT text="Refresh" />
        </button>

      </div>


      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total Requests',
            value: counts.all,
            icon: Siren,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
          },
          {
            label: 'Pending',
            value: counts.pending,
            icon: Clock,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
          },
          {
            label: 'Accepted',
            value: counts.accepted,
            icon: CheckCircle,
            color: 'text-green-600',
            bg: 'bg-green-50',
          },
          {
            label: 'Rejected',
            value: counts.rejected,
            icon: XCircle,
            color: 'text-red-600',
            bg: 'bg-red-50',
          },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    <TT text={item.label} />
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          )
        })}
      </div>


      {/* FILTERS */}

      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'accepted', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition-colors ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <TT text={
              status === 'all'
                ? 'All Requests'
                : status
            } />

            <span className="ml-2 opacity-80">
              {counts[status]}
            </span>
          </button>
        ))}
      </div>


      {/* SOS REQUEST LIST */}

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-12">
            <Loader
              className="animate-spin text-blue-600"
              size={30}
            />

            <p className="mt-3 text-slate-500">
              <TT text="Loading SOS requests..." />
            </p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <AlertTriangle
              size={35}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-700">
              <TT text="No SOS requests found" />
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              <TT text="There are no requests in this category." />
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              {/* CARD HEADER */}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      <TT text={request.citizen_name} />
                    </h3>

                    <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                      STATUS_STYLES[request.status] ||
                      'bg-slate-100 text-slate-600'
                    }`}>
                      <TT text={request.status} />
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    <TT text="Request ID:" /> {request.id}
                  </p>
                </div>

                <span className="text-sm font-semibold text-red-600">
                  <TT text={
                    TYPE_LABELS[request.emergency_type] ||
                    request.emergency_type
                  } />
                </span>
              </div>


              {/* DESCRIPTION */}

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                <TT text={request.description} />
              </p>


              {/* DETAILS */}

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone size={16} className="text-slate-400" />
                  {request.contact_phone}
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users size={16} className="text-slate-400" />
                  {request.people_affected}
                  {' '}
                  <TT text="people affected" />
                </div>

                <div className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <TT text={request.location_address} />
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock size={16} className="text-slate-400" />
                  {formatDate(request.created_at)}
                </div>

              </div>


              {/* ACTION BUTTONS */}

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">

                {/* LOCATION */}

                <a
                  href={getMapUrl(request)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
                >
                  <MapPin size={15} />
                  <TT text="View Location" />
                  <ExternalLink size={13} />
                </a>


                {/* ACCEPT AND REJECT */}

                {request.status === 'pending' && (
                  <>
                    <button
                      onClick={() =>
                        updateStatus(request.id, 'accepted')
                      }
                      disabled={updatingId === request.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      {updatingId === request.id ? (
                        <Loader
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCircle size={15} />
                      )}

                      <TT text="Accept" />
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(request.id, 'rejected')
                      }
                      disabled={updatingId === request.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={15} />
                      <TT text="Reject" />
                    </button>
                  </>
                )}


                {/* AI PREDICTION AND RESOURCE DELIVERY */}

                {request.status === 'accepted' && (
                  <>
                    <button
                      onClick={() => togglePrediction(request.id)}
                      disabled={
                        predictionLoadingId === request.id
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      {predictionLoadingId === request.id ? (
                        <Loader
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <Brain size={16} />
                      )}

                      <TT text={
                        expandedPredictionId === request.id
                          ? 'Hide AI Prediction'
                          : 'View AI Prediction'
                      } />

                      {expandedPredictionId === request.id
                        ? <ChevronUp size={15} />
                        : <ChevronDown size={15} />}
                    </button>


                    <button
                      onClick={() =>
                        toggleResourceDelivery(request.id)
                      }
                      disabled={
                        recommendationLoadingId === request.id
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {recommendationLoadingId === request.id ? (
                        <Loader
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <Truck size={16} />
                      )}

                      <TT text={
                        expandedResourceId === request.id
                          ? 'Hide Delivery Tracking'
                          : 'Resource & Delivery Tracking'
                      } />

                      {expandedResourceId === request.id
                        ? <ChevronUp size={15} />
                        : <ChevronDown size={15} />}
                    </button>
                  </>
                )}

              </div>


              {/* AI PREDICTION DISPLAY */}

              {expandedPredictionId === request.id && (
                predictionLoadingId === request.id ? (
                  <div className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-purple-200 bg-purple-50 p-8">
                    <Loader
                      className="animate-spin text-purple-600"
                      size={22}
                    />

                    <p className="text-sm font-medium text-purple-700">
                      <TT text="Generating prediction report..." />
                    </p>
                  </div>
                ) : (
                  <PredictionPanel
                    prediction={predictions[request.id]}
                  />
                )
              )}


              {/* RESOURCE AND DELIVERY DISPLAY */}

              {expandedResourceId === request.id && (
                <ResourceDeliveryPanel
                  sosId={request.id}
                />
              )}

            </div>
          ))
        )}
      </div>

    </div>
  )
}