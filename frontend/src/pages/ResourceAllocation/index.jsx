import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownToLine,
  Boxes,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  RefreshCw,
  Search,
  Truck,
  X,
  Droplets,
  HeartPulse,
  TrendingDown,
  BarChart3,
  Database,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react'

import { useLanguage } from '../../context/LanguageContext'
import * as resourceService from '../../services/resourceService'
import * as warehouseService from '../../services/warehouseService'
import * as analyzerService from '../../services/analyzerService'
import DisasterMap from '../../components/maps/DisasterMap'

// ======================================================
// TRANSLATIONS
// ======================================================

const localeMap = {
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
}

const translations = {
  en: {
    title: 'Resource Allocation',
    description: 'Allocate warehouse resources to emergency requests and analyze disaster resource demand.',
    refresh: 'Refresh',
    newAllocation: 'New Allocation',
    liveOverview: 'Live Allocation Overview',
    totalAllocations: 'Total Allocations',
    allRecorded: 'All recorded allocations',
    allocated: 'Allocated',
    resourcesAllocated: 'Resources allocated',
    delivered: 'Delivered',
    markedDelivered: 'Marked as delivered',
    cancelled: 'Cancelled',
    cancelledAllocations: 'Cancelled allocations',
    totalQuantity: 'Total Quantity',
    excludingCancelled: 'Excluding cancelled records',

    mapTitle: 'Disaster & Warehouse Map',
    mapDescription: 'Explore disaster locations by severity and view registered warehouse locations.',
    allSeverity: 'All severity levels',
    critical: 'Critical',
    high: 'High',
    moderate: 'Moderate',
    low: 'Low',
    loadingMap: 'Loading map locations...',
    unableMap: 'Unable to load map locations',
    retryMap: 'Retry Map',
    showing: 'Showing',
    disasterEvents: 'disaster events after filtering and',
    registeredWarehouses: 'registered warehouses.',
    selectMarker: 'Select a marker to view its details.',

    analyticsTitle: 'Disaster Resource Demand Analytics',
    analyticsDescription: 'Historical analysis of disaster events, resource requirements, supply and shortages.',
    historicalAnalysis: 'Historical Dataset Analysis',
    loadingAnalytics: 'Loading resource analytics...',
    unableAnalytics: 'Unable to load analytics',
    retryAnalytics: 'Retry Analytics',
    totalEvents: 'Total Disaster Events',
    historicalEvents: 'Events in historical dataset',
    notSupplied: 'Not Supplied',
    partiallySupplied: 'Partially Supplied',
    fullySupplied: 'Fully Supplied',
    eventRecords: 'Disaster events',

    requirementAnalysis: 'Resource Requirement Analysis',
    requirementDescription: 'Required quantity, supplied quantity, shortage and fulfilment percentage.',
    foodRequirements: 'Food Requirements',
    waterRequirements: 'Water Requirements',
    medicalRequirements: 'Medical Requirements',
    required: 'Required',
    units: 'units',
    supplied: 'Supplied',
    shortage: 'Shortage',
    fulfilment: 'Fulfilment',

    warehouseAnalysis: 'Warehouse-wise Demand Analysis',
    warehouseDescription: 'Historical disaster demand associated with each dataset-linked warehouse.',
    warehouse: 'Warehouse',
    events: 'Events',
    foodShortage: 'Food Shortage',
    waterShortage: 'Water Shortage',
    medicalShortage: 'Medical Shortage',
    noWarehouseRecords: 'No warehouse analytics records found.',
    datasetWarehouses: 'dataset-linked warehouses',

    eventAnalysis: 'Disaster Event Analysis',
    eventDescription: 'Explore individual disaster events and their resource requirements.',
    allWarehouses: 'All warehouses',
    allStatuses: 'All allocation statuses',
    filterEventType: 'Filter by event type',
    noEvents: 'No disaster events found',
    changeFilters: 'Try changing the analytics filters.',
    event: 'Event',
    type: 'Type',
    date: 'Date',
    status: 'Status',
    unknown: 'Unknown',
    previous: 'Previous',
    next: 'Next',
    page: 'Page',
    of: 'of',

    understanding: 'Understanding the analytics',
    analyticsNote: 'These statistics are calculated from the historical disaster resource demand dataset. They represent recorded resource requirements, supplied quantities and estimated shortages. They are separate from current physical warehouse inventory and live allocation transactions.',
    noSummary: 'No analytics summary is available.',

    createAllocation: 'Create Resource Allocation',
    formDescription: 'Enter the emergency request and resource details.',
    emergencyRequestId: 'Emergency Request ID',
    enterRequestId: 'Enter emergency request UUID',
    existingRequest: 'Enter the ID of an existing emergency request.',
    sourceWarehouse: 'Source Warehouse',
    selectWarehouse: 'Select a warehouse',
    noWarehouses: 'No active warehouses found. Add a warehouse first.',
    resourceType: 'Resource Type',
    resourceExample: 'Example: water, food, medicine',
    resourceInventoryHelp: 'Enter the resource type exactly as recorded in warehouse inventory.',
    quantity: 'Quantity',
    enterQuantity: 'Enter quantity',
    stockInformation: 'Warehouse Stock Information',
    checkingInventory: 'Checking inventory...',
    availableStock: 'Available stock:',
    resourceNotFound: 'This resource was not found in the selected warehouse inventory.',
    insufficientInventory: 'Insufficient Inventory',
    requested: 'Requested',
    available: 'Available',
    noAllocationShortage: 'No allocation was created because the available stock is insufficient.',
    notes: 'Notes',
    optionalNotes: 'Add optional allocation notes...',
    cancelButton: 'Cancel',
    processing: 'Processing...',
    allocateResources: 'Allocate Resources',
    closeForm: 'Close allocation form',

    enterRequestError: 'Please enter an emergency request ID.',
    selectWarehouseError: 'Please select a warehouse.',
    enterResourceError: 'Please enter a resource type.',
    quantityError: 'Quantity must be greater than zero.',
    insufficientStock: 'Insufficient stock available.',
    allocationSuccess: 'Resources allocated successfully.',
    allocationFailed: 'Allocation could not be completed.',
    genericError: 'Something went wrong. Please try again.',

    allocationHistory: 'Allocation History',
    historyDescription: 'Resource allocation records from your database.',
    searchAllocations: 'Search allocations...',
    allStatusesFilter: 'All statuses',
    loadingRecords: 'Loading allocation records...',
    unableAllocations: 'Unable to load allocations',
    backendHelp: 'Check your backend connection and try again.',
    retry: 'Retry',
    noRecords: 'No allocation records found',
    createFirst: 'Create your first resource allocation to see it here.',
    changeSearch: 'Try changing your search or status filter.',
    resource: 'Resource',
    emergencyRequest: 'Emergency Request',
    createdAt: 'Created At',
    id: 'ID',
    allocationRecords: 'allocation records',
    liveRecords: 'Live database records',

    allocationProcess: 'Allocation Process',
    processDescription: 'When an allocation is successful, the backend deducts the allocated quantity from warehouse inventory and creates an allocation record. If stock is insufficient, the backend returns shortage information without creating an allocation.',

    all: 'All',
    unknownStatus: 'Unknown',
  },

  ta: {
    title: 'வள ஒதுக்கீடு',
    description: 'அவசர கோரிக்கைகளுக்கு கிடங்கு வளங்களை ஒதுக்கி, பேரிடர் வளத் தேவைகளைப் பகுப்பாய்வு செய்யுங்கள்.',
    refresh: 'புதுப்பிக்கவும்',
    newAllocation: 'புதிய ஒதுக்கீடு',
    liveOverview: 'நேரடி வள ஒதுக்கீட்டு மேலோட்டம்',
    totalAllocations: 'மொத்த ஒதுக்கீடுகள்',
    allRecorded: 'பதிவுசெய்யப்பட்ட அனைத்து ஒதுக்கீடுகளும்',
    allocated: 'ஒதுக்கப்பட்டது',
    resourcesAllocated: 'ஒதுக்கப்பட்ட வளங்கள்',
    delivered: 'வழங்கப்பட்டது',
    markedDelivered: 'வழங்கப்பட்டதாகக் குறிக்கப்பட்டவை',
    cancelled: 'ரத்து செய்யப்பட்டது',
    cancelledAllocations: 'ரத்து செய்யப்பட்ட ஒதுக்கீடுகள்',
    totalQuantity: 'மொத்த அளவு',
    excludingCancelled: 'ரத்து செய்யப்பட்ட பதிவுகளைத் தவிர',

    mapTitle: 'பேரிடர் மற்றும் கிடங்கு வரைபடம்',
    mapDescription: 'பேரிடர் தீவிரத்தின் அடிப்படையில் இடங்களையும் பதிவு செய்யப்பட்ட கிடங்குகளையும் காண்க.',
    allSeverity: 'அனைத்து தீவிர நிலைகள்',
    critical: 'மிகவும் தீவிரம்',
    high: 'அதிகம்',
    moderate: 'மிதமான',
    low: 'குறைவு',
    loadingMap: 'வரைபட இடங்கள் ஏற்றப்படுகின்றன...',
    unableMap: 'வரைபட இடங்களை ஏற்ற முடியவில்லை',
    retryMap: 'மீண்டும் முயற்சிக்கவும்',
    showing: 'காட்டப்படுகிறது',
    disasterEvents: 'வடிகட்டலுக்குப் பிறகான பேரிடர் நிகழ்வுகள் மற்றும்',
    registeredWarehouses: 'பதிவு செய்யப்பட்ட கிடங்குகள்.',
    selectMarker: 'விவரங்களைக் காண ஒரு குறியீட்டைத் தேர்ந்தெடுக்கவும்.',

    analyticsTitle: 'பேரிடர் வளத் தேவை பகுப்பாய்வு',
    analyticsDescription: 'பேரிடர் நிகழ்வுகள், வளத் தேவைகள், விநியோகம் மற்றும் பற்றாக்குறையின் வரலாற்றுப் பகுப்பாய்வு.',
    historicalAnalysis: 'வரலாற்றுத் தரவுத்தொகுப்பு பகுப்பாய்வு',
    loadingAnalytics: 'வளப் பகுப்பாய்வு ஏற்றப்படுகிறது...',
    unableAnalytics: 'பகுப்பாய்வை ஏற்ற முடியவில்லை',
    retryAnalytics: 'மீண்டும் முயற்சிக்கவும்',
    totalEvents: 'மொத்த பேரிடர் நிகழ்வுகள்',
    historicalEvents: 'வரலாற்றுத் தரவுத்தொகுப்பில் உள்ள நிகழ்வுகள்',
    notSupplied: 'வழங்கப்படவில்லை',
    partiallySupplied: 'பகுதியளவு வழங்கப்பட்டது',
    fullySupplied: 'முழுமையாக வழங்கப்பட்டது',
    eventRecords: 'பேரிடர் நிகழ்வுகள்',

    requirementAnalysis: 'வளத் தேவை பகுப்பாய்வு',
    requirementDescription: 'தேவையான அளவு, வழங்கப்பட்ட அளவு, பற்றாக்குறை மற்றும் நிறைவேற்றப்பட்ட சதவீதம்.',
    foodRequirements: 'உணவுத் தேவைகள்',
    waterRequirements: 'நீர்த் தேவைகள்',
    medicalRequirements: 'மருத்துவத் தேவைகள்',
    required: 'தேவை',
    units: 'அலகுகள்',
    supplied: 'வழங்கப்பட்டது',
    shortage: 'பற்றாக்குறை',
    fulfilment: 'நிறைவேற்றம்',

    warehouseAnalysis: 'கிடங்கு வாரியான தேவை பகுப்பாய்வு',
    warehouseDescription: 'ஒவ்வொரு தரவுத்தொகுப்புடன் இணைக்கப்பட்ட கிடங்கிற்கான வரலாற்றுப் பேரிடர் தேவை.',
    warehouse: 'கிடங்கு',
    events: 'நிகழ்வுகள்',
    foodShortage: 'உணவுப் பற்றாக்குறை',
    waterShortage: 'நீர்ப் பற்றாக்குறை',
    medicalShortage: 'மருத்துவப் பற்றாக்குறை',
    noWarehouseRecords: 'கிடங்கு பகுப்பாய்வு பதிவுகள் இல்லை.',
    datasetWarehouses: 'தரவுத்தொகுப்புடன் இணைக்கப்பட்ட கிடங்குகள்',

    eventAnalysis: 'பேரிடர் நிகழ்வு பகுப்பாய்வு',
    eventDescription: 'தனிப்பட்ட பேரிடர் நிகழ்வுகள் மற்றும் அவற்றின் வளத் தேவைகளை ஆராயுங்கள்.',
    allWarehouses: 'அனைத்து கிடங்குகள்',
    allStatuses: 'அனைத்து ஒதுக்கீட்டு நிலைகள்',
    filterEventType: 'நிகழ்வு வகையால் வடிகட்டவும்',
    noEvents: 'பேரிடர் நிகழ்வுகள் இல்லை',
    changeFilters: 'பகுப்பாய்வு வடிகட்டிகளை மாற்றிப் பார்க்கவும்.',
    event: 'நிகழ்வு',
    type: 'வகை',
    date: 'தேதி',
    status: 'நிலை',
    unknown: 'தெரியவில்லை',
    previous: 'முந்தையது',
    next: 'அடுத்தது',
    page: 'பக்கம்',
    of: 'மொத்தம்',

    understanding: 'பகுப்பாய்வைப் புரிந்துகொள்வது',
    analyticsNote: 'இந்தப் புள்ளிவிவரங்கள் வரலாற்றுப் பேரிடர் வளத் தேவை தரவுத்தொகுப்பிலிருந்து கணக்கிடப்படுகின்றன. இவை பதிவுசெய்யப்பட்ட வளத் தேவைகள், வழங்கப்பட்ட அளவுகள் மற்றும் மதிப்பிடப்பட்ட பற்றாக்குறைகளைக் குறிக்கின்றன. இவை தற்போதைய கிடங்கு இருப்பு மற்றும் நேரடி ஒதுக்கீட்டுப் பரிவர்த்தனைகளிலிருந்து தனித்தவை.',
    noSummary: 'பகுப்பாய்வு சுருக்கம் கிடைக்கவில்லை.',

    createAllocation: 'வள ஒதுக்கீட்டை உருவாக்கவும்',
    formDescription: 'அவசர கோரிக்கை மற்றும் வள விவரங்களை உள்ளிடவும்.',
    emergencyRequestId: 'அவசர கோரிக்கை ID',
    enterRequestId: 'அவசர கோரிக்கை UUID-ஐ உள்ளிடவும்',
    existingRequest: 'ஏற்கனவே உள்ள அவசர கோரிக்கையின் ID-ஐ உள்ளிடவும்.',
    sourceWarehouse: 'மூல கிடங்கு',
    selectWarehouse: 'கிடங்கைத் தேர்ந்தெடுக்கவும்',
    noWarehouses: 'செயலில் உள்ள கிடங்குகள் இல்லை. முதலில் ஒரு கிடங்கைச் சேர்க்கவும்.',
    resourceType: 'வள வகை',
    resourceExample: 'உதாரணம்: தண்ணீர், உணவு, மருந்து',
    resourceInventoryHelp: 'கிடங்கு இருப்புப் பட்டியலில் உள்ள வள வகையை அப்படியே உள்ளிடவும்.',
    quantity: 'அளவு',
    enterQuantity: 'அளவை உள்ளிடவும்',
    stockInformation: 'கிடங்கு இருப்புத் தகவல்',
    checkingInventory: 'இருப்பு சரிபார்க்கப்படுகிறது...',
    availableStock: 'கிடைக்கும் இருப்பு:',
    resourceNotFound: 'தேர்ந்தெடுக்கப்பட்ட கிடங்கின் இருப்புப் பட்டியலில் இந்த வளம் இல்லை.',
    insufficientInventory: 'போதுமான இருப்பு இல்லை',
    requested: 'கோரப்பட்டது',
    available: 'கிடைக்கிறது',
    noAllocationShortage: 'போதுமான இருப்பு இல்லாததால் ஒதுக்கீடு உருவாக்கப்படவில்லை.',
    notes: 'குறிப்புகள்',
    optionalNotes: 'விருப்பக் குறிப்புகளைச் சேர்க்கவும்...',
    cancelButton: 'ரத்து செய்',
    processing: 'செயலாக்கப்படுகிறது...',
    allocateResources: 'வளங்களை ஒதுக்கவும்',
    closeForm: 'ஒதுக்கீட்டு படிவத்தை மூடவும்',

    enterRequestError: 'அவசர கோரிக்கை ID-ஐ உள்ளிடவும்.',
    selectWarehouseError: 'ஒரு கிடங்கைத் தேர்ந்தெடுக்கவும்.',
    enterResourceError: 'வள வகையை உள்ளிடவும்.',
    quantityError: 'அளவு பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்.',
    insufficientStock: 'போதுமான இருப்பு இல்லை.',
    allocationSuccess: 'வளங்கள் வெற்றிகரமாக ஒதுக்கப்பட்டன.',
    allocationFailed: 'ஒதுக்கீட்டை முடிக்க முடியவில்லை.',
    genericError: 'ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',

    allocationHistory: 'ஒதுக்கீட்டு வரலாறு',
    historyDescription: 'உங்கள் தரவுத்தளத்திலிருந்து வள ஒதுக்கீட்டுப் பதிவுகள்.',
    searchAllocations: 'ஒதுக்கீடுகளைத் தேடவும்...',
    allStatusesFilter: 'அனைத்து நிலைகள்',
    loadingRecords: 'ஒதுக்கீட்டுப் பதிவுகள் ஏற்றப்படுகின்றன...',
    unableAllocations: 'ஒதுக்கீடுகளை ஏற்ற முடியவில்லை',
    backendHelp: 'Backend இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    retry: 'மீண்டும் முயற்சிக்கவும்',
    noRecords: 'ஒதுக்கீட்டுப் பதிவுகள் இல்லை',
    createFirst: 'இங்கே காண உங்கள் முதல் வள ஒதுக்கீட்டை உருவாக்கவும்.',
    changeSearch: 'தேடல் அல்லது நிலை வடிகட்டியை மாற்றவும்.',
    resource: 'வளம்',
    emergencyRequest: 'அவசர கோரிக்கை',
    createdAt: 'உருவாக்கப்பட்ட நேரம்',
    id: 'ID',
    allocationRecords: 'ஒதுக்கீட்டுப் பதிவுகள்',
    liveRecords: 'நேரடி தரவுத்தளப் பதிவுகள்',

    allocationProcess: 'ஒதுக்கீட்டு செயல்முறை',
    processDescription: 'ஒதுக்கீடு வெற்றிகரமாக நடந்தால், backend கிடங்கு இருப்பிலிருந்து ஒதுக்கப்பட்ட அளவைக் கழித்து ஒதுக்கீட்டுப் பதிவை உருவாக்கும். இருப்பு போதுமானதாக இல்லாவிட்டால், ஒதுக்கீட்டை உருவாக்காமல் பற்றாக்குறைத் தகவலைத் திருப்பி அனுப்பும்.',

    all: 'அனைத்தும்',
    unknownStatus: 'தெரியாத நிலை',
  },

  te: {
    title: 'వనరుల కేటాయింపు',
    description: 'అత్యవసర అభ్యర్థనలకు గిడ్డంగి వనరులను కేటాయించి విపత్తు వనరుల అవసరాలను విశ్లేషించండి.',
    refresh: 'రిఫ్రెష్ చేయండి',
    newAllocation: 'కొత్త కేటాయింపు',
    liveOverview: 'ప్రత్యక్ష కేటాయింపుల అవలోకనం',
    totalAllocations: 'మొత్తం కేటాయింపులు',
    allRecorded: 'నమోదైన అన్ని కేటాయింపులు',
    allocated: 'కేటాయించబడింది',
    resourcesAllocated: 'కేటాయించిన వనరులు',
    delivered: 'పంపిణీ చేయబడింది',
    markedDelivered: 'పంపిణీ చేసినట్లు గుర్తించబడింది',
    cancelled: 'రద్దు చేయబడింది',
    cancelledAllocations: 'రద్దు చేసిన కేటాయింపులు',
    totalQuantity: 'మొత్తం పరిమాణం',
    excludingCancelled: 'రద్దు చేసిన రికార్డులను మినహాయించి',

    mapTitle: 'విపత్తు మరియు గిడ్డంగి మ్యాప్',
    mapDescription: 'తీవ్రత ఆధారంగా విపత్తు ప్రాంతాలను మరియు నమోదైన గిడ్డంగులను చూడండి.',
    allSeverity: 'అన్ని తీవ్రత స్థాయిలు',
    critical: 'అత్యంత తీవ్రమైన',
    high: 'అధికం',
    moderate: 'మధ్యస్థం',
    low: 'తక్కువ',
    loadingMap: 'మ్యాప్ స్థానాలు లోడ్ అవుతున్నాయి...',
    unableMap: 'మ్యాప్ స్థానాలను లోడ్ చేయలేకపోయాము',
    retryMap: 'మళ్లీ ప్రయత్నించండి',
    showing: 'చూపిస్తున్నవి',
    disasterEvents: 'ఫిల్టర్ చేసిన విపత్తు సంఘటనలు మరియు',
    registeredWarehouses: 'నమోదైన గిడ్డంగులు.',
    selectMarker: 'వివరాలను చూడటానికి మార్కర్‌ను ఎంచుకోండి.',

    analyticsTitle: 'విపత్తు వనరుల డిమాండ్ విశ్లేషణ',
    analyticsDescription: 'విపత్తు సంఘటనలు, వనరుల అవసరాలు, సరఫరా మరియు కొరతపై చారిత్రక విశ్లేషణ.',
    historicalAnalysis: 'చారిత్రక డేటాసెట్ విశ్లేషణ',
    loadingAnalytics: 'వనరుల విశ్లేషణ లోడ్ అవుతోంది...',
    unableAnalytics: 'విశ్లేషణను లోడ్ చేయలేకపోయాము',
    retryAnalytics: 'మళ్లీ ప్రయత్నించండి',
    totalEvents: 'మొత్తం విపత్తు సంఘటనలు',
    historicalEvents: 'చారిత్రక డేటాసెట్‌లోని సంఘటనలు',
    notSupplied: 'సరఫరా చేయలేదు',
    partiallySupplied: 'పాక్షికంగా సరఫరా చేయబడింది',
    fullySupplied: 'పూర్తిగా సరఫరా చేయబడింది',
    eventRecords: 'విపత్తు సంఘటనలు',

    requirementAnalysis: 'వనరుల అవసరాల విశ్లేషణ',
    requirementDescription: 'అవసరమైన పరిమాణం, సరఫరా చేసిన పరిమాణం, కొరత మరియు నెరవేర్పు శాతం.',
    foodRequirements: 'ఆహార అవసరాలు',
    waterRequirements: 'నీటి అవసరాలు',
    medicalRequirements: 'వైద్య అవసరాలు',
    required: 'అవసరం',
    units: 'యూనిట్లు',
    supplied: 'సరఫరా చేయబడింది',
    shortage: 'కొరత',
    fulfilment: 'నెరవేర్పు',

    warehouseAnalysis: 'గిడ్డంగి వారీ డిమాండ్ విశ్లేషణ',
    warehouseDescription: 'ప్రతి డేటాసెట్‌కు అనుసంధానమైన గిడ్డంగికి సంబంధించిన చారిత్రక విపత్తు డిమాండ్.',
    warehouse: 'గిడ్డంగి',
    events: 'సంఘటనలు',
    foodShortage: 'ఆహార కొరత',
    waterShortage: 'నీటి కొరత',
    medicalShortage: 'వైద్య కొరత',
    noWarehouseRecords: 'గిడ్డంగి విశ్లేషణ రికార్డులు కనుగొనబడలేదు.',
    datasetWarehouses: 'డేటాసెట్‌కు అనుసంధానమైన గిడ్డంగులు',

    eventAnalysis: 'విపత్తు సంఘటన విశ్లేషణ',
    eventDescription: 'వ్యక్తిగత విపత్తు సంఘటనలు మరియు వాటి వనరుల అవసరాలను పరిశీలించండి.',
    allWarehouses: 'అన్ని గిడ్డంగులు',
    allStatuses: 'అన్ని కేటాయింపు స్థితులు',
    filterEventType: 'సంఘటన రకం ద్వారా ఫిల్టర్ చేయండి',
    noEvents: 'విపత్తు సంఘటనలు కనుగొనబడలేదు',
    changeFilters: 'విశ్లేషణ ఫిల్టర్‌లను మార్చి చూడండి.',
    event: 'సంఘటన',
    type: 'రకం',
    date: 'తేదీ',
    status: 'స్థితి',
    unknown: 'తెలియదు',
    previous: 'మునుపటి',
    next: 'తదుపరి',
    page: 'పేజీ',
    of: 'లో',

    understanding: 'విశ్లేషణను అర్థం చేసుకోవడం',
    analyticsNote: 'ఈ గణాంకాలు చారిత్రక విపత్తు వనరుల డిమాండ్ డేటాసెట్ నుండి లెక్కించబడతాయి. ఇవి నమోదైన వనరుల అవసరాలు, సరఫరా పరిమాణాలు మరియు అంచనా వేసిన కొరతను సూచిస్తాయి. ఇవి ప్రస్తుత గిడ్డంగి నిల్వలు మరియు ప్రత్యక్ష కేటాయింపుల నుండి వేరు.',
    noSummary: 'విశ్లేషణ సారాంశం అందుబాటులో లేదు.',

    createAllocation: 'వనరుల కేటాయింపును సృష్టించండి',
    formDescription: 'అత్యవసర అభ్యర్థన మరియు వనరుల వివరాలను నమోదు చేయండి.',
    emergencyRequestId: 'అత్యవసర అభ్యర్థన ID',
    enterRequestId: 'అత్యవసర అభ్యర్థన UUID నమోదు చేయండి',
    existingRequest: 'ఇప్పటికే ఉన్న అత్యవసర అభ్యర్థన ID నమోదు చేయండి.',
    sourceWarehouse: 'మూల గిడ్డంగి',
    selectWarehouse: 'గిడ్డంగిని ఎంచుకోండి',
    noWarehouses: 'క్రియాశీల గిడ్డంగులు లేవు. ముందుగా గిడ్డంగిని జోడించండి.',
    resourceType: 'వనరుల రకం',
    resourceExample: 'ఉదాహరణ: నీరు, ఆహారం, మందులు',
    resourceInventoryHelp: 'గిడ్డంగి నిల్వలో ఉన్న వనరుల రకాన్ని ఖచ్చితంగా నమోదు చేయండి.',
    quantity: 'పరిమాణం',
    enterQuantity: 'పరిమాణాన్ని నమోదు చేయండి',
    stockInformation: 'గిడ్డంగి నిల్వ సమాచారం',
    checkingInventory: 'నిల్వను తనిఖీ చేస్తోంది...',
    availableStock: 'అందుబాటులో ఉన్న నిల్వ:',
    resourceNotFound: 'ఎంచుకున్న గిడ్డంగి నిల్వలో ఈ వనరు కనుగొనబడలేదు.',
    insufficientInventory: 'తగినంత నిల్వ లేదు',
    requested: 'అభ్యర్థించినది',
    available: 'అందుబాటులో ఉంది',
    noAllocationShortage: 'తగినంత నిల్వ లేకపోవడంతో కేటాయింపు సృష్టించబడలేదు.',
    notes: 'గమనికలు',
    optionalNotes: 'ఐచ్ఛిక గమనికలను జోడించండి...',
    cancelButton: 'రద్దు చేయండి',
    processing: 'ప్రాసెస్ అవుతోంది...',
    allocateResources: 'వనరులను కేటాయించండి',
    closeForm: 'కేటాయింపు ఫారమ్‌ను మూసివేయండి',

    enterRequestError: 'అత్యవసర అభ్యర్థన ID నమోదు చేయండి.',
    selectWarehouseError: 'గిడ్డంగిని ఎంచుకోండి.',
    enterResourceError: 'వనరుల రకాన్ని నమోదు చేయండి.',
    quantityError: 'పరిమాణం సున్నా కంటే ఎక్కువగా ఉండాలి.',
    insufficientStock: 'తగినంత నిల్వ అందుబాటులో లేదు.',
    allocationSuccess: 'వనరులు విజయవంతంగా కేటాయించబడ్డాయి.',
    allocationFailed: 'కేటాయింపును పూర్తి చేయలేకపోయాము.',
    genericError: 'ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.',

    allocationHistory: 'కేటాయింపు చరిత్ర',
    historyDescription: 'మీ డేటాబేస్‌లోని వనరుల కేటాయింపు రికార్డులు.',
    searchAllocations: 'కేటాయింపులను వెతకండి...',
    allStatusesFilter: 'అన్ని స్థితులు',
    loadingRecords: 'కేటాయింపు రికార్డులు లోడ్ అవుతున్నాయి...',
    unableAllocations: 'కేటాయింపులను లోడ్ చేయలేకపోయాము',
    backendHelp: 'Backend కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    retry: 'మళ్లీ ప్రయత్నించండి',
    noRecords: 'కేటాయింపు రికార్డులు కనుగొనబడలేదు',
    createFirst: 'ఇక్కడ చూడటానికి మీ మొదటి వనరుల కేటాయింపును సృష్టించండి.',
    changeSearch: 'శోధన లేదా స్థితి ఫిల్టర్‌ను మార్చండి.',
    resource: 'వనరు',
    emergencyRequest: 'అత్యవసర అభ్యర్థన',
    createdAt: 'సృష్టించిన సమయం',
    id: 'ID',
    allocationRecords: 'కేటాయింపు రికార్డులు',
    liveRecords: 'ప్రత్యక్ష డేటాబేస్ రికార్డులు',

    allocationProcess: 'కేటాయింపు ప్రక్రియ',
    processDescription: 'కేటాయింపు విజయవంతమైతే, backend గిడ్డంగి నిల్వ నుండి కేటాయించిన పరిమాణాన్ని తగ్గించి రికార్డును సృష్టిస్తుంది. నిల్వ సరిపోకపోతే, కేటాయింపు సృష్టించకుండా కొరత సమాచారాన్ని అందిస్తుంది.',

    all: 'అన్నీ',
    unknownStatus: 'తెలియని స్థితి',
  },

  kn: {
    title: 'ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ',
    description: 'ತುರ್ತು ವಿನಂತಿಗಳಿಗೆ ಗೋದಾಮಿನ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಹಂಚಿಕೆ ಮಾಡಿ ಮತ್ತು ವಿಪತ್ತು ಸಂಪನ್ಮೂಲ ಬೇಡಿಕೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ.',
    refresh: 'ರಿಫ್ರೆಶ್ ಮಾಡಿ',
    newAllocation: 'ಹೊಸ ಹಂಚಿಕೆ',
    liveOverview: 'ನೇರ ಹಂಚಿಕೆ ಅವಲೋಕನ',
    totalAllocations: 'ಒಟ್ಟು ಹಂಚಿಕೆಗಳು',
    allRecorded: 'ದಾಖಲಾದ ಎಲ್ಲಾ ಹಂಚಿಕೆಗಳು',
    allocated: 'ಹಂಚಿಕೆ ಮಾಡಲಾಗಿದೆ',
    resourcesAllocated: 'ಹಂಚಿಕೆ ಮಾಡಿದ ಸಂಪನ್ಮೂಲಗಳು',
    delivered: 'ತಲುಪಿಸಲಾಗಿದೆ',
    markedDelivered: 'ತಲುಪಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ',
    cancelled: 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
    cancelledAllocations: 'ರದ್ದುಗೊಳಿಸಿದ ಹಂಚಿಕೆಗಳು',
    totalQuantity: 'ಒಟ್ಟು ಪ್ರಮಾಣ',
    excludingCancelled: 'ರದ್ದುಗೊಳಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಹೊರತುಪಡಿಸಿ',

    mapTitle: 'ವಿಪತ್ತು ಮತ್ತು ಗೋದಾಮಿನ ನಕ್ಷೆ',
    mapDescription: 'ತೀವ್ರತೆಯ ಆಧಾರದ ಮೇಲೆ ವಿಪತ್ತು ಸ್ಥಳಗಳು ಮತ್ತು ನೋಂದಾಯಿತ ಗೋದಾಮುಗಳನ್ನು ವೀಕ್ಷಿಸಿ.',
    allSeverity: 'ಎಲ್ಲಾ ತೀವ್ರತೆಯ ಮಟ್ಟಗಳು',
    critical: 'ಅತ್ಯಂತ ಗಂಭೀರ',
    high: 'ಹೆಚ್ಚು',
    moderate: 'ಮಧ್ಯಮ',
    low: 'ಕಡಿಮೆ',
    loadingMap: 'ನಕ್ಷೆಯ ಸ್ಥಳಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    unableMap: 'ನಕ್ಷೆಯ ಸ್ಥಳಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    retryMap: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    showing: 'ತೋರಿಸಲಾಗುತ್ತಿದೆ',
    disasterEvents: 'ಫಿಲ್ಟರ್ ಮಾಡಿದ ವಿಪತ್ತು ಘಟನೆಗಳು ಮತ್ತು',
    registeredWarehouses: 'ನೋಂದಾಯಿತ ಗೋದಾಮುಗಳು.',
    selectMarker: 'ವಿವರಗಳನ್ನು ನೋಡಲು ಮಾರ್ಕರ್ ಆಯ್ಕೆಮಾಡಿ.',

    analyticsTitle: 'ವಿಪತ್ತು ಸಂಪನ್ಮೂಲ ಬೇಡಿಕೆ ವಿಶ್ಲೇಷಣೆ',
    analyticsDescription: 'ವಿಪತ್ತು ಘಟನೆಗಳು, ಸಂಪನ್ಮೂಲ ಅಗತ್ಯಗಳು, ಪೂರೈಕೆ ಮತ್ತು ಕೊರತೆಯ ಐತಿಹಾಸಿಕ ವಿಶ್ಲೇಷಣೆ.',
    historicalAnalysis: 'ಐತಿಹಾಸಿಕ ಡೇಟಾಸೆಟ್ ವಿಶ್ಲೇಷಣೆ',
    loadingAnalytics: 'ಸಂಪನ್ಮೂಲ ವಿಶ್ಲೇಷಣೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    unableAnalytics: 'ವಿಶ್ಲೇಷಣೆಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    retryAnalytics: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    totalEvents: 'ಒಟ್ಟು ವಿಪತ್ತು ಘಟನೆಗಳು',
    historicalEvents: 'ಐತಿಹಾಸಿಕ ಡೇಟಾಸೆಟ್‌ನಲ್ಲಿನ ಘಟನೆಗಳು',
    notSupplied: 'ಪೂರೈಸಲಾಗಿಲ್ಲ',
    partiallySupplied: 'ಭಾಗಶಃ ಪೂರೈಸಲಾಗಿದೆ',
    fullySupplied: 'ಸಂಪೂರ್ಣವಾಗಿ ಪೂರೈಸಲಾಗಿದೆ',
    eventRecords: 'ವಿಪತ್ತು ಘಟನೆಗಳು',

    requirementAnalysis: 'ಸಂಪನ್ಮೂಲ ಅಗತ್ಯ ವಿಶ್ಲೇಷಣೆ',
    requirementDescription: 'ಅಗತ್ಯ ಪ್ರಮಾಣ, ಪೂರೈಸಿದ ಪ್ರಮಾಣ, ಕೊರತೆ ಮತ್ತು ಪೂರೈಕೆ ಶೇಕಡಾವಾರು.',
    foodRequirements: 'ಆಹಾರದ ಅಗತ್ಯಗಳು',
    waterRequirements: 'ನೀರಿನ ಅಗತ್ಯಗಳು',
    medicalRequirements: 'ವೈದ್ಯಕೀಯ ಅಗತ್ಯಗಳು',
    required: 'ಅಗತ್ಯವಿದೆ',
    units: 'ಘಟಕಗಳು',
    supplied: 'ಪೂರೈಸಲಾಗಿದೆ',
    shortage: 'ಕೊರತೆ',
    fulfilment: 'ಪೂರೈಕೆ ಪ್ರಮಾಣ',

    warehouseAnalysis: 'ಗೋದಾಮು-ವಾರು ಬೇಡಿಕೆ ವಿಶ್ಲೇಷಣೆ',
    warehouseDescription: 'ಪ್ರತಿ ಡೇಟಾಸೆಟ್‌ಗೆ ಸಂಪರ್ಕಿತ ಗೋದಾಮಿನ ಐತಿಹಾಸಿಕ ವಿಪತ್ತು ಬೇಡಿಕೆ.',
    warehouse: 'ಗೋದಾಮು',
    events: 'ಘಟನೆಗಳು',
    foodShortage: 'ಆಹಾರದ ಕೊರತೆ',
    waterShortage: 'ನೀರಿನ ಕೊರತೆ',
    medicalShortage: 'ವೈದ್ಯಕೀಯ ಕೊರತೆ',
    noWarehouseRecords: 'ಗೋದಾಮಿನ ವಿಶ್ಲೇಷಣಾ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    datasetWarehouses: 'ಡೇಟಾಸೆಟ್‌ಗೆ ಸಂಪರ್ಕಿತ ಗೋದಾಮುಗಳು',

    eventAnalysis: 'ವಿಪತ್ತು ಘಟನೆ ವಿಶ್ಲೇಷಣೆ',
    eventDescription: 'ವೈಯಕ್ತಿಕ ವಿಪತ್ತು ಘಟನೆಗಳು ಮತ್ತು ಅವುಗಳ ಸಂಪನ್ಮೂಲ ಅಗತ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    allWarehouses: 'ಎಲ್ಲಾ ಗೋದಾಮುಗಳು',
    allStatuses: 'ಎಲ್ಲಾ ಹಂಚಿಕೆ ಸ್ಥಿತಿಗಳು',
    filterEventType: 'ಘಟನೆಯ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ',
    noEvents: 'ಯಾವುದೇ ವಿಪತ್ತು ಘಟನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
    changeFilters: 'ವಿಶ್ಲೇಷಣಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ.',
    event: 'ಘಟನೆ',
    type: 'ಪ್ರಕಾರ',
    date: 'ದಿನಾಂಕ',
    status: 'ಸ್ಥಿತಿ',
    unknown: 'ಗೊತ್ತಿಲ್ಲ',
    previous: 'ಹಿಂದಿನದು',
    next: 'ಮುಂದಿನದು',
    page: 'ಪುಟ',
    of: 'ರಲ್ಲಿ',

    understanding: 'ವಿಶ್ಲೇಷಣೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು',
    analyticsNote: 'ಈ ಅಂಕಿಅಂಶಗಳನ್ನು ಐತಿಹಾಸಿಕ ವಿಪತ್ತು ಸಂಪನ್ಮೂಲ ಬೇಡಿಕೆ ಡೇಟಾಸೆಟ್‌ನಿಂದ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ. ಇವು ದಾಖಲಾದ ಸಂಪನ್ಮೂಲ ಅಗತ್ಯಗಳು, ಪೂರೈಸಿದ ಪ್ರಮಾಣಗಳು ಮತ್ತು ಅಂದಾಜು ಕೊರತೆಗಳನ್ನು ಸೂಚಿಸುತ್ತವೆ. ಇವು ಪ್ರಸ್ತುತ ಗೋದಾಮಿನ ದಾಸ್ತಾನು ಮತ್ತು ನೇರ ಹಂಚಿಕೆ ವ್ಯವಹಾರಗಳಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿವೆ.',
    noSummary: 'ವಿಶ್ಲೇಷಣೆಯ ಸಾರಾಂಶ ಲಭ್ಯವಿಲ್ಲ.',

    createAllocation: 'ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆಯನ್ನು ರಚಿಸಿ',
    formDescription: 'ತುರ್ತು ವಿನಂತಿ ಮತ್ತು ಸಂಪನ್ಮೂಲ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
    emergencyRequestId: 'ತುರ್ತು ವಿನಂತಿ ID',
    enterRequestId: 'ತುರ್ತು ವಿನಂತಿಯ UUID ನಮೂದಿಸಿ',
    existingRequest: 'ಈಗಾಗಲೇ ಇರುವ ತುರ್ತು ವಿನಂತಿಯ ID ನಮೂದಿಸಿ.',
    sourceWarehouse: 'ಮೂಲ ಗೋದಾಮು',
    selectWarehouse: 'ಗೋದಾಮನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    noWarehouses: 'ಸಕ್ರಿಯ ಗೋದಾಮುಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಮೊದಲು ಗೋದಾಮನ್ನು ಸೇರಿಸಿ.',
    resourceType: 'ಸಂಪನ್ಮೂಲದ ಪ್ರಕಾರ',
    resourceExample: 'ಉದಾಹರಣೆ: ನೀರು, ಆಹಾರ, ಔಷಧಿ',
    resourceInventoryHelp: 'ಗೋದಾಮಿನ ದಾಸ್ತಾನಿನಲ್ಲಿ ದಾಖಲಿಸಿರುವ ಸಂಪನ್ಮೂಲದ ಪ್ರಕಾರವನ್ನೇ ನಮೂದಿಸಿ.',
    quantity: 'ಪ್ರಮಾಣ',
    enterQuantity: 'ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ',
    stockInformation: 'ಗೋದಾಮಿನ ದಾಸ್ತಾನು ಮಾಹಿತಿ',
    checkingInventory: 'ದಾಸ್ತಾನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    availableStock: 'ಲಭ್ಯವಿರುವ ದಾಸ್ತಾನು:',
    resourceNotFound: 'ಆಯ್ಕೆಮಾಡಿದ ಗೋದಾಮಿನ ದಾಸ್ತಾನಿನಲ್ಲಿ ಈ ಸಂಪನ್ಮೂಲ ಕಂಡುಬಂದಿಲ್ಲ.',
    insufficientInventory: 'ಸಾಕಷ್ಟು ದಾಸ್ತಾನು ಇಲ್ಲ',
    requested: 'ವಿನಂತಿಸಲಾಗಿದೆ',
    available: 'ಲಭ್ಯವಿದೆ',
    noAllocationShortage: 'ಸಾಕಷ್ಟು ದಾಸ್ತಾನು ಇಲ್ಲದ ಕಾರಣ ಹಂಚಿಕೆಯನ್ನು ರಚಿಸಲಾಗಿಲ್ಲ.',
    notes: 'ಟಿಪ್ಪಣಿಗಳು',
    optionalNotes: 'ಐಚ್ಛಿಕ ಟಿಪ್ಪಣಿಗಳನ್ನು ಸೇರಿಸಿ...',
    cancelButton: 'ರದ್ದುಮಾಡಿ',
    processing: 'ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...',
    allocateResources: 'ಸಂಪನ್ಮೂಲಗಳನ್ನು ಹಂಚಿಕೆ ಮಾಡಿ',
    closeForm: 'ಹಂಚಿಕೆ ಫಾರ್ಮ್ ಮುಚ್ಚಿ',

    enterRequestError: 'ತುರ್ತು ವಿನಂತಿ ID ನಮೂದಿಸಿ.',
    selectWarehouseError: 'ಗೋದಾಮನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    enterResourceError: 'ಸಂಪನ್ಮೂಲದ ಪ್ರಕಾರ ನಮೂದಿಸಿ.',
    quantityError: 'ಪ್ರಮಾಣವು ಶೂನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚಿರಬೇಕು.',
    insufficientStock: 'ಸಾಕಷ್ಟು ದಾಸ್ತಾನು ಲಭ್ಯವಿಲ್ಲ.',
    allocationSuccess: 'ಸಂಪನ್ಮೂಲಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಹಂಚಿಕೆ ಮಾಡಲಾಗಿದೆ.',
    allocationFailed: 'ಹಂಚಿಕೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    genericError: 'ಏನೋ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',

    allocationHistory: 'ಹಂಚಿಕೆ ಇತಿಹಾಸ',
    historyDescription: 'ನಿಮ್ಮ ಡೇಟಾಬೇಸ್‌ನ ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ ದಾಖಲೆಗಳು.',
    searchAllocations: 'ಹಂಚಿಕೆಗಳನ್ನು ಹುಡುಕಿ...',
    allStatusesFilter: 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
    loadingRecords: 'ಹಂಚಿಕೆ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    unableAllocations: 'ಹಂಚಿಕೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    backendHelp: 'Backend ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    noRecords: 'ಹಂಚಿಕೆ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
    createFirst: 'ಇಲ್ಲಿ ನೋಡಲು ನಿಮ್ಮ ಮೊದಲ ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆಯನ್ನು ರಚಿಸಿ.',
    changeSearch: 'ಹುಡುಕಾಟ ಅಥವಾ ಸ್ಥಿತಿ ಫಿಲ್ಟರ್ ಬದಲಾಯಿಸಿ.',
    resource: 'ಸಂಪನ್ಮೂಲ',
    emergencyRequest: 'ತುರ್ತು ವಿನಂತಿ',
    createdAt: 'ರಚಿಸಿದ ಸಮಯ',
    id: 'ID',
    allocationRecords: 'ಹಂಚಿಕೆ ದಾಖಲೆಗಳು',
    liveRecords: 'ನೇರ ಡೇಟಾಬೇಸ್ ದಾಖಲೆಗಳು',

    allocationProcess: 'ಹಂಚಿಕೆ ಪ್ರಕ್ರಿಯೆ',
    processDescription: 'ಹಂಚಿಕೆ ಯಶಸ್ವಿಯಾದಾಗ, backend ಗೋದಾಮಿನ ದಾಸ್ತಾನಿನಿಂದ ಹಂಚಿಕೆ ಮಾಡಿದ ಪ್ರಮಾಣವನ್ನು ಕಡಿತಗೊಳಿಸಿ ದಾಖಲೆಯನ್ನು ರಚಿಸುತ್ತದೆ. ದಾಸ್ತಾನು ಸಾಕಾಗದಿದ್ದರೆ, ಹಂಚಿಕೆಯನ್ನು ರಚಿಸದೆ ಕೊರತೆಯ ಮಾಹಿತಿಯನ್ನು ಹಿಂತಿರುಗಿಸುತ್ತದೆ.',

    all: 'ಎಲ್ಲಾ',
    unknownStatus: 'ಅಜ್ಞಾತ ಸ್ಥಿತಿ',
  },

  ml: {
    title: 'വിഭവങ്ങളുടെ വിതരണം',
    description: 'അടിയന്തര അഭ്യർത്ഥനകൾക്ക് വെയർഹൗസ് വിഭവങ്ങൾ വിതരണം ചെയ്യുകയും ദുരന്ത വിഭവ ആവശ്യകത വിശകലനം ചെയ്യുകയും ചെയ്യുക.',
    refresh: 'പുതുക്കുക',
    newAllocation: 'പുതിയ വിതരണം',
    liveOverview: 'തത്സമയ വിതരണ അവലോകനം',
    totalAllocations: 'ആകെ വിതരണങ്ങൾ',
    allRecorded: 'രേഖപ്പെടുത്തിയ എല്ലാ വിതരണങ്ങളും',
    allocated: 'വിതരണം ചെയ്തു',
    resourcesAllocated: 'വിതരണം ചെയ്ത വിഭവങ്ങൾ',
    delivered: 'എത്തിച്ചു',
    markedDelivered: 'എത്തിച്ചതായി അടയാളപ്പെടുത്തി',
    cancelled: 'റദ്ദാക്കി',
    cancelledAllocations: 'റദ്ദാക്കിയ വിതരണങ്ങൾ',
    totalQuantity: 'ആകെ അളവ്',
    excludingCancelled: 'റദ്ദാക്കിയ രേഖകൾ ഒഴികെ',

    mapTitle: 'ദുരന്തവും വെയർഹൗസും മാപ്പ്',
    mapDescription: 'തീവ്രത അനുസരിച്ച് ദുരന്ത സ്ഥലങ്ങളും രജിസ്റ്റർ ചെയ്ത വെയർഹൗസുകളും കാണുക.',
    allSeverity: 'എല്ലാ തീവ്രത നിലകളും',
    critical: 'അതീവ ഗുരുതരം',
    high: 'ഉയർന്നത്',
    moderate: 'മിതമായത്',
    low: 'കുറഞ്ഞത്',
    loadingMap: 'മാപ്പ് സ്ഥലങ്ങൾ ലോഡ് ചെയ്യുന്നു...',
    unableMap: 'മാപ്പ് സ്ഥലങ്ങൾ ലോഡ് ചെയ്യാനായില്ല',
    retryMap: 'വീണ്ടും ശ്രമിക്കുക',
    showing: 'കാണിക്കുന്നത്',
    disasterEvents: 'ഫിൽട്ടർ ചെയ്ത ദുരന്ത സംഭവങ്ങളും',
    registeredWarehouses: 'രജിസ്റ്റർ ചെയ്ത വെയർഹൗസുകളും.',
    selectMarker: 'വിശദാംശങ്ങൾ കാണാൻ ഒരു മാർക്കർ തിരഞ്ഞെടുക്കുക.',

    analyticsTitle: 'ദുരന്ത വിഭവ ആവശ്യകത വിശകലനം',
    analyticsDescription: 'ദുരന്ത സംഭവങ്ങൾ, വിഭവ ആവശ്യങ്ങൾ, വിതരണം, കുറവ് എന്നിവയുടെ ചരിത്രപരമായ വിശകലനം.',
    historicalAnalysis: 'ചരിത്ര ഡാറ്റാസെറ്റ് വിശകലനം',
    loadingAnalytics: 'വിഭവ വിശകലനം ലോഡ് ചെയ്യുന്നു...',
    unableAnalytics: 'വിശകലനം ലോഡ് ചെയ്യാനായില്ല',
    retryAnalytics: 'വീണ്ടും ശ്രമിക്കുക',
    totalEvents: 'ആകെ ദുരന്ത സംഭവങ്ങൾ',
    historicalEvents: 'ചരിത്ര ഡാറ്റാസെറ്റിലെ സംഭവങ്ങൾ',
    notSupplied: 'വിതരണം ചെയ്തിട്ടില്ല',
    partiallySupplied: 'ഭാഗികമായി വിതരണം ചെയ്തു',
    fullySupplied: 'പൂർണ്ണമായി വിതരണം ചെയ്തു',
    eventRecords: 'ദുരന്ത സംഭവങ്ങൾ',

    requirementAnalysis: 'വിഭവ ആവശ്യകത വിശകലനം',
    requirementDescription: 'ആവശ്യമായ അളവ്, വിതരണം ചെയ്ത അളവ്, കുറവ്, പൂർത്തീകരണ ശതമാനം.',
    foodRequirements: 'ഭക്ഷണ ആവശ്യങ്ങൾ',
    waterRequirements: 'ജല ആവശ്യങ്ങൾ',
    medicalRequirements: 'വൈദ്യസഹായ ആവശ്യങ്ങൾ',
    required: 'ആവശ്യം',
    units: 'യൂണിറ്റുകൾ',
    supplied: 'വിതരണം ചെയ്തു',
    shortage: 'കുറവ്',
    fulfilment: 'പൂർത്തീകരണം',

    warehouseAnalysis: 'വെയർഹൗസ് അടിസ്ഥാനത്തിലുള്ള ആവശ്യകത വിശകലനം',
    warehouseDescription: 'ഓരോ ഡാറ്റാസെറ്റുമായി ബന്ധിപ്പിച്ച വെയർഹൗസിന്റെ ചരിത്രപരമായ ദുരന്ത ആവശ്യകത.',
    warehouse: 'വെയർഹൗസ്',
    events: 'സംഭവങ്ങൾ',
    foodShortage: 'ഭക്ഷണ കുറവ്',
    waterShortage: 'ജല കുറവ്',
    medicalShortage: 'വൈദ്യസഹായ കുറവ്',
    noWarehouseRecords: 'വെയർഹൗസ് വിശകലന രേഖകളൊന്നും കണ്ടെത്തിയില്ല.',
    datasetWarehouses: 'ഡാറ്റാസെറ്റുമായി ബന്ധിപ്പിച്ച വെയർഹൗസുകൾ',

    eventAnalysis: 'ദുരന്ത സംഭവ വിശകലനം',
    eventDescription: 'ഓരോ ദുരന്ത സംഭവവും അതിന്റെ വിഭവ ആവശ്യങ്ങളും പരിശോധിക്കുക.',
    allWarehouses: 'എല്ലാ വെയർഹൗസുകളും',
    allStatuses: 'എല്ലാ വിതരണ നിലകളും',
    filterEventType: 'സംഭവ തരം ഉപയോഗിച്ച് ഫിൽട്ടർ ചെയ്യുക',
    noEvents: 'ദുരന്ത സംഭവങ്ങളൊന്നും കണ്ടെത്തിയില്ല',
    changeFilters: 'വിശകലന ഫിൽട്ടറുകൾ മാറ്റി നോക്കുക.',
    event: 'സംഭവം',
    type: 'തരം',
    date: 'തീയതി',
    status: 'നില',
    unknown: 'അജ്ഞാതം',
    previous: 'മുമ്പത്തേത്',
    next: 'അടുത്തത്',
    page: 'പേജ്',
    of: 'ൽ',

    understanding: 'വിശകലനം മനസ്സിലാക്കുക',
    analyticsNote: 'ഈ സ്ഥിതിവിവരക്കണക്കുകൾ ചരിത്രപരമായ ദുരന്ത വിഭവ ആവശ്യകത ഡാറ്റാസെറ്റിൽ നിന്നാണ് കണക്കാക്കുന്നത്. രേഖപ്പെടുത്തിയ വിഭവ ആവശ്യങ്ങൾ, വിതരണം ചെയ്ത അളവുകൾ, കണക്കാക്കിയ കുറവുകൾ എന്നിവയാണ് ഇവ കാണിക്കുന്നത്. നിലവിലെ വെയർഹൗസ് സ്റ്റോക്കിൽ നിന്നും തത്സമയ വിതരണ ഇടപാടുകളിൽ നിന്നും ഇവ വ്യത്യസ്തമാണ്.',
    noSummary: 'വിശകലന സംഗ്രഹം ലഭ്യമല്ല.',

    createAllocation: 'വിഭവ വിതരണം സൃഷ്ടിക്കുക',
    formDescription: 'അടിയന്തര അഭ്യർത്ഥനയും വിഭവ വിവരങ്ങളും നൽകുക.',
    emergencyRequestId: 'അടിയന്തര അഭ്യർത്ഥന ID',
    enterRequestId: 'അടിയന്തര അഭ്യർത്ഥന UUID നൽകുക',
    existingRequest: 'നിലവിലുള്ള അടിയന്തര അഭ്യർത്ഥനയുടെ ID നൽകുക.',
    sourceWarehouse: 'ഉറവിട വെയർഹൗസ്',
    selectWarehouse: 'വെയർഹൗസ് തിരഞ്ഞെടുക്കുക',
    noWarehouses: 'സജീവ വെയർഹൗസുകളൊന്നും കണ്ടെത്തിയില്ല. ആദ്യം ഒരു വെയർഹൗസ് ചേർക്കുക.',
    resourceType: 'വിഭവത്തിന്റെ തരം',
    resourceExample: 'ഉദാഹരണം: വെള്ളം, ഭക്ഷണം, മരുന്ന്',
    resourceInventoryHelp: 'വെയർഹൗസ് സ്റ്റോക്കിൽ രേഖപ്പെടുത്തിയിരിക്കുന്ന അതേ വിഭവ തരം നൽകുക.',
    quantity: 'അളവ്',
    enterQuantity: 'അളവ് നൽകുക',
    stockInformation: 'വെയർഹൗസ് സ്റ്റോക്ക് വിവരം',
    checkingInventory: 'സ്റ്റോക്ക് പരിശോധിക്കുന്നു...',
    availableStock: 'ലഭ്യമായ സ്റ്റോക്ക്:',
    resourceNotFound: 'തിരഞ്ഞെടുത്ത വെയർഹൗസ് സ്റ്റോക്കിൽ ഈ വിഭവം കണ്ടെത്തിയില്ല.',
    insufficientInventory: 'മതിയായ സ്റ്റോക്ക് ഇല്ല',
    requested: 'ആവശ്യപ്പെട്ടത്',
    available: 'ലഭ്യമായത്',
    noAllocationShortage: 'മതിയായ സ്റ്റോക്ക് ഇല്ലാത്തതിനാൽ വിതരണം സൃഷ്ടിച്ചില്ല.',
    notes: 'കുറിപ്പുകൾ',
    optionalNotes: 'ഓപ്ഷണൽ കുറിപ്പുകൾ ചേർക്കുക...',
    cancelButton: 'റദ്ദാക്കുക',
    processing: 'പ്രോസസ്സ് ചെയ്യുന്നു...',
    allocateResources: 'വിഭവങ്ങൾ വിതരണം ചെയ്യുക',
    closeForm: 'വിതരണ ഫോം അടയ്ക്കുക',

    enterRequestError: 'അടിയന്തര അഭ്യർത്ഥന ID നൽകുക.',
    selectWarehouseError: 'ഒരു വെയർഹൗസ് തിരഞ്ഞെടുക്കുക.',
    enterResourceError: 'വിഭവത്തിന്റെ തരം നൽകുക.',
    quantityError: 'അളവ് പൂജ്യത്തേക്കാൾ കൂടുതലായിരിക്കണം.',
    insufficientStock: 'മതിയായ സ്റ്റോക്ക് ലഭ്യമല്ല.',
    allocationSuccess: 'വിഭവങ്ങൾ വിജയകരമായി വിതരണം ചെയ്തു.',
    allocationFailed: 'വിതരണം പൂർത്തിയാക്കാനായില്ല.',
    genericError: 'എന്തോ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.',

    allocationHistory: 'വിതരണ ചരിത്രം',
    historyDescription: 'നിങ്ങളുടെ ഡാറ്റാബേസിലെ വിഭവ വിതരണ രേഖകൾ.',
    searchAllocations: 'വിതരണങ്ങൾ തിരയുക...',
    allStatusesFilter: 'എല്ലാ നിലകളും',
    loadingRecords: 'വിതരണ രേഖകൾ ലോഡ് ചെയ്യുന്നു...',
    unableAllocations: 'വിതരണങ്ങൾ ലോഡ് ചെയ്യാനായില്ല',
    backendHelp: 'Backend കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    retry: 'വീണ്ടും ശ്രമിക്കുക',
    noRecords: 'വിതരണ രേഖകളൊന്നും കണ്ടെത്തിയില്ല',
    createFirst: 'ഇവിടെ കാണാൻ നിങ്ങളുടെ ആദ്യ വിഭവ വിതരണം സൃഷ്ടിക്കുക.',
    changeSearch: 'തിരച്ചിൽ അല്ലെങ്കിൽ നില ഫിൽട്ടർ മാറ്റുക.',
    resource: 'വിഭവം',
    emergencyRequest: 'അടിയന്തര അഭ്യർത്ഥന',
    createdAt: 'സൃഷ്ടിച്ച സമയം',
    id: 'ID',
    allocationRecords: 'വിതരണ രേഖകൾ',
    liveRecords: 'തത്സമയ ഡാറ്റാബേസ് രേഖകൾ',

    allocationProcess: 'വിതരണ പ്രക്രിയ',
    processDescription: 'വിതരണം വിജയകരമായാൽ backend വെയർഹൗസ് സ്റ്റോക്കിൽ നിന്ന് നൽകിയ അളവ് കുറച്ച് ഒരു വിതരണ രേഖ സൃഷ്ടിക്കും. സ്റ്റോക്ക് മതിയാകുന്നില്ലെങ്കിൽ വിതരണം സൃഷ്ടിക്കാതെ കുറവിന്റെ വിവരങ്ങൾ തിരികെ നൽകും.',

    all: 'എല്ലാം',
    unknownStatus: 'അജ്ഞാത നില',
  },

  hi: {
    title: 'संसाधन आवंटन',
    description: 'आपातकालीन अनुरोधों के लिए गोदाम संसाधन आवंटित करें और आपदा संसाधनों की मांग का विश्लेषण करें।',
    refresh: 'रीफ्रेश करें',
    newAllocation: 'नया आवंटन',
    liveOverview: 'लाइव आवंटन अवलोकन',
    totalAllocations: 'कुल आवंटन',
    allRecorded: 'सभी दर्ज किए गए आवंटन',
    allocated: 'आवंटित',
    resourcesAllocated: 'आवंटित संसाधन',
    delivered: 'वितरित',
    markedDelivered: 'वितरित के रूप में चिह्नित',
    cancelled: 'रद्द',
    cancelledAllocations: 'रद्द किए गए आवंटन',
    totalQuantity: 'कुल मात्रा',
    excludingCancelled: 'रद्द किए गए रिकॉर्ड को छोड़कर',

    mapTitle: 'आपदा और गोदाम मानचित्र',
    mapDescription: 'गंभीरता के अनुसार आपदा स्थानों और पंजीकृत गोदामों को देखें।',
    allSeverity: 'सभी गंभीरता स्तर',
    critical: 'अत्यंत गंभीर',
    high: 'उच्च',
    moderate: 'मध्यम',
    low: 'कम',
    loadingMap: 'मानचित्र स्थान लोड हो रहे हैं...',
    unableMap: 'मानचित्र स्थान लोड नहीं हो सके',
    retryMap: 'पुनः प्रयास करें',
    showing: 'दिखाए जा रहे हैं',
    disasterEvents: 'फ़िल्टर किए गए आपदा घटनाएँ और',
    registeredWarehouses: 'पंजीकृत गोदाम।',
    selectMarker: 'विवरण देखने के लिए मार्कर चुनें।',

    analyticsTitle: 'आपदा संसाधन मांग विश्लेषण',
    analyticsDescription: 'आपदा घटनाओं, संसाधन आवश्यकताओं, आपूर्ति और कमी का ऐतिहासिक विश्लेषण।',
    historicalAnalysis: 'ऐतिहासिक डेटासेट विश्लेषण',
    loadingAnalytics: 'संसाधन विश्लेषण लोड हो रहा है...',
    unableAnalytics: 'विश्लेषण लोड नहीं हो सका',
    retryAnalytics: 'विश्लेषण पुनः प्रयास करें',
    totalEvents: 'कुल आपदा घटनाएँ',
    historicalEvents: 'ऐतिहासिक डेटासेट की घटनाएँ',
    notSupplied: 'आपूर्ति नहीं हुई',
    partiallySupplied: 'आंशिक रूप से आपूर्ति हुई',
    fullySupplied: 'पूरी तरह आपूर्ति हुई',
    eventRecords: 'आपदा घटनाएँ',

    requirementAnalysis: 'संसाधन आवश्यकता विश्लेषण',
    requirementDescription: 'आवश्यक मात्रा, आपूर्ति की गई मात्रा, कमी और पूर्ति प्रतिशत।',
    foodRequirements: 'खाद्य आवश्यकताएँ',
    waterRequirements: 'पानी की आवश्यकताएँ',
    medicalRequirements: 'चिकित्सा आवश्यकताएँ',
    required: 'आवश्यक',
    units: 'इकाइयाँ',
    supplied: 'आपूर्ति की गई',
    shortage: 'कमी',
    fulfilment: 'पूर्ति',

    warehouseAnalysis: 'गोदाम-वार मांग विश्लेषण',
    warehouseDescription: 'प्रत्येक डेटासेट से जुड़े गोदाम की ऐतिहासिक आपदा मांग।',
    warehouse: 'गोदाम',
    events: 'घटनाएँ',
    foodShortage: 'खाद्य कमी',
    waterShortage: 'पानी की कमी',
    medicalShortage: 'चिकित्सा कमी',
    noWarehouseRecords: 'गोदाम विश्लेषण रिकॉर्ड नहीं मिले।',
    datasetWarehouses: 'डेटासेट से जुड़े गोदाम',

    eventAnalysis: 'आपदा घटना विश्लेषण',
    eventDescription: 'व्यक्तिगत आपदा घटनाओं और उनकी संसाधन आवश्यकताओं का पता लगाएँ।',
    allWarehouses: 'सभी गोदाम',
    allStatuses: 'सभी आवंटन स्थितियाँ',
    filterEventType: 'घटना प्रकार से फ़िल्टर करें',
    noEvents: 'कोई आपदा घटना नहीं मिली',
    changeFilters: 'विश्लेषण फ़िल्टर बदलकर देखें।',
    event: 'घटना',
    type: 'प्रकार',
    date: 'तारीख',
    status: 'स्थिति',
    unknown: 'अज्ञात',
    previous: 'पिछला',
    next: 'अगला',
    page: 'पृष्ठ',
    of: 'में से',

    understanding: 'विश्लेषण को समझना',
    analyticsNote: 'ये आँकड़े ऐतिहासिक आपदा संसाधन मांग डेटासेट से गणना किए गए हैं। ये दर्ज की गई संसाधन आवश्यकताओं, आपूर्ति की गई मात्रा और अनुमानित कमी को दर्शाते हैं। ये वर्तमान गोदाम स्टॉक और लाइव आवंटन लेनदेन से अलग हैं।',
    noSummary: 'विश्लेषण सारांश उपलब्ध नहीं है।',

    createAllocation: 'संसाधन आवंटन बनाएँ',
    formDescription: 'आपातकालीन अनुरोध और संसाधन विवरण दर्ज करें।',
    emergencyRequestId: 'आपातकालीन अनुरोध ID',
    enterRequestId: 'आपातकालीन अनुरोध UUID दर्ज करें',
    existingRequest: 'मौजूदा आपातकालीन अनुरोध की ID दर्ज करें।',
    sourceWarehouse: 'स्रोत गोदाम',
    selectWarehouse: 'गोदाम चुनें',
    noWarehouses: 'कोई सक्रिय गोदाम नहीं मिला। पहले एक गोदाम जोड़ें।',
    resourceType: 'संसाधन प्रकार',
    resourceExample: 'उदाहरण: पानी, भोजन, दवा',
    resourceInventoryHelp: 'गोदाम सूची में दर्ज संसाधन प्रकार बिल्कुल वैसा ही दर्ज करें।',
    quantity: 'मात्रा',
    enterQuantity: 'मात्रा दर्ज करें',
    stockInformation: 'गोदाम स्टॉक जानकारी',
    checkingInventory: 'स्टॉक की जाँच हो रही है...',
    availableStock: 'उपलब्ध स्टॉक:',
    resourceNotFound: 'चयनित गोदाम के स्टॉक में यह संसाधन नहीं मिला।',
    insufficientInventory: 'पर्याप्त स्टॉक नहीं है',
    requested: 'अनुरोधित',
    available: 'उपलब्ध',
    noAllocationShortage: 'पर्याप्त स्टॉक न होने के कारण आवंटन नहीं बनाया गया।',
    notes: 'टिप्पणियाँ',
    optionalNotes: 'वैकल्पिक टिप्पणियाँ जोड़ें...',
    cancelButton: 'रद्द करें',
    processing: 'प्रक्रिया जारी है...',
    allocateResources: 'संसाधन आवंटित करें',
    closeForm: 'आवंटन फ़ॉर्म बंद करें',

    enterRequestError: 'कृपया आपातकालीन अनुरोध ID दर्ज करें।',
    selectWarehouseError: 'कृपया गोदाम चुनें।',
    enterResourceError: 'कृपया संसाधन प्रकार दर्ज करें।',
    quantityError: 'मात्रा शून्य से अधिक होनी चाहिए।',
    insufficientStock: 'पर्याप्त स्टॉक उपलब्ध नहीं है।',
    allocationSuccess: 'संसाधन सफलतापूर्वक आवंटित किए गए।',
    allocationFailed: 'आवंटन पूरा नहीं किया जा सका।',
    genericError: 'कुछ गलत हुआ। कृपया पुनः प्रयास करें।',

    allocationHistory: 'आवंटन इतिहास',
    historyDescription: 'आपके डेटाबेस से संसाधन आवंटन रिकॉर्ड।',
    searchAllocations: 'आवंटन खोजें...',
    allStatusesFilter: 'सभी स्थितियाँ',
    loadingRecords: 'आवंटन रिकॉर्ड लोड हो रहे हैं...',
    unableAllocations: 'आवंटन लोड नहीं हो सके',
    backendHelp: 'Backend कनेक्शन जाँचें और पुनः प्रयास करें।',
    retry: 'पुनः प्रयास करें',
    noRecords: 'कोई आवंटन रिकॉर्ड नहीं मिला',
    createFirst: 'यहाँ देखने के लिए अपना पहला संसाधन आवंटन बनाएँ।',
    changeSearch: 'अपनी खोज या स्थिति फ़िल्टर बदलें।',
    resource: 'संसाधन',
    emergencyRequest: 'आपातकालीन अनुरोध',
    createdAt: 'बनाने का समय',
    id: 'ID',
    allocationRecords: 'आवंटन रिकॉर्ड',
    liveRecords: 'लाइव डेटाबेस रिकॉर्ड',

    allocationProcess: 'आवंटन प्रक्रिया',
    processDescription: 'आवंटन सफल होने पर backend गोदाम के स्टॉक से आवंटित मात्रा घटाता है और आवंटन रिकॉर्ड बनाता है। यदि स्टॉक पर्याप्त नहीं है, तो आवंटन बनाए बिना कमी की जानकारी लौटाता है।',

    all: 'सभी',
    unknownStatus: 'अज्ञात स्थिति',
  },
}

// ======================================================
// HELPERS
// ======================================================

const initialForm = {
  emergency_request_id: '',
  warehouse_id: '',
  resource_type: '',
  quantity: '',
  notes: '',
}

const statusStyles = {
  allocated: 'bg-blue-50 text-blue-700 ring-blue-200',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
}

function formatDate(value, locale) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatQuantity(value, locale) {
  return Number(value || 0).toLocaleString(locale, {
    maximumFractionDigits: 2,
  })
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(1)}%`
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.detail ||
    error?.message ||
    fallback
  )
}

// ======================================================
// REUSABLE COMPONENTS
// ======================================================

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status, tr }) {
  const normalized = (status || 'unknown').toLowerCase()

  const translated = {
    allocated: tr('allocated'),
    delivered: tr('delivered'),
    cancelled: tr('cancelled'),
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ${
        statusStyles[normalized] ||
        'bg-slate-100 text-slate-600 ring-slate-200'
      }`}
    >
      {translated[normalized] || status || tr('unknownStatus')}
    </span>
  )
}

function DemandMetricCard({ title, metric, icon: Icon, color, tr, locale }) {
  const styles = {
    orange: {
      icon: 'bg-orange-50 text-orange-600',
      progress: 'bg-orange-500',
    },
    blue: {
      icon: 'bg-blue-50 text-blue-600',
      progress: 'bg-blue-500',
    },
    purple: {
      icon: 'bg-purple-50 text-purple-600',
      progress: 'bg-purple-500',
    },
  }

  const style = styles[color] || styles.blue

  const fulfilment = Math.min(
    100,
    Math.max(0, Number(metric?.fulfilment_percent || 0))
  )

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {formatQuantity(metric?.required, locale)}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {tr('required')} ({metric?.unit || tr('units')})
          </p>
        </div>

        <div className={`rounded-xl p-3 ${style.icon}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">{tr('supplied')}</span>

          <span className="font-semibold text-emerald-600">
            {formatQuantity(metric?.supplied, locale)}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-slate-500">{tr('shortage')}</span>

          <span className="font-semibold text-red-600">
            {formatQuantity(metric?.shortage, locale)}
          </span>
        </div>

        <div className="pt-1">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-slate-500">{tr('fulfilment')}</span>

            <span className="font-bold text-slate-700">
              {formatPercent(metric?.fulfilment_percent)}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${style.progress}`}
              style={{ width: `${fulfilment}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function AnalyticsStatusCard({ title, value, color, tr, locale }) {
  const styles = {
    red: 'bg-red-50 text-red-700 border-red-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  }

  return (
    <div className={`rounded-xl border p-4 ${styles[color]}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>

      <p className="mt-2 text-2xl font-bold">
        {formatQuantity(value, locale)}
      </p>

      <p className="mt-1 text-xs opacity-70">{tr('eventRecords')}</p>
    </div>
  )
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function ResourceAllocation() {
  const { language } = useLanguage()

  const locale = localeMap[language] || 'en-IN'

  const tr = useCallback(
    (key) => {
      return (
        translations[language]?.[key] ||
        translations.en[key] ||
        key
      )
    },
    [language]
  )

  const [allocations, setAllocations] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [inventory, setInventory] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [inventoryLoading, setInventoryLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [shortage, setShortage] = useState(null)

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(initialForm)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [analyticsSummary, setAnalyticsSummary] = useState(null)
  const [warehouseAnalytics, setWarehouseAnalytics] = useState([])
  const [eventAnalytics, setEventAnalytics] = useState([])
  const [analyticsTotal, setAnalyticsTotal] = useState(0)

  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState('')

  const [eventPage, setEventPage] = useState(0)
  const [eventWarehouseFilter, setEventWarehouseFilter] = useState('')
  const [eventStatusFilter, setEventStatusFilter] = useState('')
  const [eventTypeFilter, setEventTypeFilter] = useState('')

  const [mapEvents, setMapEvents] = useState([])
  const [mapLoading, setMapLoading] = useState(true)
  const [mapError, setMapError] = useState('')
  const [mapSeverityFilter, setMapSeverityFilter] = useState('all')

  const EVENT_PAGE_SIZE = 10

  // ======================================================
  // LIVE ALLOCATION DATA
  // ======================================================

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [allocationResponse, warehouseResponse] =
        await Promise.all([
          resourceService.getAll(),
          warehouseService.getAll(),
        ])

      setAllocations(
        Array.isArray(allocationResponse.data)
          ? allocationResponse.data
          : []
      )

      setWarehouses(
        Array.isArray(warehouseResponse.data)
          ? warehouseResponse.data
          : []
      )
    } catch (err) {
      setError(getErrorMessage(err, tr('genericError')))
    } finally {
      setLoading(false)
    }
  }, [tr])

  // ======================================================
  // HISTORICAL ANALYTICS
  // ======================================================

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true)
    setAnalyticsError('')

    try {
      const [summaryResponse, warehouseResponse] =
        await Promise.all([
          resourceService.getAnalyticsSummary(),
          resourceService.getWarehouseAnalytics(),
        ])

      setAnalyticsSummary(summaryResponse.data)

      setWarehouseAnalytics(
        Array.isArray(warehouseResponse.data)
          ? warehouseResponse.data
          : []
      )
    } catch (err) {
      setAnalyticsError(getErrorMessage(err, tr('genericError')))
    } finally {
      setAnalyticsLoading(false)
    }
  }, [tr])

  const loadEventAnalytics = useCallback(async () => {
    try {
      const params = {
        skip: eventPage * EVENT_PAGE_SIZE,
        limit: EVENT_PAGE_SIZE,
      }

      if (eventWarehouseFilter) {
        params.warehouse_id = eventWarehouseFilter
      }

      if (eventStatusFilter) {
        params.allocation_status = eventStatusFilter
      }

      if (eventTypeFilter) {
        params.event_type = eventTypeFilter
      }

      const response = await resourceService.getEventAnalytics(params)

      setEventAnalytics(
        Array.isArray(response.data?.events)
          ? response.data.events
          : []
      )

      setAnalyticsTotal(Number(response.data?.total || 0))
    } catch (err) {
      setAnalyticsError(getErrorMessage(err, tr('genericError')))
      setEventAnalytics([])
    }
  }, [
    eventPage,
    eventWarehouseFilter,
    eventStatusFilter,
    eventTypeFilter,
    tr,
  ])

  // ======================================================
  // MAP DATA
  // ======================================================

  const loadMapEvents = useCallback(async () => {
    setMapLoading(true)
    setMapError('')

    try {
      const response = await analyzerService.getMapLocations()

      setMapEvents(
        Array.isArray(response.data?.events)
          ? response.data.events
          : []
      )
    } catch (err) {
      setMapError(getErrorMessage(err, tr('genericError')))
    } finally {
      setMapLoading(false)
    }
  }, [tr])

  const filteredMapEvents = useMemo(() => {
    if (mapSeverityFilter === 'all') {
      return mapEvents
    }

    return mapEvents.filter(
      (event) =>
        (event.severity || '').toLowerCase() === mapSeverityFilter
    )
  }, [mapEvents, mapSeverityFilter])

  // ======================================================
  // INITIAL LOADING
  // ======================================================

  useEffect(() => {
    loadData()
    loadAnalytics()
    loadMapEvents()
  }, [loadData, loadAnalytics, loadMapEvents])

  useEffect(() => {
    loadEventAnalytics()
  }, [loadEventAnalytics])

  // ======================================================
  // INVENTORY LOADING
  // ======================================================

  useEffect(() => {
    let active = true

    async function loadInventory() {
      if (!form.warehouse_id) {
        setInventory([])
        return
      }

      setInventoryLoading(true)

      try {
        const response = await warehouseService.getInventory(
          form.warehouse_id
        )

        if (active) {
          setInventory(
            Array.isArray(response.data) ? response.data : []
          )
        }
      } catch {
        if (active) setInventory([])
      } finally {
        if (active) setInventoryLoading(false)
      }
    }

    loadInventory()

    return () => {
      active = false
    }
  }, [form.warehouse_id])

  // ======================================================
  // CALCULATIONS
  // ======================================================

  const selectedInventory = useMemo(() => {
    if (!form.resource_type.trim()) return null

    return inventory.find(
      (item) =>
        item.resource_type?.trim().toLowerCase() ===
        form.resource_type.trim().toLowerCase()
    )
  }, [inventory, form.resource_type])

  const stats = useMemo(() => {
    const total = allocations.length

    const allocated = allocations.filter(
      (item) => item.status === 'allocated'
    ).length

    const delivered = allocations.filter(
      (item) => item.status === 'delivered'
    ).length

    const cancelled = allocations.filter(
      (item) => item.status === 'cancelled'
    ).length

    const totalQuantity = allocations
      .filter((item) => item.status !== 'cancelled')
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0)

    return {
      total,
      allocated,
      delivered,
      cancelled,
      totalQuantity,
    }
  }, [allocations])

  const filteredAllocations = useMemo(() => {
    const query = search.trim().toLowerCase()

    return allocations.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.id,
          item.emergency_request_id,
          item.warehouse_id,
          item.resource_type,
          item.notes,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )

      const matchesStatus =
        statusFilter === 'all' ||
        item.status?.toLowerCase() === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [allocations, search, statusFilter])

  // ======================================================
  // FORM HANDLERS
  // ======================================================

  function updateField(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
    setShortage(null)
  }

  function closeForm() {
    setShowForm(false)
    setForm(initialForm)
    setInventory([])
    setShortage(null)
  }

  async function handleAllocate(event) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setShortage(null)

    if (!form.emergency_request_id.trim()) {
      setError(tr('enterRequestError'))
      return
    }

    if (!form.warehouse_id) {
      setError(tr('selectWarehouseError'))
      return
    }

    if (!form.resource_type.trim()) {
      setError(tr('enterResourceError'))
      return
    }

    const quantity = Number(form.quantity)

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError(tr('quantityError'))
      return
    }

    setSubmitting(true)

    try {
      const response = await resourceService.allocate({
        emergency_request_id: form.emergency_request_id.trim(),
        warehouse_id: form.warehouse_id,
        resource_type: form.resource_type.trim(),
        quantity,
        notes: form.notes.trim() || null,
      })

      const result = response.data

      if (result.shortage) {
        setShortage(result.shortage)
        setError(result.message || tr('insufficientStock'))

        const inventoryResponse = await warehouseService.getInventory(
          form.warehouse_id
        )

        setInventory(
          Array.isArray(inventoryResponse.data)
            ? inventoryResponse.data
            : []
        )

        return
      }

      if (result.allocation) {
        setSuccess(result.message || tr('allocationSuccess'))

        await loadData()
        closeForm()
      } else {
        setError(result.message || tr('allocationFailed'))
      }
    } catch (err) {
      setError(getErrorMessage(err, tr('genericError')))
    } finally {
      setSubmitting(false)
    }
  }

  function updateAnalyticsFilter(setter, value) {
    setter(value)
    setEventPage(0)
  }

  const totalEventPages = Math.max(
    1,
    Math.ceil(analyticsTotal / EVENT_PAGE_SIZE)
  )

  const summaryStatus = analyticsSummary?.allocation_status || {}

  // ======================================================
  // PAGE UI
  // ======================================================

  return (
    <div className="space-y-6 pb-8">

      {/* PAGE HEADING */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
              <Boxes size={22} />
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
            onClick={() => {
              loadData()
              loadAnalytics()
              loadEventAnalytics()
              loadMapEvents()
            }}
            disabled={loading || analyticsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading || analyticsLoading || mapLoading
                  ? 'animate-spin'
                  : ''
              }
            />
            {tr('refresh')}
          </button>

          <button
            onClick={() => {
              setShowForm(true)
              setError('')
              setSuccess('')
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={17} />
            {tr('newAllocation')}
          </button>
        </div>
      </div>

      {/* NOTIFICATIONS */}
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

      {/* LIVE ALLOCATION STATISTICS */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {tr('liveOverview')}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title={tr('totalAllocations')}
            value={formatQuantity(stats.total, locale)}
            subtitle={tr('allRecorded')}
            icon={Boxes}
            color="blue"
          />

          <StatCard
            title={tr('allocated')}
            value={formatQuantity(stats.allocated, locale)}
            subtitle={tr('resourcesAllocated')}
            icon={Package}
            color="purple"
          />

          <StatCard
            title={tr('delivered')}
            value={formatQuantity(stats.delivered, locale)}
            subtitle={tr('markedDelivered')}
            icon={Truck}
            color="green"
          />

          <StatCard
            title={tr('cancelled')}
            value={formatQuantity(stats.cancelled, locale)}
            subtitle={tr('cancelledAllocations')}
            icon={AlertTriangle}
            color="red"
          />

          <StatCard
            title={tr('totalQuantity')}
            value={formatQuantity(stats.totalQuantity, locale)}
            subtitle={tr('excludingCancelled')}
            icon={ArrowDownToLine}
            color="orange"
          />
        </div>
      </div>

      {/* DISASTER AND WAREHOUSE MAP */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
                <MapPin size={21} />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {tr('mapTitle')}
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {tr('mapDescription')}
            </p>
          </div>

          <select
            value={mapSeverityFilter}
            onChange={(event) => setMapSeverityFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            aria-label={tr('mapTitle')}
          >
            <option value="all">{tr('allSeverity')}</option>
            <option value="critical">{tr('critical')}</option>
            <option value="high">{tr('high')}</option>
            <option value="moderate">{tr('moderate')}</option>
            <option value="low">{tr('low')}</option>
          </select>
        </div>

        {mapLoading ? (
          <div className="flex items-center justify-center rounded-xl bg-slate-50 py-16 text-sm text-slate-500">
            <RefreshCw
              size={20}
              className="mr-2 animate-spin text-blue-600"
            />
            {tr('loadingMap')}
          </div>
        ) : mapError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle size={17} />
              {tr('unableMap')}
            </div>

            <p className="mt-1">{mapError}</p>

            <button
              onClick={loadMapEvents}
              className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              {tr('retryMap')}
            </button>
          </div>
        ) : (
          <DisasterMap
            warehouses={warehouses}
            events={filteredMapEvents}
            height="560px"
          />
        )}

        {!mapLoading && !mapError && (
          <p className="text-xs text-slate-500">
            {tr('showing')} {formatQuantity(filteredMapEvents.length, locale)}{' '}
            {tr('disasterEvents')} {formatQuantity(warehouses.length, locale)}{' '}
            {tr('registeredWarehouses')} {tr('selectMarker')}
          </p>
        )}
      </section>

      {/* HISTORICAL DISASTER RESOURCE ANALYTICS */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-indigo-100 p-2 text-indigo-700">
                <BarChart3 size={21} />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {tr('analyticsTitle')}
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {tr('analyticsDescription')}
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <Database size={14} />
            {tr('historicalAnalysis')}
          </span>
        </div>

        {analyticsLoading ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
            <RefreshCw size={23} className="animate-spin text-blue-600" />

            <span className="ml-3 text-sm text-slate-500">
              {tr('loadingAnalytics')}
            </span>
          </div>
        ) : analyticsError && !analyticsSummary ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center gap-2 font-semibold text-red-700">
              <AlertCircle size={18} />
              {tr('unableAnalytics')}
            </div>

            <p className="mt-2 text-sm text-red-600">
              {analyticsError}
            </p>

            <button
              onClick={() => {
                loadAnalytics()
                loadEventAnalytics()
              }}
              className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              {tr('retryAnalytics')}
            </button>
          </div>
        ) : analyticsSummary ? (
          <>
            {/* EVENT SUMMARY */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title={tr('totalEvents')}
                value={formatQuantity(analyticsSummary.total_events, locale)}
                subtitle={tr('historicalEvents')}
                icon={Activity}
                color="blue"
              />

              <AnalyticsStatusCard
                title={tr('notSupplied')}
                value={summaryStatus.not_supplied}
                color="red"
                tr={tr}
                locale={locale}
              />

              <AnalyticsStatusCard
                title={tr('partiallySupplied')}
                value={summaryStatus.partially_supplied}
                color="orange"
                tr={tr}
                locale={locale}
              />

              <AnalyticsStatusCard
                title={tr('fullySupplied')}
                value={summaryStatus.fully_supplied}
                color="green"
                tr={tr}
                locale={locale}
              />
            </div>

            {/* RESOURCE DEMAND */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  {tr('requirementAnalysis')}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {tr('requirementDescription')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <DemandMetricCard
                  title={tr('foodRequirements')}
                  metric={analyticsSummary.food}
                  icon={Package}
                  color="orange"
                  tr={tr}
                  locale={locale}
                />

                <DemandMetricCard
                  title={tr('waterRequirements')}
                  metric={analyticsSummary.water}
                  icon={Droplets}
                  color="blue"
                  tr={tr}
                  locale={locale}
                />

                <DemandMetricCard
                  title={tr('medicalRequirements')}
                  metric={analyticsSummary.medical}
                  icon={HeartPulse}
                  color="purple"
                  tr={tr}
                  locale={locale}
                />
              </div>
            </div>

            {/* WAREHOUSE ANALYTICS */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center gap-2">
                  <MapPin size={19} className="text-blue-600" />

                  <h3 className="text-lg font-bold text-slate-900">
                    {tr('warehouseAnalysis')}
                  </h3>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {tr('warehouseDescription')}
                </p>
              </div>

              {warehouseAnalytics.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  {tr('noWarehouseRecords')}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <th className="px-5 py-4">{tr('warehouse')}</th>
                        <th className="px-5 py-4">{tr('events')}</th>
                        <th className="px-5 py-4">{tr('foodShortage')}</th>
                        <th className="px-5 py-4">{tr('waterShortage')}</th>
                        <th className="px-5 py-4">{tr('medicalShortage')}</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {warehouseAnalytics.map((warehouse, index) => (
                        <tr
                          key={warehouse.warehouse_id || index}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {warehouse.warehouse_id}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {warehouse.warehouse_city || '—'}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                            {formatQuantity(warehouse.total_events, locale)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(warehouse.food?.shortage, locale)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(warehouse.water?.shortage, locale)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(warehouse.medical?.shortage, locale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                {formatQuantity(warehouseAnalytics.length, locale)}{' '}
                {tr('datasetWarehouses')}
              </div>
            </div>

            {/* DISASTER EVENT ANALYTICS */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {tr('eventAnalysis')}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {tr('eventDescription')}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <select
                    value={eventWarehouseFilter}
                    onChange={(event) =>
                      updateAnalyticsFilter(
                        setEventWarehouseFilter,
                        event.target.value
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">{tr('allWarehouses')}</option>

                    {warehouseAnalytics.map((warehouse) => (
                      <option
                        key={warehouse.warehouse_id}
                        value={warehouse.warehouse_id}
                      >
                        {warehouse.warehouse_id}
                      </option>
                    ))}
                  </select>

                  <select
                    value={eventStatusFilter}
                    onChange={(event) =>
                      updateAnalyticsFilter(
                        setEventStatusFilter,
                        event.target.value
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">{tr('allStatuses')}</option>
                    <option value="NOT SUPPLIED">{tr('notSupplied')}</option>
                    <option value="PARTIALLY SUPPLIED">
                      {tr('partiallySupplied')}
                    </option>
                    <option value="FULLY SUPPLIED">
                      {tr('fullySupplied')}
                    </option>
                  </select>

                  <input
                    value={eventTypeFilter}
                    onChange={(event) =>
                      updateAnalyticsFilter(
                        setEventTypeFilter,
                        event.target.value
                      )
                    }
                    placeholder={tr('filterEventType')}
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {eventAnalytics.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <Package size={28} className="text-slate-300" />

                  <p className="mt-3 font-semibold text-slate-700">
                    {tr('noEvents')}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {tr('changeFilters')}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1250px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <th className="px-5 py-4">{tr('event')}</th>
                        <th className="px-5 py-4">{tr('type')}</th>
                        <th className="px-5 py-4">{tr('date')}</th>
                        <th className="px-5 py-4">{tr('warehouse')}</th>
                        <th className="px-5 py-4">{tr('foodShortage')}</th>
                        <th className="px-5 py-4">{tr('waterShortage')}</th>
                        <th className="px-5 py-4">{tr('medicalShortage')}</th>
                        <th className="px-5 py-4">{tr('status')}</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {eventAnalytics.map((event, index) => (
                        <tr
                          key={event.event_id || index}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="max-w-48 truncate font-semibold text-slate-800">
                              {event.event_name || event.event_id}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {event.event_id}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-700">
                            {event.event_type || '—'}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                            {event.event_date
                              ? new Date(event.event_date).toLocaleDateString(locale)
                              : '—'}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-700">
                              {event.nearest_warehouse_id || '—'}
                            </p>

                            <p className="text-xs text-slate-400">
                              {event.nearest_warehouse_city || ''}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(event.food_shortage, locale)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(event.water_shortage, locale)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-red-600">
                            {formatQuantity(event.medical_shortage, locale)}
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                              {event.allocation_status === 'NOT SUPPLIED'
                                ? tr('notSupplied')
                                : event.allocation_status === 'PARTIALLY SUPPLIED'
                                  ? tr('partiallySupplied')
                                  : event.allocation_status === 'FULLY SUPPLIED'
                                    ? tr('fullySupplied')
                                    : event.allocation_status || tr('unknown')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* EVENT PAGINATION */}
              <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  {tr('showing')}{' '}
                  {formatQuantity(
                    analyticsTotal === 0
                      ? 0
                      : eventPage * EVENT_PAGE_SIZE + 1,
                    locale
                  )}
                  {' – '}
                  {formatQuantity(
                    Math.min(
                      (eventPage + 1) * EVENT_PAGE_SIZE,
                      analyticsTotal
                    ),
                    locale
                  )}
                  {' / '}
                  {formatQuantity(analyticsTotal, locale)}{' '}
                  {tr('eventRecords')}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setEventPage((previous) =>
                        Math.max(0, previous - 1)
                      )
                    }
                    disabled={eventPage === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    {tr('previous')}
                  </button>

                  <span className="px-2 text-sm text-slate-500">
                    {tr('page')} {formatQuantity(eventPage + 1, locale)}{' '}
                    {tr('of')} {formatQuantity(totalEventPages, locale)}
                  </span>

                  <button
                    onClick={() =>
                      setEventPage((previous) =>
                        Math.min(totalEventPages - 1, previous + 1)
                      )
                    }
                    disabled={eventPage >= totalEventPages - 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {tr('next')}
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* ANALYTICS NOTE */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white p-2 text-indigo-600">
                  <TrendingDown size={18} />
                </div>

                <div>
                  <h4 className="font-semibold text-indigo-900">
                    {tr('understanding')}
                  </h4>

                  <p className="mt-1 text-sm leading-6 text-indigo-800">
                    {tr('analyticsNote')}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {tr('noSummary')}
          </div>
        )}
      </section>

      {/* RESOURCE ALLOCATION FORM */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {tr('createAllocation')}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {tr('formDescription')}
              </p>
            </div>

            <button
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label={tr('closeForm')}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleAllocate} className="space-y-5 p-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {tr('emergencyRequestId')} *
                </label>

                <input
                  name="emergency_request_id"
                  value={form.emergency_request_id}
                  onChange={updateField}
                  placeholder={tr('enterRequestId')}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  {tr('existingRequest')}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {tr('sourceWarehouse')} *
                </label>

                <select
                  name="warehouse_id"
                  value={form.warehouse_id}
                  onChange={updateField}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="">{tr('selectWarehouse')}</option>

                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name} — {warehouse.address}
                    </option>
                  ))}
                </select>

                {warehouses.length === 0 && (
                  <p className="mt-1.5 text-xs text-orange-600">
                    {tr('noWarehouses')}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {tr('resourceType')} *
                </label>

                <input
                  name="resource_type"
                  value={form.resource_type}
                  onChange={updateField}
                  placeholder={tr('resourceExample')}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  {tr('resourceInventoryHelp')}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {tr('quantity')} *
                </label>

                <input
                  type="number"
                  name="quantity"
                  min="0.01"
                  step="any"
                  value={form.quantity}
                  onChange={updateField}
                  placeholder={tr('enterQuantity')}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            {form.warehouse_id && form.resource_type.trim() && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                  <Package size={17} />
                  {tr('stockInformation')}
                </div>

                {inventoryLoading ? (
                  <p className="mt-2 text-sm text-blue-600">
                    {tr('checkingInventory')}
                  </p>
                ) : selectedInventory ? (
                  <p className="mt-2 text-sm text-blue-700">
                    {tr('availableStock')}{' '}
                    <strong>
                      {formatQuantity(selectedInventory.quantity, locale)}{' '}
                      {selectedInventory.unit}
                    </strong>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-blue-700">
                    {tr('resourceNotFound')}
                  </p>
                )}
              </div>
            )}

            {shortage && (
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-orange-800">
                  <AlertTriangle size={18} />
                  {tr('insufficientInventory')}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-orange-600">{tr('requested')}</p>
                    <p className="mt-1 font-bold text-orange-900">
                      {formatQuantity(shortage.requested_quantity, locale)}
                    </p>
                  </div>

                  <div>
                    <p className="text-orange-600">{tr('available')}</p>
                    <p className="mt-1 font-bold text-orange-900">
                      {formatQuantity(shortage.available_quantity, locale)}
                    </p>
                  </div>

                  <div>
                    <p className="text-orange-600">{tr('shortage')}</p>
                    <p className="mt-1 font-bold text-red-700">
                      {formatQuantity(shortage.shortage_quantity, locale)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-orange-700">
                  {tr('noAllocationShortage')}
                </p>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {tr('notes')}
              </label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={updateField}
                rows={3}
                placeholder={tr('optionalNotes')}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                {tr('cancelButton')}
              </button>

              <button
                type="submit"
                disabled={submitting || warehouses.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    {tr('processing')}
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {tr('allocateResources')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ALLOCATION HISTORY */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {tr('allocationHistory')}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {tr('historyDescription')}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={tr('searchAllocations')}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="all">{tr('allStatusesFilter')}</option>
              <option value="allocated">{tr('allocated')}</option>
              <option value="delivered">{tr('delivered')}</option>
              <option value="cancelled">{tr('cancelled')}</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={28} className="animate-spin text-blue-600" />

            <p className="mt-3 text-sm text-slate-500">
              {tr('loadingRecords')}
            </p>
          </div>
        ) : error && allocations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle size={32} className="text-red-400" />

            <p className="mt-3 font-semibold text-slate-700">
              {tr('unableAllocations')}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {tr('backendHelp')}
            </p>

            <button
              onClick={loadData}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              {tr('retry')}
            </button>
          </div>
        ) : filteredAllocations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <Package size={28} className="text-slate-400" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {tr('noRecords')}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {allocations.length === 0
                ? tr('createFirst')
                : tr('changeSearch')}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">{tr('resource')}</th>
                    <th className="px-5 py-4">{tr('quantity')}</th>
                    <th className="px-5 py-4">{tr('emergencyRequest')}</th>
                    <th className="px-5 py-4">{tr('warehouse')}</th>
                    <th className="px-5 py-4">{tr('status')}</th>
                    <th className="px-5 py-4">{tr('createdAt')}</th>
                    <th className="px-5 py-4">{tr('notes')}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredAllocations.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold capitalize text-slate-800">
                          {item.resource_type}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {tr('id')}: {item.id?.slice(0, 8)}...
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                        {formatQuantity(item.quantity, locale)} {item.unit}
                      </td>

                      <td className="px-5 py-4">
                        <p
                          className="max-w-40 truncate text-sm text-slate-700"
                          title={item.emergency_request_id}
                        >
                          {item.emergency_request_id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p
                          className="max-w-40 truncate text-sm text-slate-700"
                          title={item.warehouse_id}
                        >
                          {item.warehouse_id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} tr={tr} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                        {formatDate(item.created_at, locale)}
                      </td>

                      <td
                        className="max-w-48 truncate px-5 py-4 text-sm text-slate-500"
                        title={item.notes || ''}
                      >
                        {item.notes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <span>
                {tr('showing')} {formatQuantity(filteredAllocations.length, locale)}{' '}
                {tr('of')} {formatQuantity(allocations.length, locale)}{' '}
                {tr('allocationRecords')}
              </span>

              <span className="flex items-center gap-2">
                <Activity size={15} />
                {tr('liveRecords')}
              </span>
            </div>
          </>
        )}
      </div>

      {/* ALLOCATION PROCESS INFORMATION */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-blue-600">
            <Clock size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-blue-900">
              {tr('allocationProcess')}
            </h3>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              {tr('processDescription')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}