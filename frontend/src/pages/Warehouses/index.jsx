import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  Warehouse, MapPin, Package, Plus, Search, RefreshCw,
  Phone, User, Navigation, X, Eye, Boxes, CheckCircle,
  AlertCircle, Loader2, Clock, Building2, ArrowLeft,
  LocateFixed, PackageCheck, AlertTriangle, TrendingUp,
  Filter, Crosshair,
} from 'lucide-react'

import {
  getAll,
  getById,
  create,
  getNearest,
  addInventory,
  getInventory,
} from '../../services/warehouseService'

import { useLanguage } from '../../context/LanguageContext'

// =====================================================
// TRANSLATIONS
// =====================================================

const warehouseTranslations = {
  en: {
    resourceManagement: 'Resource Management',
    title: 'Warehouse Management',
    description: 'Manage storage facilities, resources and inventory across locations.',
    refresh: 'Refresh',
    addWarehouse: 'Add Warehouse',
    totalWarehouses: 'Total Warehouses',
    registeredFacilities: 'Registered facilities',
    activeWarehouses: 'Active Warehouses',
    currentlyOperational: 'Currently operational',
    inventoryTypes: 'Inventory Types',
    selectedWarehouse: 'In selected warehouse',
    selectWarehouse: 'Select a warehouse to view',
    totalStock: 'Total Stock',
    combinedQuantities: 'Combined quantities in selected warehouse',
    warehouses: 'Warehouses',
    findNearest: 'Find Nearest',
    warehouseDetails: 'Warehouse Details',
    searchWarehouse: 'Search by warehouse name, address, contact person or phone...',
    registeredWarehouses: 'Registered Warehouses',
    manageFacilities: 'View and manage your storage facilities.',
    warehouseCount: 'warehouses',
    loading: 'Loading warehouses...',
    noSearchMatch: 'No warehouses match your search.',
    noWarehouses: 'No warehouses registered yet.',
    tryAnotherSearch: 'Try another warehouse name or address.',
    registerFirst: 'Register your first warehouse to get started.',
    active: 'Active',
    inactive: 'Inactive',
    viewDetails: 'View Details',
    latitude: 'Latitude',
    longitude: 'Longitude',
    contactPerson: 'Contact Person',
    contactNumber: 'Contact Number',
    registeredOn: 'Registered On',
    notAvailable: 'Not available',
    notProvided: 'Not provided',
    findNearestTitle: 'Find Nearest Warehouse',
    coordinatesDescription: 'Enter your location coordinates to find the closest warehouse.',
    detectingLocation: 'Detecting location...',
    useCurrentLocation: 'Use My Current Location',
    searching: 'Searching...',
    findNearestWarehouse: 'Find Nearest Warehouse',
    howItWorks: 'How it works',
    distanceExplanation: 'The system compares your coordinates with active warehouses using the Haversine distance formula and returns the closest matching warehouse.',
    locationPermission: 'Current location detection requires browser location permission and a secure connection (HTTPS or localhost).',
    searchResult: 'Search Result',
    findingNearest: 'Finding nearest warehouse...',
    nearestFound: 'Nearest Warehouse Found',
    distance: 'Distance',
    status: 'Status',
    contactPersonMissing: 'Contact person not provided',
    phoneMissing: 'Phone not provided',
    viewWarehouseDetails: 'View Warehouse Details',
    noResult: 'No search result yet.',
    enterCoordinates: 'Enter coordinates or use your current location to find the nearest warehouse.',
    backToWarehouses: 'Back to Warehouses',
    loadingDetails: 'Loading warehouse details...',
    resourceTypes: 'Resource Types',
    registeredInventory: 'Registered inventory items',
    combinedQuantity: 'Combined quantities',
    lowStockItems: 'Low Stock Items',
    quantityUpTo: 'Quantity up to',
    outOfStock: 'Out of Stock',
    zeroQuantity: 'Items with zero quantity',
    inventorySummary: 'Inventory quantity summary',
    groupedUnits: 'Stock quantities grouped by measurement unit.',
    totalIn: 'Total in',
    warehouseInventory: 'Warehouse Inventory',
    inventoryDescription: 'Search, monitor and manage resources stored in this warehouse.',
    addUpdateInventory: 'Add / Update Inventory',
    searchResource: 'Search resource type or unit...',
    allStock: 'All stock statuses',
    available: 'Available',
    lowStock: 'Low stock',
    noInventory: 'No inventory recorded.',
    addResources: 'Add resources to this warehouse to start tracking stock.',
    noMatchingInventory: 'No matching inventory found.',
    changeFilters: 'Try changing your search or stock filter.',
    resourceType: 'Resource Type',
    quantity: 'Quantity',
    unit: 'Unit',
    stockStatus: 'Stock Status',
    lastUpdated: 'Last Updated',
    showing: 'Showing',
    of: 'of',
    inventoryItems: 'inventory items',
    lowThreshold: 'Low-stock threshold:',
    units: 'units',
    registerNew: 'Register New Warehouse',
    warehouseName: 'Warehouse Name',
    address: 'Address',
    enterWarehouseName: 'Enter warehouse name',
    enterAddress: 'Enter complete warehouse address',
    enterContact: 'Enter contact person name',
    enterPhone: 'Enter contact phone number',
    cancel: 'Cancel',
    registering: 'Registering...',
    registerWarehouse: 'Register Warehouse',
    addInventoryTitle: 'Add / Update Inventory',
    resourceTypeLabel: 'Resource Type',
    exampleResources: 'Example: food, water, medicine',
    enterQuantity: 'Enter available quantity',
    exampleUnits: 'Example: kg, litres, boxes, units',
    duplicateNote: 'If the resource type already exists in this warehouse, its quantity and unit will be updated rather than creating a duplicate entry.',
    saving: 'Saving...',
    saveInventory: 'Save Inventory',
    close: 'Close',
    warehouseSuccess: 'Warehouse registered successfully!',
    inventorySuccess: 'Inventory saved successfully!',
    validLatitude: 'Please enter a valid latitude between -90 and 90.',
    validLongitude: 'Please enter a valid longitude between -180 and 180.',
    requiredWarehouse: 'Warehouse name and address are required.',
    validQuantity: 'Please enter a valid quantity greater than or equal to zero.',
    requiredResource: 'Resource type and unit are required.',
    validCoordinates: 'Please enter valid latitude (-90 to 90) and longitude (-180 to 180).',
    noGeolocation: 'Your browser does not support location detection.',
    permissionDenied: 'Location permission denied. Please allow location access in your browser.',
    locationUnavailable: 'Your current location could not be determined.',
    locationTimeout: 'Location request timed out. Please try again.',
    locationFailed: 'Unable to access your current location.',
    outOfStockStatus: 'Out of stock',
    error: 'Something went wrong. Please try again.',
  },

  ta: {
    resourceManagement: 'வள மேலாண்மை',
    title: 'கிடங்கு மேலாண்மை',
    description: 'பல்வேறு இடங்களில் உள்ள சேமிப்பு வசதிகள், வளங்கள் மற்றும் சரக்குகளை நிர்வகிக்கவும்.',
    refresh: 'புதுப்பிக்கவும்',
    addWarehouse: 'கிடங்கைச் சேர்க்கவும்',
    totalWarehouses: 'மொத்த கிடங்குகள்',
    registeredFacilities: 'பதிவு செய்யப்பட்ட வசதிகள்',
    activeWarehouses: 'செயல்பாட்டிலுள்ள கிடங்குகள்',
    currentlyOperational: 'தற்போது செயல்பாட்டில் உள்ளது',
    inventoryTypes: 'சரக்கு வகைகள்',
    selectedWarehouse: 'தேர்ந்தெடுக்கப்பட்ட கிடங்கில்',
    selectWarehouse: 'பார்க்க ஒரு கிடங்கைத் தேர்ந்தெடுக்கவும்',
    totalStock: 'மொத்த இருப்பு',
    combinedQuantities: 'தேர்ந்தெடுக்கப்பட்ட கிடங்கின் மொத்த அளவு',
    warehouses: 'கிடங்குகள்',
    findNearest: 'அருகிலுள்ள கிடங்கைத் தேடுக',
    warehouseDetails: 'கிடங்கு விவரங்கள்',
    searchWarehouse: 'கிடங்கு பெயர், முகவரி, தொடர்பு நபர் அல்லது தொலைபேசி மூலம் தேடவும்...',
    registeredWarehouses: 'பதிவு செய்யப்பட்ட கிடங்குகள்',
    manageFacilities: 'சேமிப்பு வசதிகளைப் பார்க்கவும் நிர்வகிக்கவும்.',
    warehouseCount: 'கிடங்குகள்',
    loading: 'கிடங்குகள் ஏற்றப்படுகின்றன...',
    noSearchMatch: 'உங்கள் தேடலுக்கு பொருந்தும் கிடங்குகள் இல்லை.',
    noWarehouses: 'இதுவரை கிடங்குகள் பதிவு செய்யப்படவில்லை.',
    tryAnotherSearch: 'வேறு பெயர் அல்லது முகவரியை முயற்சிக்கவும்.',
    registerFirst: 'தொடங்க உங்கள் முதல் கிடங்கைப் பதிவு செய்யவும்.',
    active: 'செயலில் உள்ளது',
    inactive: 'செயலற்றது',
    viewDetails: 'விவரங்களைப் பார்க்கவும்',
    latitude: 'அட்சரேகை',
    longitude: 'தீர்க்கரேகை',
    contactPerson: 'தொடர்பு நபர்',
    contactNumber: 'தொடர்பு எண்',
    registeredOn: 'பதிவு செய்யப்பட்ட தேதி',
    notAvailable: 'கிடைக்கவில்லை',
    notProvided: 'வழங்கப்படவில்லை',
    findNearestTitle: 'அருகிலுள்ள கிடங்கைக் கண்டறியவும்',
    coordinatesDescription: 'அருகிலுள்ள கிடங்கைக் கண்டறிய உங்கள் இருப்பிட ஆயங்களை உள்ளிடவும்.',
    detectingLocation: 'இருப்பிடம் கண்டறியப்படுகிறது...',
    useCurrentLocation: 'எனது தற்போதைய இருப்பிடத்தைப் பயன்படுத்தவும்',
    searching: 'தேடப்படுகிறது...',
    findNearestWarehouse: 'அருகிலுள்ள கிடங்கைத் தேடவும்',
    howItWorks: 'இது எவ்வாறு செயல்படுகிறது',
    distanceExplanation: 'Haversine தூரக் கணக்கீட்டு முறையைப் பயன்படுத்தி உங்கள் இருப்பிடத்தையும் செயல்பாட்டிலுள்ள கிடங்குகளையும் ஒப்பிட்டு அருகிலுள்ள கிடங்கை அமைப்பு கண்டறியும்.',
    locationPermission: 'தற்போதைய இருப்பிடத்தைக் கண்டறிய உலாவி அனுமதியும் பாதுகாப்பான இணைப்பும் (HTTPS அல்லது localhost) தேவை.',
    searchResult: 'தேடல் முடிவு',
    findingNearest: 'அருகிலுள்ள கிடங்கு கண்டறியப்படுகிறது...',
    nearestFound: 'அருகிலுள்ள கிடங்கு கண்டறியப்பட்டது',
    distance: 'தூரம்',
    status: 'நிலை',
    contactPersonMissing: 'தொடர்பு நபர் வழங்கப்படவில்லை',
    phoneMissing: 'தொலைபேசி எண் வழங்கப்படவில்லை',
    viewWarehouseDetails: 'கிடங்கு விவரங்களைப் பார்க்கவும்',
    noResult: 'தேடல் முடிவு எதுவும் இல்லை.',
    enterCoordinates: 'ஆயங்களை உள்ளிடவும் அல்லது தற்போதைய இருப்பிடத்தைப் பயன்படுத்தவும்.',
    backToWarehouses: 'கிடங்குகளுக்குத் திரும்பவும்',
    loadingDetails: 'கிடங்கு விவரங்கள் ஏற்றப்படுகின்றன...',
    resourceTypes: 'வள வகைகள்',
    registeredInventory: 'பதிவு செய்யப்பட்ட சரக்கு பொருட்கள்',
    combinedQuantity: 'மொத்த அளவுகள்',
    lowStockItems: 'குறைந்த இருப்பு பொருட்கள்',
    quantityUpTo: 'அளவு வரை',
    outOfStock: 'இருப்பு இல்லை',
    zeroQuantity: 'பூஜ்ஜிய அளவுள்ள பொருட்கள்',
    inventorySummary: 'சரக்கு அளவு சுருக்கம்',
    groupedUnits: 'அளவீட்டு அலகுகளின்படி இருப்பு அளவுகள்.',
    totalIn: 'மொத்தம்',
    warehouseInventory: 'கிடங்கு சரக்கு',
    inventoryDescription: 'இந்த கிடங்கில் உள்ள வளங்களைத் தேடி, கண்காணித்து நிர்வகிக்கவும்.',
    addUpdateInventory: 'சரக்கைச் சேர்க்க / புதுப்பிக்க',
    searchResource: 'வள வகை அல்லது அலகைத் தேடவும்...',
    allStock: 'அனைத்து இருப்பு நிலைகள்',
    available: 'கிடைக்கிறது',
    lowStock: 'குறைந்த இருப்பு',
    noInventory: 'சரக்கு விவரங்கள் எதுவும் இல்லை.',
    addResources: 'இருப்பைக் கண்காணிக்க இந்த கிடங்கில் வளங்களைச் சேர்க்கவும்.',
    noMatchingInventory: 'பொருந்தும் சரக்கு எதுவும் இல்லை.',
    changeFilters: 'தேடல் அல்லது இருப்பு வடிகட்டியை மாற்றவும்.',
    resourceType: 'வள வகை',
    quantity: 'அளவு',
    unit: 'அலகு',
    stockStatus: 'இருப்பு நிலை',
    lastUpdated: 'கடைசியாக புதுப்பிக்கப்பட்டது',
    showing: 'காட்டப்படுவது',
    of: 'இல்',
    inventoryItems: 'சரக்கு பொருட்கள்',
    lowThreshold: 'குறைந்த இருப்பு வரம்பு:',
    units: 'அலகுகள்',
    registerNew: 'புதிய கிடங்கைப் பதிவு செய்யவும்',
    warehouseName: 'கிடங்கு பெயர்',
    address: 'முகவரி',
    enterWarehouseName: 'கிடங்கின் பெயரை உள்ளிடவும்',
    enterAddress: 'முழு கிடங்கு முகவரியை உள்ளிடவும்',
    enterContact: 'தொடர்பு நபரின் பெயரை உள்ளிடவும்',
    enterPhone: 'தொலைபேசி எண்ணை உள்ளிடவும்',
    cancel: 'ரத்து செய்யவும்',
    registering: 'பதிவு செய்யப்படுகிறது...',
    registerWarehouse: 'கிடங்கைப் பதிவு செய்யவும்',
    addInventoryTitle: 'சரக்கைச் சேர்க்க / புதுப்பிக்க',
    resourceTypeLabel: 'வள வகை',
    exampleResources: 'உதாரணம்: உணவு, தண்ணீர், மருந்து',
    enterQuantity: 'கிடைக்கும் அளவை உள்ளிடவும்',
    exampleUnits: 'உதாரணம்: கிலோ, லிட்டர், பெட்டிகள், அலகுகள்',
    duplicateNote: 'இந்த வள வகை ஏற்கனவே இருந்தால், புதிய பதிவு உருவாக்காமல் அதன் அளவும் அலகும் புதுப்பிக்கப்படும்.',
    saving: 'சேமிக்கப்படுகிறது...',
    saveInventory: 'சரக்கைச் சேமிக்கவும்',
    close: 'மூடவும்',
    warehouseSuccess: 'கிடங்கு வெற்றிகரமாகப் பதிவு செய்யப்பட்டது!',
    inventorySuccess: 'சரக்கு வெற்றிகரமாகச் சேமிக்கப்பட்டது!',
    validLatitude: 'சரியான அட்சரேகையை உள்ளிடவும் (-90 முதல் 90 வரை).',
    validLongitude: 'சரியான தீர்க்கரேகையை உள்ளிடவும் (-180 முதல் 180 வரை).',
    requiredWarehouse: 'கிடங்கின் பெயரும் முகவரியும் அவசியம்.',
    validQuantity: 'பூஜ்ஜியம் அல்லது அதற்கு மேற்பட்ட சரியான அளவை உள்ளிடவும்.',
    requiredResource: 'வள வகையும் அலகும் அவசியம்.',
    validCoordinates: 'சரியான அட்சரேகை மற்றும் தீர்க்கரேகையை உள்ளிடவும்.',
    noGeolocation: 'உங்கள் உலாவி இருப்பிடத்தைக் கண்டறிவதை ஆதரிக்கவில்லை.',
    permissionDenied: 'இருப்பிட அனுமதி மறுக்கப்பட்டது. உலாவியில் இருப்பிட அனுமதியை வழங்கவும்.',
    locationUnavailable: 'உங்கள் தற்போதைய இருப்பிடத்தைக் கண்டறிய முடியவில்லை.',
    locationTimeout: 'இருப்பிடக் கோரிக்கையின் நேரம் முடிந்தது. மீண்டும் முயற்சிக்கவும்.',
    locationFailed: 'தற்போதைய இருப்பிடத்தை அணுக முடியவில்லை.',
    outOfStockStatus: 'இருப்பு இல்லை',
    error: 'ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
  },

  te: {
    resourceManagement: 'వనరుల నిర్వహణ',
    title: 'గిడ్డంగి నిర్వహణ',
    description: 'వివిధ ప్రాంతాల్లో నిల్వ సదుపాయాలు, వనరులు మరియు సరుకులను నిర్వహించండి.',
    refresh: 'రిఫ్రెష్ చేయండి',
    addWarehouse: 'గిడ్డంగిని జోడించండి',
    totalWarehouses: 'మొత్తం గిడ్డంగులు',
    registeredFacilities: 'నమోదైన సదుపాయాలు',
    activeWarehouses: 'క్రియాశీల గిడ్డంగులు',
    currentlyOperational: 'ప్రస్తుతం పనిచేస్తున్నవి',
    inventoryTypes: 'సరుకు రకాలు',
    selectedWarehouse: 'ఎంచుకున్న గిడ్డంగిలో',
    selectWarehouse: 'చూడటానికి గిడ్డంగిని ఎంచుకోండి',
    totalStock: 'మొత్తం నిల్వ',
    combinedQuantities: 'ఎంచుకున్న గిడ్డంగిలోని మొత్తం పరిమాణాలు',
    warehouses: 'గిడ్డంగులు',
    findNearest: 'సమీప గిడ్డంగిని కనుగొనండి',
    warehouseDetails: 'గిడ్డంగి వివరాలు',
    searchWarehouse: 'పేరు, చిరునామా, సంప్రదింపు వ్యక్తి లేదా ఫోన్ ద్వారా వెతకండి...',
    registeredWarehouses: 'నమోదైన గిడ్డంగులు',
    manageFacilities: 'నిల్వ సదుపాయాలను చూడండి మరియు నిర్వహించండి.',
    warehouseCount: 'గిడ్డంగులు',
    loading: 'గిడ్డంగులు లోడ్ అవుతున్నాయి...',
    noSearchMatch: 'మీ శోధనకు సరిపడే గిడ్డంగులు లేవు.',
    noWarehouses: 'ఇంకా గిడ్డంగులు నమోదు కాలేదు.',
    tryAnotherSearch: 'మరో పేరు లేదా చిరునామాతో ప్రయత్నించండి.',
    registerFirst: 'ప్రారంభించడానికి మీ మొదటి గిడ్డంగిని నమోదు చేయండి.',
    active: 'క్రియాశీలం',
    inactive: 'నిష్క్రియం',
    viewDetails: 'వివరాలు చూడండి',
    latitude: 'అక్షాంశం',
    longitude: 'రేఖాంశం',
    contactPerson: 'సంప్రదింపు వ్యక్తి',
    contactNumber: 'సంప్రదింపు నంబర్',
    registeredOn: 'నమోదైన తేదీ',
    notAvailable: 'అందుబాటులో లేదు',
    notProvided: 'అందించలేదు',
    findNearestTitle: 'సమీప గిడ్డంగిని కనుగొనండి',
    coordinatesDescription: 'సమీప గిడ్డంగిని కనుగొనడానికి మీ స్థాన కోఆర్డినేట్లను నమోదు చేయండి.',
    detectingLocation: 'స్థానాన్ని గుర్తిస్తోంది...',
    useCurrentLocation: 'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి',
    searching: 'శోధిస్తోంది...',
    findNearestWarehouse: 'సమీప గిడ్డంగిని వెతకండి',
    howItWorks: 'ఇది ఎలా పనిచేస్తుంది',
    distanceExplanation: 'Haversine దూర సూత్రాన్ని ఉపయోగించి మీ స్థానాన్ని క్రియాశీల గిడ్డంగులతో పోల్చి సమీప గిడ్డంగిని కనుగొంటుంది.',
    locationPermission: 'ప్రస్తుత స్థానాన్ని గుర్తించడానికి బ్రౌజర్ అనుమతి మరియు సురక్షిత కనెక్షన్ అవసరం.',
    searchResult: 'శోధన ఫలితం',
    findingNearest: 'సమీప గిడ్డంగిని కనుగొంటోంది...',
    nearestFound: 'సమీప గిడ్డంగి కనుగొనబడింది',
    distance: 'దూరం',
    status: 'స్థితి',
    contactPersonMissing: 'సంప్రదింపు వ్యక్తి వివరాలు లేవు',
    phoneMissing: 'ఫోన్ నంబర్ అందించలేదు',
    viewWarehouseDetails: 'గిడ్డంగి వివరాలు చూడండి',
    noResult: 'ఇంకా శోధన ఫలితం లేదు.',
    enterCoordinates: 'కోఆర్డినేట్లను నమోదు చేయండి లేదా ప్రస్తుత స్థానాన్ని ఉపయోగించండి.',
    backToWarehouses: 'గిడ్డంగులకు తిరిగి వెళ్లండి',
    loadingDetails: 'గిడ్డంగి వివరాలు లోడ్ అవుతున్నాయి...',
    resourceTypes: 'వనరుల రకాలు',
    registeredInventory: 'నమోదైన సరుకు వస్తువులు',
    combinedQuantity: 'మొత్తం పరిమాణాలు',
    lowStockItems: 'తక్కువ నిల్వ వస్తువులు',
    quantityUpTo: 'పరిమాణం వరకు',
    outOfStock: 'నిల్వ లేదు',
    zeroQuantity: 'సున్నా పరిమాణం ఉన్న వస్తువులు',
    inventorySummary: 'సరుకు పరిమాణ సారాంశం',
    groupedUnits: 'కొలత యూనిట్ల ప్రకారం నిల్వ పరిమాణాలు.',
    totalIn: 'మొత్తం',
    warehouseInventory: 'గిడ్డంగి సరుకు',
    inventoryDescription: 'ఈ గిడ్డంగిలోని వనరులను వెతకండి, పర్యవేక్షించండి మరియు నిర్వహించండి.',
    addUpdateInventory: 'సరుకును జోడించండి / నవీకరించండి',
    searchResource: 'వనరు రకం లేదా యూనిట్ కోసం వెతకండి...',
    allStock: 'అన్ని నిల్వ స్థితులు',
    available: 'అందుబాటులో ఉంది',
    lowStock: 'తక్కువ నిల్వ',
    noInventory: 'సరుకు వివరాలు నమోదు కాలేదు.',
    addResources: 'నిల్వను ట్రాక్ చేయడానికి ఈ గిడ్డంగికి వనరులను జోడించండి.',
    noMatchingInventory: 'సరిపోలే సరుకు కనుగొనబడలేదు.',
    changeFilters: 'శోధన లేదా నిల్వ ఫిల్టర్ మార్చండి.',
    resourceType: 'వనరు రకం',
    quantity: 'పరిమాణం',
    unit: 'యూనిట్',
    stockStatus: 'నిల్వ స్థితి',
    lastUpdated: 'చివరిగా నవీకరించబడింది',
    showing: 'చూపిస్తోంది',
    of: 'లో',
    inventoryItems: 'సరుకు వస్తువులు',
    lowThreshold: 'తక్కువ నిల్వ పరిమితి:',
    units: 'యూనిట్లు',
    registerNew: 'కొత్త గిడ్డంగిని నమోదు చేయండి',
    warehouseName: 'గిడ్డంగి పేరు',
    address: 'చిరునామా',
    enterWarehouseName: 'గిడ్డంగి పేరును నమోదు చేయండి',
    enterAddress: 'పూర్తి గిడ్డంగి చిరునామాను నమోదు చేయండి',
    enterContact: 'సంప్రదింపు వ్యక్తి పేరును నమోదు చేయండి',
    enterPhone: 'ఫోన్ నంబర్ నమోదు చేయండి',
    cancel: 'రద్దు చేయండి',
    registering: 'నమోదు చేస్తోంది...',
    registerWarehouse: 'గిడ్డంగిని నమోదు చేయండి',
    addInventoryTitle: 'సరుకును జోడించండి / నవీకరించండి',
    resourceTypeLabel: 'వనరు రకం',
    exampleResources: 'ఉదాహరణ: ఆహారం, నీరు, మందులు',
    enterQuantity: 'అందుబాటులో ఉన్న పరిమాణాన్ని నమోదు చేయండి',
    exampleUnits: 'ఉదాహరణ: కిలోలు, లీటర్లు, పెట్టెలు, యూనిట్లు',
    duplicateNote: 'ఈ వనరు ఇప్పటికే ఉంటే, కొత్త నమోదు చేయకుండా దాని పరిమాణం మరియు యూనిట్ నవీకరించబడతాయి.',
    saving: 'సేవ్ చేస్తోంది...',
    saveInventory: 'సరుకును సేవ్ చేయండి',
    close: 'మూసివేయండి',
    warehouseSuccess: 'గిడ్డంగి విజయవంతంగా నమోదు చేయబడింది!',
    inventorySuccess: 'సరుకు విజయవంతంగా సేవ్ చేయబడింది!',
    validLatitude: 'సరైన అక్షాంశాన్ని నమోదు చేయండి (-90 నుండి 90 వరకు).',
    validLongitude: 'సరైన రేఖాంశాన్ని నమోదు చేయండి (-180 నుండి 180 వరకు).',
    requiredWarehouse: 'గిడ్డంగి పేరు మరియు చిరునామా తప్పనిసరి.',
    validQuantity: 'సున్నా లేదా అంతకంటే ఎక్కువ సరైన పరిమాణాన్ని నమోదు చేయండి.',
    requiredResource: 'వనరు రకం మరియు యూనిట్ తప్పనిసరి.',
    validCoordinates: 'సరైన అక్షాంశం మరియు రేఖాంశాన్ని నమోదు చేయండి.',
    noGeolocation: 'మీ బ్రౌజర్ స్థాన గుర్తింపును మద్దతు ఇవ్వదు.',
    permissionDenied: 'స్థాన అనుమతి నిరాకరించబడింది. బ్రౌజర్‌లో అనుమతించండి.',
    locationUnavailable: 'మీ ప్రస్తుత స్థానాన్ని గుర్తించలేకపోయాము.',
    locationTimeout: 'స్థాన అభ్యర్థన సమయం ముగిసింది. మళ్లీ ప్రయత్నించండి.',
    locationFailed: 'ప్రస్తుత స్థానాన్ని పొందలేకపోయాము.',
    outOfStockStatus: 'నిల్వ లేదు',
    error: 'ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.',
  },

  kn: {
    resourceManagement: 'ಸಂಪನ್ಮೂಲ ನಿರ್ವಹಣೆ',
    title: 'ಗೋದಾಮು ನಿರ್ವಹಣೆ',
    description: 'ವಿವಿಧ ಸ್ಥಳಗಳಲ್ಲಿನ ಸಂಗ್ರಹಣಾ ಸೌಲಭ್ಯಗಳು, ಸಂಪನ್ಮೂಲಗಳು ಮತ್ತು ದಾಸ್ತಾನುಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
    refresh: 'ರಿಫ್ರೆಶ್ ಮಾಡಿ',
    addWarehouse: 'ಗೋದಾಮು ಸೇರಿಸಿ',
    totalWarehouses: 'ಒಟ್ಟು ಗೋದಾಮುಗಳು',
    registeredFacilities: 'ನೋಂದಾಯಿತ ಸೌಲಭ್ಯಗಳು',
    activeWarehouses: 'ಸಕ್ರಿಯ ಗೋದಾಮುಗಳು',
    currentlyOperational: 'ಪ್ರಸ್ತುತ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿವೆ',
    inventoryTypes: 'ದಾಸ್ತಾನು ವಿಧಗಳು',
    selectedWarehouse: 'ಆಯ್ಕೆ ಮಾಡಿದ ಗೋದಾಮಿನಲ್ಲಿ',
    selectWarehouse: 'ವೀಕ್ಷಿಸಲು ಗೋದಾಮನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    totalStock: 'ಒಟ್ಟು ದಾಸ್ತಾನು',
    combinedQuantities: 'ಆಯ್ಕೆ ಮಾಡಿದ ಗೋದಾಮಿನ ಒಟ್ಟು ಪ್ರಮಾಣಗಳು',
    warehouses: 'ಗೋದಾಮುಗಳು',
    findNearest: 'ಹತ್ತಿರದ ಗೋದಾಮು ಹುಡುಕಿ',
    warehouseDetails: 'ಗೋದಾಮಿನ ವಿವರಗಳು',
    searchWarehouse: 'ಹೆಸರು, ವಿಳಾಸ, ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ ಅಥವಾ ಫೋನ್ ಮೂಲಕ ಹುಡುಕಿ...',
    registeredWarehouses: 'ನೋಂದಾಯಿತ ಗೋದಾಮುಗಳು',
    manageFacilities: 'ನಿಮ್ಮ ಸಂಗ್ರಹಣಾ ಸೌಲಭ್ಯಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ.',
    warehouseCount: 'ಗೋದಾಮುಗಳು',
    loading: 'ಗೋದಾಮುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    noSearchMatch: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಗೋದಾಮುಗಳಿಲ್ಲ.',
    noWarehouses: 'ಇನ್ನೂ ಯಾವುದೇ ಗೋದಾಮು ನೋಂದಾಯಿಸಿಲ್ಲ.',
    tryAnotherSearch: 'ಬೇರೆ ಹೆಸರು ಅಥವಾ ವಿಳಾಸ ಪ್ರಯತ್ನಿಸಿ.',
    registerFirst: 'ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಗೋದಾಮನ್ನು ನೋಂದಾಯಿಸಿ.',
    active: 'ಸಕ್ರಿಯ',
    inactive: 'ನಿಷ್ಕ್ರಿಯ',
    viewDetails: 'ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    latitude: 'ಅಕ್ಷಾಂಶ',
    longitude: 'ರೇಖಾಂಶ',
    contactPerson: 'ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ',
    contactNumber: 'ಸಂಪರ್ಕ ಸಂಖ್ಯೆ',
    registeredOn: 'ನೋಂದಾಯಿಸಿದ ದಿನಾಂಕ',
    notAvailable: 'ಲಭ್ಯವಿಲ್ಲ',
    notProvided: 'ನೀಡಲಾಗಿಲ್ಲ',
    findNearestTitle: 'ಹತ್ತಿರದ ಗೋದಾಮನ್ನು ಹುಡುಕಿ',
    coordinatesDescription: 'ಹತ್ತಿರದ ಗೋದಾಮನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ಸ್ಥಳದ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ.',
    detectingLocation: 'ಸ್ಥಳ ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
    useCurrentLocation: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಬಳಸಿ',
    searching: 'ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    findNearestWarehouse: 'ಹತ್ತಿರದ ಗೋದಾಮನ್ನು ಹುಡುಕಿ',
    howItWorks: 'ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
    distanceExplanation: 'Haversine ದೂರ ಸೂತ್ರವನ್ನು ಬಳಸಿ ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಸಕ್ರಿಯ ಗೋದಾಮುಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ ಹತ್ತಿರದ ಗೋದಾಮನ್ನು ಕಂಡುಹಿಡಿಯುತ್ತದೆ.',
    locationPermission: 'ಪ್ರಸ್ತುತ ಸ್ಥಳ ಪತ್ತೆಗೆ ಬ್ರೌಸರ್ ಅನುಮತಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಸಂಪರ್ಕ ಅಗತ್ಯವಿದೆ.',
    searchResult: 'ಹುಡುಕಾಟ ಫಲಿತಾಂಶ',
    findingNearest: 'ಹತ್ತಿರದ ಗೋದಾಮನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    nearestFound: 'ಹತ್ತಿರದ ಗೋದಾಮು ಕಂಡುಬಂದಿದೆ',
    distance: 'ದೂರ',
    status: 'ಸ್ಥಿತಿ',
    contactPersonMissing: 'ಸಂಪರ್ಕ ವ್ಯಕ್ತಿಯ ವಿವರಗಳಿಲ್ಲ',
    phoneMissing: 'ಫೋನ್ ಸಂಖ್ಯೆ ನೀಡಲಾಗಿಲ್ಲ',
    viewWarehouseDetails: 'ಗೋದಾಮಿನ ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    noResult: 'ಇನ್ನೂ ಯಾವುದೇ ಫಲಿತಾಂಶವಿಲ್ಲ.',
    enterCoordinates: 'ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ ಅಥವಾ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಬಳಸಿ.',
    backToWarehouses: 'ಗೋದಾಮುಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    loadingDetails: 'ಗೋದಾಮಿನ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    resourceTypes: 'ಸಂಪನ್ಮೂಲ ವಿಧಗಳು',
    registeredInventory: 'ನೋಂದಾಯಿತ ದಾಸ್ತಾನು ವಸ್ತುಗಳು',
    combinedQuantity: 'ಒಟ್ಟು ಪ್ರಮಾಣಗಳು',
    lowStockItems: 'ಕಡಿಮೆ ದಾಸ್ತಾನು ವಸ್ತುಗಳು',
    quantityUpTo: 'ಪ್ರಮಾಣದವರೆಗೆ',
    outOfStock: 'ದಾಸ್ತಾನು ಇಲ್ಲ',
    zeroQuantity: 'ಶೂನ್ಯ ಪ್ರಮಾಣದ ವಸ್ತುಗಳು',
    inventorySummary: 'ದಾಸ್ತಾನು ಪ್ರಮಾಣದ ಸಾರಾಂಶ',
    groupedUnits: 'ಅಳತೆಯ ಘಟಕಗಳ ಪ್ರಕಾರ ದಾಸ್ತಾನು ಪ್ರಮಾಣಗಳು.',
    totalIn: 'ಒಟ್ಟು',
    warehouseInventory: 'ಗೋದಾಮಿನ ದಾಸ್ತಾನು',
    inventoryDescription: 'ಈ ಗೋದಾಮಿನಲ್ಲಿರುವ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಹುಡುಕಿ, ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ.',
    addUpdateInventory: 'ದಾಸ್ತಾನು ಸೇರಿಸಿ / ನವೀಕರಿಸಿ',
    searchResource: 'ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರ ಅಥವಾ ಘಟಕವನ್ನು ಹುಡುಕಿ...',
    allStock: 'ಎಲ್ಲಾ ದಾಸ್ತಾನು ಸ್ಥಿತಿಗಳು',
    available: 'ಲಭ್ಯವಿದೆ',
    lowStock: 'ಕಡಿಮೆ ದಾಸ್ತಾನು',
    noInventory: 'ಯಾವುದೇ ದಾಸ್ತಾನು ದಾಖಲಾಗಿಲ್ಲ.',
    addResources: 'ದಾಸ್ತಾನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಈ ಗೋದಾಮಿಗೆ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಸೇರಿಸಿ.',
    noMatchingInventory: 'ಹೊಂದಾಣಿಕೆಯ ದಾಸ್ತಾನು ಕಂಡುಬಂದಿಲ್ಲ.',
    changeFilters: 'ಹುಡುಕಾಟ ಅಥವಾ ದಾಸ್ತಾನು ಫಿಲ್ಟರ್ ಬದಲಾಯಿಸಿ.',
    resourceType: 'ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರ',
    quantity: 'ಪ್ರಮಾಣ',
    unit: 'ಘಟಕ',
    stockStatus: 'ದಾಸ್ತಾನು ಸ್ಥಿತಿ',
    lastUpdated: 'ಕೊನೆಯ ನವೀಕರಣ',
    showing: 'ತೋರಿಸಲಾಗುತ್ತಿದೆ',
    of: 'ರಲ್ಲಿ',
    inventoryItems: 'ದಾಸ್ತಾನು ವಸ್ತುಗಳು',
    lowThreshold: 'ಕಡಿಮೆ ದಾಸ್ತಾನು ಮಿತಿ:',
    units: 'ಘಟಕಗಳು',
    registerNew: 'ಹೊಸ ಗೋದಾಮನ್ನು ನೋಂದಾಯಿಸಿ',
    warehouseName: 'ಗೋದಾಮಿನ ಹೆಸರು',
    address: 'ವಿಳಾಸ',
    enterWarehouseName: 'ಗೋದಾಮಿನ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
    enterAddress: 'ಪೂರ್ಣ ಗೋದಾಮಿನ ವಿಳಾಸ ನಮೂದಿಸಿ',
    enterContact: 'ಸಂಪರ್ಕ ವ್ಯಕ್ತಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
    enterPhone: 'ಸಂಪರ್ಕ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    registering: 'ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...',
    registerWarehouse: 'ಗೋದಾಮನ್ನು ನೋಂದಾಯಿಸಿ',
    addInventoryTitle: 'ದಾಸ್ತಾನು ಸೇರಿಸಿ / ನವೀಕರಿಸಿ',
    resourceTypeLabel: 'ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರ',
    exampleResources: 'ಉದಾಹರಣೆ: ಆಹಾರ, ನೀರು, ಔಷಧಿ',
    enterQuantity: 'ಲಭ್ಯವಿರುವ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ',
    exampleUnits: 'ಉದಾಹರಣೆ: ಕೆಜಿ, ಲೀಟರ್, ಪೆಟ್ಟಿಗೆಗಳು, ಘಟಕಗಳು',
    duplicateNote: 'ಈ ಸಂಪನ್ಮೂಲ ಈಗಾಗಲೇ ಇದ್ದರೆ, ಹೊಸ ದಾಖಲೆ ಸೃಷ್ಟಿಸುವ ಬದಲು ಅದರ ಪ್ರಮಾಣ ಮತ್ತು ಘಟಕವನ್ನು ನವೀಕರಿಸಲಾಗುತ್ತದೆ.',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
    saveInventory: 'ದಾಸ್ತಾನು ಉಳಿಸಿ',
    close: 'ಮುಚ್ಚಿ',
    warehouseSuccess: 'ಗೋದಾಮು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ!',
    inventorySuccess: 'ದಾಸ್ತಾನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!',
    validLatitude: 'ಸರಿಯಾದ ಅಕ್ಷಾಂಶವನ್ನು ನಮೂದಿಸಿ (-90 ರಿಂದ 90).',
    validLongitude: 'ಸರಿಯಾದ ರೇಖಾಂಶವನ್ನು ನಮೂದಿಸಿ (-180 ರಿಂದ 180).',
    requiredWarehouse: 'ಗೋದಾಮಿನ ಹೆಸರು ಮತ್ತು ವಿಳಾಸ ಅಗತ್ಯವಿದೆ.',
    validQuantity: 'ಶೂನ್ಯ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಸರಿಯಾದ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ.',
    requiredResource: 'ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರ ಮತ್ತು ಘಟಕ ಅಗತ್ಯವಿದೆ.',
    validCoordinates: 'ಸರಿಯಾದ ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶವನ್ನು ನಮೂದಿಸಿ.',
    noGeolocation: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಸ್ಥಳ ಪತ್ತೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.',
    permissionDenied: 'ಸ್ಥಳ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ.',
    locationUnavailable: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    locationTimeout: 'ಸ್ಥಳ ವಿನಂತಿಯ ಸಮಯ ಮುಗಿದಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    locationFailed: 'ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    outOfStockStatus: 'ದಾಸ್ತಾನು ಇಲ್ಲ',
    error: 'ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },

  ml: {
    resourceManagement: 'വിഭവ മാനേജ്മെന്റ്',
    title: 'വെയർഹൗസ് മാനേജ്മെന്റ്',
    description: 'വിവിധ സ്ഥലങ്ങളിലെ സംഭരണ സൗകര്യങ്ങൾ, വിഭവങ്ങൾ, ശേഖരം എന്നിവ നിയന്ത്രിക്കുക.',
    refresh: 'പുതുക്കുക',
    addWarehouse: 'വെയർഹൗസ് ചേർക്കുക',
    totalWarehouses: 'ആകെ വെയർഹൗസുകൾ',
    registeredFacilities: 'രജിസ്റ്റർ ചെയ്ത സൗകര്യങ്ങൾ',
    activeWarehouses: 'പ്രവർത്തനത്തിലുള്ള വെയർഹൗസുകൾ',
    currentlyOperational: 'നിലവിൽ പ്രവർത്തിക്കുന്നു',
    inventoryTypes: 'ശേഖര ഇനങ്ങൾ',
    selectedWarehouse: 'തിരഞ്ഞെടുത്ത വെയർഹൗസിൽ',
    selectWarehouse: 'കാണാൻ ഒരു വെയർഹൗസ് തിരഞ്ഞെടുക്കുക',
    totalStock: 'ആകെ സ്റ്റോക്ക്',
    combinedQuantities: 'തിരഞ്ഞെടുത്ത വെയർഹൗസിലെ ആകെ അളവ്',
    warehouses: 'വെയർഹൗസുകൾ',
    findNearest: 'ഏറ്റവും അടുത്തത് കണ്ടെത്തുക',
    warehouseDetails: 'വെയർഹൗസ് വിവരങ്ങൾ',
    searchWarehouse: 'പേര്, വിലാസം, ബന്ധപ്പെടേണ്ട വ്യക്തി അല്ലെങ്കിൽ ഫോൺ ഉപയോഗിച്ച് തിരയുക...',
    registeredWarehouses: 'രജിസ്റ്റർ ചെയ്ത വെയർഹൗസുകൾ',
    manageFacilities: 'സംഭരണ സൗകര്യങ്ങൾ കാണുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക.',
    warehouseCount: 'വെയർഹൗസുകൾ',
    loading: 'വെയർഹൗസുകൾ ലോഡ് ചെയ്യുന്നു...',
    noSearchMatch: 'നിങ്ങളുടെ തിരയലിന് അനുയോജ്യമായ വെയർഹൗസുകളില്ല.',
    noWarehouses: 'ഇതുവരെ വെയർഹൗസുകളൊന്നും രജിസ്റ്റർ ചെയ്തിട്ടില്ല.',
    tryAnotherSearch: 'മറ്റൊരു പേരോ വിലാസമോ ഉപയോഗിച്ച് ശ്രമിക്കുക.',
    registerFirst: 'ആരംഭിക്കാൻ നിങ്ങളുടെ ആദ്യ വെയർഹൗസ് രജിസ്റ്റർ ചെയ്യുക.',
    active: 'സജീവം',
    inactive: 'നിഷ്ക്രിയം',
    viewDetails: 'വിവരങ്ങൾ കാണുക',
    latitude: 'അക്ഷാംശം',
    longitude: 'രേഖാംശം',
    contactPerson: 'ബന്ധപ്പെടേണ്ട വ്യക്തി',
    contactNumber: 'ബന്ധപ്പെടാനുള്ള നമ്പർ',
    registeredOn: 'രജിസ്റ്റർ ചെയ്ത തീയതി',
    notAvailable: 'ലഭ്യമല്ല',
    notProvided: 'നൽകിയിട്ടില്ല',
    findNearestTitle: 'ഏറ്റവും അടുത്ത വെയർഹൗസ് കണ്ടെത്തുക',
    coordinatesDescription: 'ഏറ്റവും അടുത്ത വെയർഹൗസ് കണ്ടെത്താൻ നിങ്ങളുടെ സ്ഥലത്തിന്റെ കോർഡിനേറ്റുകൾ നൽകുക.',
    detectingLocation: 'സ്ഥലം കണ്ടെത്തുന്നു...',
    useCurrentLocation: 'എന്റെ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക',
    searching: 'തിരയുന്നു...',
    findNearestWarehouse: 'ഏറ്റവും അടുത്ത വെയർഹൗസ് കണ്ടെത്തുക',
    howItWorks: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു',
    distanceExplanation: 'Haversine ദൂരസൂത്രം ഉപയോഗിച്ച് നിങ്ങളുടെ സ്ഥാനവും സജീവ വെയർഹൗസുകളും താരതമ്യം ചെയ്ത് ഏറ്റവും അടുത്തത് കണ്ടെത്തുന്നു.',
    locationPermission: 'നിലവിലെ സ്ഥലം കണ്ടെത്താൻ ബ്രൗസർ അനുമതിയും സുരക്ഷിത കണക്ഷനും ആവശ്യമാണ്.',
    searchResult: 'തിരയൽ ഫലം',
    findingNearest: 'ഏറ്റവും അടുത്ത വെയർഹൗസ് കണ്ടെത്തുന്നു...',
    nearestFound: 'ഏറ്റവും അടുത്ത വെയർഹൗസ് കണ്ടെത്തി',
    distance: 'ദൂരം',
    status: 'നില',
    contactPersonMissing: 'ബന്ധപ്പെടേണ്ട വ്യക്തിയുടെ വിവരങ്ങൾ നൽകിയിട്ടില്ല',
    phoneMissing: 'ഫോൺ നമ്പർ നൽകിയിട്ടില്ല',
    viewWarehouseDetails: 'വെയർഹൗസ് വിവരങ്ങൾ കാണുക',
    noResult: 'തിരയൽ ഫലങ്ങളൊന്നുമില്ല.',
    enterCoordinates: 'കോർഡിനേറ്റുകൾ നൽകുക അല്ലെങ്കിൽ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക.',
    backToWarehouses: 'വെയർഹൗസുകളിലേക്ക് മടങ്ങുക',
    loadingDetails: 'വെയർഹൗസ് വിവരങ്ങൾ ലോഡ് ചെയ്യുന്നു...',
    resourceTypes: 'വിഭവങ്ങളുടെ തരം',
    registeredInventory: 'രജിസ്റ്റർ ചെയ്ത ശേഖര ഇനങ്ങൾ',
    combinedQuantity: 'ആകെ അളവുകൾ',
    lowStockItems: 'കുറഞ്ഞ സ്റ്റോക്കുള്ള ഇനങ്ങൾ',
    quantityUpTo: 'അളവ് വരെ',
    outOfStock: 'സ്റ്റോക്ക് ഇല്ല',
    zeroQuantity: 'പൂജ്യം അളവുള്ള ഇനങ്ങൾ',
    inventorySummary: 'ശേഖര അളവുകളുടെ സംഗ്രഹം',
    groupedUnits: 'അളവിന്റെ യൂണിറ്റുകൾ അനുസരിച്ചുള്ള സ്റ്റോക്ക്.',
    totalIn: 'ആകെ',
    warehouseInventory: 'വെയർഹൗസ് ശേഖരം',
    inventoryDescription: 'ഈ വെയർഹൗസിലെ വിഭവങ്ങൾ തിരയുകയും നിരീക്ഷിക്കുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക.',
    addUpdateInventory: 'ശേഖരം ചേർക്കുക / പുതുക്കുക',
    searchResource: 'വിഭവത്തിന്റെ തരം അല്ലെങ്കിൽ യൂണിറ്റ് തിരയുക...',
    allStock: 'എല്ലാ സ്റ്റോക്ക് നിലകളും',
    available: 'ലഭ്യമാണ്',
    lowStock: 'കുറഞ്ഞ സ്റ്റോക്ക്',
    noInventory: 'ശേഖര വിവരങ്ങളൊന്നും രേഖപ്പെടുത്തിയിട്ടില്ല.',
    addResources: 'സ്റ്റോക്ക് നിരീക്ഷിക്കാൻ ഈ വെയർഹൗസിലേക്ക് വിഭവങ്ങൾ ചേർക്കുക.',
    noMatchingInventory: 'പൊരുത്തപ്പെടുന്ന ശേഖരം കണ്ടെത്തിയില്ല.',
    changeFilters: 'തിരയലോ സ്റ്റോക്ക് ഫിൽട്ടറോ മാറ്റുക.',
    resourceType: 'വിഭവത്തിന്റെ തരം',
    quantity: 'അളവ്',
    unit: 'യൂണിറ്റ്',
    stockStatus: 'സ്റ്റോക്ക് നില',
    lastUpdated: 'അവസാനം പുതുക്കിയത്',
    showing: 'കാണിക്കുന്നത്',
    of: 'ൽ',
    inventoryItems: 'ശേഖര ഇനങ്ങൾ',
    lowThreshold: 'കുറഞ്ഞ സ്റ്റോക്ക് പരിധി:',
    units: 'യൂണിറ്റുകൾ',
    registerNew: 'പുതിയ വെയർഹൗസ് രജിസ്റ്റർ ചെയ്യുക',
    warehouseName: 'വെയർഹൗസിന്റെ പേര്',
    address: 'വിലാസം',
    enterWarehouseName: 'വെയർഹൗസിന്റെ പേര് നൽകുക',
    enterAddress: 'പൂർണ്ണമായ വെയർഹൗസ് വിലാസം നൽകുക',
    enterContact: 'ബന്ധപ്പെടേണ്ട വ്യക്തിയുടെ പേര് നൽകുക',
    enterPhone: 'ഫോൺ നമ്പർ നൽകുക',
    cancel: 'റദ്ദാക്കുക',
    registering: 'രജിസ്റ്റർ ചെയ്യുന്നു...',
    registerWarehouse: 'വെയർഹൗസ് രജിസ്റ്റർ ചെയ്യുക',
    addInventoryTitle: 'ശേഖരം ചേർക്കുക / പുതുക്കുക',
    resourceTypeLabel: 'വിഭവത്തിന്റെ തരം',
    exampleResources: 'ഉദാഹരണം: ഭക്ഷണം, വെള്ളം, മരുന്ന്',
    enterQuantity: 'ലഭ്യമായ അളവ് നൽകുക',
    exampleUnits: 'ഉദാഹരണം: കിലോ, ലിറ്റർ, പെട്ടികൾ, യൂണിറ്റുകൾ',
    duplicateNote: 'വിഭവം ഇതിനകം ഉണ്ടെങ്കിൽ, പുതിയ എൻട്രി സൃഷ്ടിക്കാതെ അതിന്റെ അളവും യൂണിറ്റും പുതുക്കും.',
    saving: 'സേവ് ചെയ്യുന്നു...',
    saveInventory: 'ശേഖരം സേവ് ചെയ്യുക',
    close: 'അടയ്ക്കുക',
    warehouseSuccess: 'വെയർഹൗസ് വിജയകരമായി രജിസ്റ്റർ ചെയ്തു!',
    inventorySuccess: 'ശേഖരം വിജയകരമായി സേവ് ചെയ്തു!',
    validLatitude: 'ശരിയായ അക്ഷാംശം നൽകുക (-90 മുതൽ 90 വരെ).',
    validLongitude: 'ശരിയായ രേഖാംശം നൽകുക (-180 മുതൽ 180 വരെ).',
    requiredWarehouse: 'വെയർഹൗസിന്റെ പേരും വിലാസവും ആവശ്യമാണ്.',
    validQuantity: 'പൂജ്യമോ അതിൽ കൂടുതലോ ഉള്ള ശരിയായ അളവ് നൽകുക.',
    requiredResource: 'വിഭവത്തിന്റെ തരവും യൂണിറ്റും ആവശ്യമാണ്.',
    validCoordinates: 'ശരിയായ അക്ഷാംശവും രേഖാംശവും നൽകുക.',
    noGeolocation: 'നിങ്ങളുടെ ബ്രൗസർ ലൊക്കേഷൻ കണ്ടെത്തലിനെ പിന്തുണയ്ക്കുന്നില്ല.',
    permissionDenied: 'ലൊക്കേഷൻ അനുമതി നിഷേധിച്ചു. ബ്രൗസറിൽ അനുമതി നൽകുക.',
    locationUnavailable: 'നിലവിലെ സ്ഥലം കണ്ടെത്താനായില്ല.',
    locationTimeout: 'ലൊക്കേഷൻ അഭ്യർത്ഥനയുടെ സമയം കഴിഞ്ഞു. വീണ്ടും ശ്രമിക്കുക.',
    locationFailed: 'നിലവിലെ സ്ഥലം ലഭ്യമാക്കാനായില്ല.',
    outOfStockStatus: 'സ്റ്റോക്ക് ഇല്ല',
    error: 'എന്തോ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.',
  },

  hi: {
    resourceManagement: 'संसाधन प्रबंधन',
    title: 'गोदाम प्रबंधन',
    description: 'विभिन्न स्थानों पर भंडारण सुविधाओं, संसाधनों और इन्वेंट्री का प्रबंधन करें।',
    refresh: 'रीफ्रेश करें',
    addWarehouse: 'गोदाम जोड़ें',
    totalWarehouses: 'कुल गोदाम',
    registeredFacilities: 'पंजीकृत सुविधाएँ',
    activeWarehouses: 'सक्रिय गोदाम',
    currentlyOperational: 'वर्तमान में कार्यरत',
    inventoryTypes: 'इन्वेंट्री प्रकार',
    selectedWarehouse: 'चयनित गोदाम में',
    selectWarehouse: 'देखने के लिए गोदाम चुनें',
    totalStock: 'कुल स्टॉक',
    combinedQuantities: 'चयनित गोदाम की कुल मात्रा',
    warehouses: 'गोदाम',
    findNearest: 'निकटतम गोदाम खोजें',
    warehouseDetails: 'गोदाम का विवरण',
    searchWarehouse: 'नाम, पता, संपर्क व्यक्ति या फोन से खोजें...',
    registeredWarehouses: 'पंजीकृत गोदाम',
    manageFacilities: 'अपनी भंडारण सुविधाओं को देखें और प्रबंधित करें।',
    warehouseCount: 'गोदाम',
    loading: 'गोदाम लोड हो रहे हैं...',
    noSearchMatch: 'आपकी खोज से मेल खाने वाला कोई गोदाम नहीं है।',
    noWarehouses: 'अभी तक कोई गोदाम पंजीकृत नहीं है।',
    tryAnotherSearch: 'दूसरा नाम या पता आज़माएँ।',
    registerFirst: 'शुरू करने के लिए अपना पहला गोदाम पंजीकृत करें।',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    viewDetails: 'विवरण देखें',
    latitude: 'अक्षांश',
    longitude: 'देशांतर',
    contactPerson: 'संपर्क व्यक्ति',
    contactNumber: 'संपर्क नंबर',
    registeredOn: 'पंजीकरण की तारीख',
    notAvailable: 'उपलब्ध नहीं',
    notProvided: 'प्रदान नहीं किया गया',
    findNearestTitle: 'निकटतम गोदाम खोजें',
    coordinatesDescription: 'निकटतम गोदाम खोजने के लिए अपने स्थान के निर्देशांक दर्ज करें।',
    detectingLocation: 'स्थान का पता लगाया जा रहा है...',
    useCurrentLocation: 'मेरे वर्तमान स्थान का उपयोग करें',
    searching: 'खोज जारी है...',
    findNearestWarehouse: 'निकटतम गोदाम खोजें',
    howItWorks: 'यह कैसे काम करता है',
    distanceExplanation: 'Haversine दूरी सूत्र का उपयोग करके आपके निर्देशांकों की सक्रिय गोदामों से तुलना की जाती है और निकटतम गोदाम खोजा जाता है।',
    locationPermission: 'वर्तमान स्थान का पता लगाने के लिए ब्राउज़र अनुमति और सुरक्षित कनेक्शन आवश्यक है।',
    searchResult: 'खोज परिणाम',
    findingNearest: 'निकटतम गोदाम खोजा जा रहा है...',
    nearestFound: 'निकटतम गोदाम मिल गया',
    distance: 'दूरी',
    status: 'स्थिति',
    contactPersonMissing: 'संपर्क व्यक्ति की जानकारी उपलब्ध नहीं है',
    phoneMissing: 'फोन नंबर उपलब्ध नहीं है',
    viewWarehouseDetails: 'गोदाम का विवरण देखें',
    noResult: 'अभी कोई खोज परिणाम नहीं है।',
    enterCoordinates: 'निर्देशांक दर्ज करें या अपना वर्तमान स्थान उपयोग करें।',
    backToWarehouses: 'गोदामों पर वापस जाएँ',
    loadingDetails: 'गोदाम का विवरण लोड हो रहा है...',
    resourceTypes: 'संसाधन प्रकार',
    registeredInventory: 'पंजीकृत इन्वेंट्री आइटम',
    combinedQuantity: 'कुल मात्रा',
    lowStockItems: 'कम स्टॉक वाले आइटम',
    quantityUpTo: 'मात्रा तक',
    outOfStock: 'स्टॉक समाप्त',
    zeroQuantity: 'शून्य मात्रा वाले आइटम',
    inventorySummary: 'इन्वेंट्री मात्रा सारांश',
    groupedUnits: 'माप इकाई के अनुसार स्टॉक की मात्रा।',
    totalIn: 'कुल',
    warehouseInventory: 'गोदाम इन्वेंट्री',
    inventoryDescription: 'इस गोदाम में रखे संसाधनों को खोजें, निगरानी करें और प्रबंधित करें।',
    addUpdateInventory: 'इन्वेंट्री जोड़ें / अपडेट करें',
    searchResource: 'संसाधन प्रकार या इकाई खोजें...',
    allStock: 'सभी स्टॉक स्थितियाँ',
    available: 'उपलब्ध',
    lowStock: 'कम स्टॉक',
    noInventory: 'कोई इन्वेंट्री दर्ज नहीं की गई है।',
    addResources: 'स्टॉक ट्रैक करने के लिए इस गोदाम में संसाधन जोड़ें।',
    noMatchingInventory: 'कोई मेल खाने वाली इन्वेंट्री नहीं मिली।',
    changeFilters: 'अपनी खोज या स्टॉक फ़िल्टर बदलें।',
    resourceType: 'संसाधन प्रकार',
    quantity: 'मात्रा',
    unit: 'इकाई',
    stockStatus: 'स्टॉक स्थिति',
    lastUpdated: 'अंतिम अपडेट',
    showing: 'दिखाए जा रहे हैं',
    of: 'में से',
    inventoryItems: 'इन्वेंट्री आइटम',
    lowThreshold: 'कम स्टॉक सीमा:',
    units: 'इकाइयाँ',
    registerNew: 'नया गोदाम पंजीकृत करें',
    warehouseName: 'गोदाम का नाम',
    address: 'पता',
    enterWarehouseName: 'गोदाम का नाम दर्ज करें',
    enterAddress: 'पूरा गोदाम पता दर्ज करें',
    enterContact: 'संपर्क व्यक्ति का नाम दर्ज करें',
    enterPhone: 'संपर्क फोन नंबर दर्ज करें',
    cancel: 'रद्द करें',
    registering: 'पंजीकरण हो रहा है...',
    registerWarehouse: 'गोदाम पंजीकृत करें',
    addInventoryTitle: 'इन्वेंट्री जोड़ें / अपडेट करें',
    resourceTypeLabel: 'संसाधन प्रकार',
    exampleResources: 'उदाहरण: भोजन, पानी, दवा',
    enterQuantity: 'उपलब्ध मात्रा दर्ज करें',
    exampleUnits: 'उदाहरण: किलो, लीटर, बॉक्स, इकाइयाँ',
    duplicateNote: 'यदि संसाधन प्रकार पहले से मौजूद है, तो नई प्रविष्टि बनाने के बजाय उसकी मात्रा और इकाई अपडेट की जाएगी।',
    saving: 'सहेजा जा रहा है...',
    saveInventory: 'इन्वेंट्री सहेजें',
    close: 'बंद करें',
    warehouseSuccess: 'गोदाम सफलतापूर्वक पंजीकृत किया गया!',
    inventorySuccess: 'इन्वेंट्री सफलतापूर्वक सहेजी गई!',
    validLatitude: 'कृपया सही अक्षांश दर्ज करें (-90 से 90 तक)।',
    validLongitude: 'कृपया सही देशांतर दर्ज करें (-180 से 180 तक)।',
    requiredWarehouse: 'गोदाम का नाम और पता आवश्यक है।',
    validQuantity: 'शून्य या उससे अधिक की सही मात्रा दर्ज करें।',
    requiredResource: 'संसाधन प्रकार और इकाई आवश्यक हैं।',
    validCoordinates: 'कृपया सही अक्षांश और देशांतर दर्ज करें।',
    noGeolocation: 'आपका ब्राउज़र स्थान पहचानने का समर्थन नहीं करता।',
    permissionDenied: 'स्थान की अनुमति अस्वीकार कर दी गई। ब्राउज़र में अनुमति दें।',
    locationUnavailable: 'आपका वर्तमान स्थान निर्धारित नहीं किया जा सका।',
    locationTimeout: 'स्थान अनुरोध का समय समाप्त हो गया। पुनः प्रयास करें।',
    locationFailed: 'वर्तमान स्थान तक पहुँचने में असमर्थ।',
    outOfStockStatus: 'स्टॉक समाप्त',
    error: 'कुछ गलत हुआ। कृपया पुनः प्रयास करें।',
  },
}

// =====================================================
// HELPERS
// =====================================================

const LOW_STOCK_THRESHOLD = 10

const getStockStatus = (quantity) => {
  const value = Number(quantity)

  if (!Number.isFinite(value) || value <= 0) return 'Out of stock'
  if (value <= LOW_STOCK_THRESHOLD) return 'Low stock'

  return 'Available'
}

const isActive = (value) =>
  value === true || String(value).toLowerCase() === 'true'

const formatDate = (date, locale) => {
  if (!date) return '—'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return '—'

  return parsed.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatNumber = (value, locale) => {
  const number = Number(value)

  if (!Number.isFinite(number)) return '0'

  return number.toLocaleString(locale, {
    maximumFractionDigits: 2,
  })
}

const getError = (error, fallback) => {
  const detail = error.response?.data?.detail

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  return detail || error.userMessage || error.message || fallback
}

// =====================================================
// REUSABLE COMPONENTS
// =====================================================

function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const styles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

function Input({ label, hint, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>

      <input
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      {hint && (
        <span className="mt-1 block text-xs text-slate-400">
          {hint}
        </span>
      )}
    </label>
  )
}

function StatusBadge({ active, t }) {
  const status = isActive(active)

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
      status ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
    }`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status ? t('active') : t('inactive')}
    </span>
  )
}

function StockBadge({ quantity, t }) {
  const status = getStockStatus(quantity)

  const styles = {
    Available: 'bg-emerald-50 text-emerald-700',
    'Low stock': 'bg-amber-50 text-amber-700',
    'Out of stock': 'bg-red-50 text-red-700',
  }

  const Icon =
    status === 'Available'
      ? CheckCircle
      : status === 'Low stock'
        ? AlertTriangle
        : AlertCircle

  const label =
    status === 'Available'
      ? t('available')
      : status === 'Low stock'
        ? t('lowStock')
        : t('outOfStockStatus')

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      <Icon size={13} />
      {label}
    </span>
  )
}

function StatCard({ title, value, subtitle, icon: Icon, color = 'blue' }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

function EmptyState({ message, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-4">
        <Package size={30} className="text-slate-400" />
      </div>

      <p className="text-sm font-semibold text-slate-700">{message}</p>

      {description && (
        <p className="mt-1 max-w-sm text-xs text-slate-400">
          {description}
        </p>
      )}
    </div>
  )
}

function Modal({ title, onClose, children, closeLabel }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label={closeLabel}
            title={closeLabel}
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function SectionHeading({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="font-bold text-slate-900">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Warehouses() {
  const { language } = useLanguage()

  const currentLanguage = warehouseTranslations[language]
    ? language
    : 'en'

  const dictionary = warehouseTranslations[currentLanguage]

  const t = (key) => dictionary[key] || warehouseTranslations.en[key] || key

  const localeMap = {
    en: 'en-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
    hi: 'hi-IN',
  }

  const locale = localeMap[currentLanguage] || 'en-IN'

  const [warehouses, setWarehouses] = useState([])
  const [selectedWarehouse, setSelectedWarehouse] = useState(null)
  const [inventory, setInventory] = useState([])

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [savingWarehouse, setSavingWarehouse] = useState(false)
  const [savingInventory, setSavingInventory] = useState(false)
  const [findingNearest, setFindingNearest] = useState(false)
  const [gettingLocation, setGettingLocation] = useState(false)

  const [search, setSearch] = useState('')
  const [inventorySearch, setInventorySearch] = useState('')
  const [stockFilter, setStockFilter] = useState('All')

  const [activeTab, setActiveTab] = useState('warehouses')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showWarehouseForm, setShowWarehouseForm] = useState(false)
  const [showInventoryForm, setShowInventoryForm] = useState(false)

  const [nearestResult, setNearestResult] = useState(null)
  const [nearestError, setNearestError] = useState('')

  const [warehouseForm, setWarehouseForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    contact_person: '',
    contact_phone: '',
  })

  const [inventoryForm, setInventoryForm] = useState({
    resource_type: '',
    quantity: '',
    unit: '',
  })

  const [locationForm, setLocationForm] = useState({
    latitude: '',
    longitude: '',
  })

  // =====================================================
  // LOAD WAREHOUSES
  // =====================================================

  const fetchWarehouses = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await getAll()

      setWarehouses(
        Array.isArray(response.data) ? response.data : []
      )
    } catch (err) {
      setError(getError(err, t('error')))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchWarehouses()
  }, [fetchWarehouses])

  // =====================================================
  // WAREHOUSE SELECTION
  // =====================================================

  const selectWarehouse = async (warehouse) => {
    try {
      setDetailsLoading(true)
      setError('')
      setSuccess('')
      setInventorySearch('')
      setStockFilter('All')
      setSelectedWarehouse(warehouse)
      setInventory([])
      setActiveTab('details')

      const [detailsResponse, inventoryResponse] = await Promise.all([
        getById(warehouse.id),
        getInventory(warehouse.id),
      ])

      setSelectedWarehouse(detailsResponse.data)

      setInventory(
        Array.isArray(inventoryResponse.data)
          ? inventoryResponse.data
          : []
      )
    } catch (err) {
      setError(getError(err, t('error')))
    } finally {
      setDetailsLoading(false)
    }
  }

  const backToWarehouses = () => {
    setSelectedWarehouse(null)
    setInventory([])
    setInventorySearch('')
    setStockFilter('All')
    setActiveTab('warehouses')
    setError('')
    setSuccess('')
  }

  // =====================================================
  // REGISTER WAREHOUSE
  // =====================================================

  const handleWarehouseChange = (e) => {
    const { name, value } = e.target

    setWarehouseForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleCreateWarehouse = async (e) => {
    e.preventDefault()

    const latitude = Number(warehouseForm.latitude)
    const longitude = Number(warehouseForm.longitude)

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      setError(t('validLatitude'))
      return
    }

    if (
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError(t('validLongitude'))
      return
    }

    if (!warehouseForm.name.trim() || !warehouseForm.address.trim()) {
      setError(t('requiredWarehouse'))
      return
    }

    try {
      setSavingWarehouse(true)
      setError('')
      setSuccess('')

      const payload = {
        name: warehouseForm.name.trim(),
        address: warehouseForm.address.trim(),
        latitude,
        longitude,
        contact_person: warehouseForm.contact_person.trim() || null,
        contact_phone: warehouseForm.contact_phone.trim() || null,
      }

      await create(payload)

      setSuccess(t('warehouseSuccess'))

      setWarehouseForm({
        name: '',
        address: '',
        latitude: '',
        longitude: '',
        contact_person: '',
        contact_phone: '',
      })

      setShowWarehouseForm(false)

      await fetchWarehouses()
    } catch (err) {
      setError(getError(err, t('error')))
    } finally {
      setSavingWarehouse(false)
    }
  }

  // =====================================================
  // INVENTORY MANAGEMENT
  // =====================================================

  const handleInventoryChange = (e) => {
    const { name, value } = e.target

    setInventoryForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSaveInventory = async (e) => {
    e.preventDefault()

    if (!selectedWarehouse) return

    const quantity = Number(inventoryForm.quantity)

    if (
      inventoryForm.quantity.trim() === '' ||
      !Number.isFinite(quantity) ||
      quantity < 0
    ) {
      setError(t('validQuantity'))
      return
    }

    if (
      !inventoryForm.resource_type.trim() ||
      !inventoryForm.unit.trim()
    ) {
      setError(t('requiredResource'))
      return
    }

    try {
      setSavingInventory(true)
      setError('')
      setSuccess('')

      const payload = {
        resource_type: inventoryForm.resource_type.trim(),
        quantity,
        unit: inventoryForm.unit.trim(),
      }

      await addInventory(selectedWarehouse.id, payload)

      const response = await getInventory(selectedWarehouse.id)

      setInventory(
        Array.isArray(response.data) ? response.data : []
      )

      setInventoryForm({
        resource_type: '',
        quantity: '',
        unit: '',
      })

      setShowInventoryForm(false)
      setSuccess(t('inventorySuccess'))
    } catch (err) {
      setError(getError(err, t('error')))
    } finally {
      setSavingInventory(false)
    }
  }

  // =====================================================
  // FIND NEAREST WAREHOUSE
  // =====================================================

  const handleFindNearest = async (e) => {
    e.preventDefault()

    setNearestResult(null)
    setNearestError('')

    const latitude = Number(locationForm.latitude)
    const longitude = Number(locationForm.longitude)

    if (
      locationForm.latitude.trim() === '' ||
      locationForm.longitude.trim() === '' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setNearestError(t('validCoordinates'))
      return
    }

    try {
      setFindingNearest(true)

      const response = await getNearest(latitude, longitude)

      setNearestResult(response.data)
    } catch (err) {
      setNearestError(getError(err, t('error')))
    } finally {
      setFindingNearest(false)
    }
  }

  // =====================================================
  // CURRENT LOCATION
  // =====================================================

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setNearestError(t('noGeolocation'))
      return
    }

    setGettingLocation(true)
    setNearestError('')
    setNearestResult(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationForm({
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        })

        setGettingLocation(false)
      },
      (locationError) => {
        const messages = {
          1: t('permissionDenied'),
          2: t('locationUnavailable'),
          3: t('locationTimeout'),
        }

        setNearestError(
          messages[locationError.code] || t('locationFailed')
        )

        setGettingLocation(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    )
  }

  // =====================================================
  // SEARCH WAREHOUSES
  // =====================================================

  const filteredWarehouses = useMemo(() => {
    const query = search.toLowerCase().trim()

    return warehouses.filter((warehouse) => (
      warehouse.name?.toLowerCase().includes(query) ||
      warehouse.address?.toLowerCase().includes(query) ||
      warehouse.contact_person?.toLowerCase().includes(query) ||
      warehouse.contact_phone?.toLowerCase().includes(query)
    ))
  }, [warehouses, search])

  // =====================================================
  // STATISTICS
  // =====================================================

  const activeCount = useMemo(
    () => warehouses.filter((warehouse) => isActive(warehouse.is_active)).length,
    [warehouses]
  )

  const totalInventoryItems = inventory.length

  const totalStock = useMemo(
    () => inventory.reduce(
      (total, item) => total + (Number(item.quantity) || 0),
      0
    ),
    [inventory]
  )

  const lowStockCount = useMemo(
    () => inventory.filter(
      (item) => getStockStatus(item.quantity) === 'Low stock'
    ).length,
    [inventory]
  )

  const outOfStockCount = useMemo(
    () => inventory.filter(
      (item) => getStockStatus(item.quantity) === 'Out of stock'
    ).length,
    [inventory]
  )

  // =====================================================
  // INVENTORY FILTERING
  // =====================================================

  const filteredInventory = useMemo(() => {
    const query = inventorySearch.toLowerCase().trim()

    return inventory.filter((item) => {
      const matchesSearch =
        item.resource_type?.toLowerCase().includes(query) ||
        item.unit?.toLowerCase().includes(query)

      const status = getStockStatus(item.quantity)

      const matchesFilter =
        stockFilter === 'All' || status === stockFilter

      return matchesSearch && matchesFilter
    })
  }, [inventory, inventorySearch, stockFilter])

  // =====================================================
  // INVENTORY SUMMARY BY UNIT
  // =====================================================

  const inventoryByUnit = useMemo(() => {
    const grouped = {}

    inventory.forEach((item) => {
      const unit = item.unit || 'Other'

      if (!grouped[unit]) grouped[unit] = 0

      grouped[unit] += Number(item.quantity) || 0
    })

    return Object.entries(grouped).map(([unit, quantity]) => ({
      unit,
      quantity,
    }))
  }, [inventory])

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-600">
            <Warehouse size={17} />
            <span className="font-semibold">{t('resourceManagement')}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t('title')}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {t('description')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={fetchWarehouses}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            {t('refresh')}
          </Button>

          <Button
            onClick={() => {
              setError('')
              setShowWarehouseForm(true)
            }}
          >
            <Plus size={17} />
            {t('addWarehouse')}
          </Button>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <span className="flex-1">{error}</span>

          <button
            onClick={() => setError('')}
            className="text-red-500 hover:text-red-700"
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={19} />

          <span className="flex-1">{success}</span>

          <button
            onClick={() => setSuccess('')}
            className="text-emerald-600"
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* DASHBOARD SUMMARY */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('totalWarehouses')}
          value={loading ? '—' : formatNumber(warehouses.length, locale)}
          subtitle={t('registeredFacilities')}
          icon={Warehouse}
          color="blue"
        />

        <StatCard
          title={t('activeWarehouses')}
          value={loading ? '—' : formatNumber(activeCount, locale)}
          subtitle={t('currentlyOperational')}
          icon={Building2}
          color="green"
        />

        <StatCard
          title={t('inventoryTypes')}
          value={activeTab === 'details' ? formatNumber(totalInventoryItems, locale) : '—'}
          subtitle={activeTab === 'details' ? t('selectedWarehouse') : t('selectWarehouse')}
          icon={Boxes}
          color="purple"
        />

        <StatCard
          title={t('totalStock')}
          value={activeTab === 'details' ? formatNumber(totalStock, locale) : '—'}
          subtitle={activeTab === 'details' ? t('combinedQuantities') : t('selectWarehouse')}
          icon={PackageCheck}
          color="amber"
        />
      </div>

      {/* TABS */}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={backToWarehouses}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'warehouses'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2">
            <Warehouse size={16} />
            {t('warehouses')}
          </span>
        </button>

        <button
          onClick={() => {
            setSelectedWarehouse(null)
            setActiveTab('nearest')
            setError('')
            setNearestError('')
          }}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'nearest'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2">
            <Navigation size={16} />
            {t('findNearest')}
          </span>
        </button>

        {activeTab === 'details' && selectedWarehouse && (
          <button className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">
            <span className="flex items-center gap-2">
              <Eye size={16} />
              {t('warehouseDetails')}
            </span>
          </button>
        )}
      </div>

      {/* WAREHOUSE LIST */}

      {activeTab === 'warehouses' && (
        <div className="space-y-5">

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder={t('searchWarehouse')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  {t('registeredWarehouses')}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {t('manageFacilities')}
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {formatNumber(filteredWarehouses.length, locale)} {t('warehouseCount')}
              </span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
                <Loader2 size={20} className="animate-spin text-blue-600" />
                {t('loading')}
              </div>
            ) : filteredWarehouses.length === 0 ? (
              <EmptyState
                message={search ? t('noSearchMatch') : t('noWarehouses')}
                description={search ? t('tryAnotherSearch') : t('registerFirst')}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredWarehouses.map((warehouse) => (
                  <div
                    key={warehouse.id}
                    className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Warehouse size={23} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {warehouse.name}
                          </h3>

                          <StatusBadge active={warehouse.is_active} t={t} />
                        </div>

                        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-500">
                          <MapPin size={15} className="mt-0.5 shrink-0" />
                          <span>{warehouse.address}</span>
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                          {warehouse.contact_person && (
                            <span className="flex items-center gap-1">
                              <User size={13} />
                              {warehouse.contact_person}
                            </span>
                          )}

                          {warehouse.contact_phone && (
                            <span className="flex items-center gap-1">
                              <Phone size={13} />
                              {warehouse.contact_phone}
                            </span>
                          )}

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {formatDate(warehouse.created_at, locale)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      onClick={() => selectWarehouse(warehouse)}
                      className="shrink-0"
                    >
                      <Eye size={16} />
                      {t('viewDetails')}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* NEAREST WAREHOUSE FINDER */}

      {activeTab === 'nearest' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <SectionHeading
              icon={LocateFixed}
              title={t('findNearestTitle')}
              subtitle={t('coordinatesDescription')}
            />

            <form onSubmit={handleFindNearest} className="space-y-4">
              <Input
                label={t('latitude')}
                type="number"
                name="latitude"
                step="any"
                min="-90"
                max="90"
                required
                placeholder="Example: 13.0827"
                value={locationForm.latitude}
                onChange={(e) => setLocationForm((prev) => ({
                  ...prev,
                  latitude: e.target.value,
                }))}
              />

              <Input
                label={t('longitude')}
                type="number"
                name="longitude"
                step="any"
                min="-180"
                max="180"
                required
                placeholder="Example: 80.2707"
                value={locationForm.longitude}
                onChange={(e) => setLocationForm((prev) => ({
                  ...prev,
                  longitude: e.target.value,
                }))}
              />

              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={handleUseCurrentLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Crosshair size={17} />
                )}

                {gettingLocation
                  ? t('detectingLocation')
                  : t('useCurrentLocation')}
              </Button>

              <Button
                type="submit"
                className="w-full"
                disabled={findingNearest || gettingLocation}
              >
                {findingNearest ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Navigation size={17} />
                )}

                {findingNearest
                  ? t('searching')
                  : t('findNearestWarehouse')}
              </Button>
            </form>

            {nearestError && (
              <div className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="shrink-0" />
                {nearestError}
              </div>
            )}

            <div className="mt-5 rounded-xl bg-blue-50 p-4 text-xs leading-6 text-blue-700">
              <p className="font-semibold">{t('howItWorks')}</p>

              {t('distanceExplanation')}

              <p className="mt-2">{t('locationPermission')}</p>
            </div>
          </div>

          {/* SEARCH RESULT */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-bold text-slate-900">
              {t('searchResult')}
            </h2>

            {findingNearest ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <Loader2 size={32} className="mb-3 animate-spin text-blue-600" />
                <p className="text-sm">{t('findingNearest')}</p>
              </div>
            ) : nearestResult?.warehouse ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-emerald-700">
                    <CheckCircle size={19} />
                    <span className="text-sm font-bold">
                      {t('nearestFound')}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {nearestResult.warehouse.name}
                  </h3>

                  <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    {nearestResult.warehouse.address}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">{t('distance')}</p>
                    <p className="mt-2 text-2xl font-bold text-blue-600">
                      {formatNumber(nearestResult.distance_km, locale)} km
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">{t('status')}</p>
                    <div className="mt-2">
                      <StatusBadge active={nearestResult.warehouse.is_active} t={t} />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <User size={16} />
                    {nearestResult.warehouse.contact_person || t('contactPersonMissing')}
                  </p>

                  <p className="flex items-center gap-2">
                    <Phone size={16} />
                    {nearestResult.warehouse.contact_phone || t('phoneMissing')}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => selectWarehouse(nearestResult.warehouse)}
                >
                  <Eye size={16} />
                  {t('viewWarehouseDetails')}
                </Button>
              </div>
            ) : (
              <EmptyState
                message={t('noResult')}
                description={t('enterCoordinates')}
              />
            )}
          </div>
        </div>
      )}

      {/* WAREHOUSE DETAILS */}

      {activeTab === 'details' && selectedWarehouse && (
        <div className="space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" onClick={backToWarehouses}>
              <ArrowLeft size={16} />
              {t('backToWarehouses')}
            </Button>

            <StatusBadge active={selectedWarehouse.is_active} t={t} />
          </div>

          {detailsLoading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
              <Loader2 size={22} className="animate-spin text-blue-600" />
              {t('loadingDetails')}
            </div>
          ) : (
            <>
              {/* WAREHOUSE INFORMATION */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Warehouse size={32} />
                  </div>

                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-slate-900">
                      {selectedWarehouse.name}
                    </h2>

                    <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                      <MapPin size={17} className="mt-0.5 shrink-0" />
                      {selectedWarehouse.address}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">{t('latitude')}</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {selectedWarehouse.latitude ?? t('notAvailable')}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">{t('longitude')}</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {selectedWarehouse.longitude ?? t('notAvailable')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                  <div>
                    <p className="mb-1 text-xs text-slate-400">{t('contactPerson')}</p>
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <User size={16} className="text-blue-500" />
                      {selectedWarehouse.contact_person || t('notProvided')}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">{t('contactNumber')}</p>
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Phone size={16} className="text-blue-500" />
                      {selectedWarehouse.contact_phone || t('notProvided')}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">{t('registeredOn')}</p>
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Clock size={16} className="text-blue-500" />
                      {formatDate(selectedWarehouse.created_at, locale)}
                    </p>
                  </div>
                </div>
              </div>

              {/* INVENTORY STATISTICS */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title={t('resourceTypes')}
                  value={formatNumber(totalInventoryItems, locale)}
                  subtitle={t('registeredInventory')}
                  icon={Boxes}
                  color="blue"
                />

                <StatCard
                  title={t('totalStock')}
                  value={formatNumber(totalStock, locale)}
                  subtitle={t('combinedQuantity')}
                  icon={PackageCheck}
                  color="green"
                />

                <StatCard
                  title={t('lowStockItems')}
                  value={formatNumber(lowStockCount, locale)}
                  subtitle={`${t('quantityUpTo')} ${LOW_STOCK_THRESHOLD}`}
                  icon={AlertTriangle}
                  color="amber"
                />

                <StatCard
                  title={t('outOfStock')}
                  value={formatNumber(outOfStockCount, locale)}
                  subtitle={t('zeroQuantity')}
                  icon={AlertCircle}
                  color="purple"
                />
              </div>

              {/* INVENTORY SUMMARY BY UNIT */}

              {inventoryByUnit.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <SectionHeading
                    icon={TrendingUp}
                    title={t('inventorySummary')}
                    subtitle={t('groupedUnits')}
                  />

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {inventoryByUnit.map((item) => (
                      <div
                        key={item.unit}
                        className="rounded-xl bg-blue-50 p-4"
                      >
                        <p className="text-xs font-medium text-blue-600">
                          {t('totalIn')} {item.unit}
                        </p>

                        <p className="mt-2 text-2xl font-bold text-blue-900">
                          {formatNumber(item.quantity, locale)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WAREHOUSE INVENTORY */}

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="flex items-center gap-2 font-bold text-slate-900">
                      <Boxes size={19} className="text-blue-600" />
                      {t('warehouseInventory')}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {t('inventoryDescription')}
                    </p>
                  </div>

                  <Button
                    onClick={() => {
                      setError('')
                      setShowInventoryForm(true)
                    }}
                  >
                    <Plus size={16} />
                    {t('addUpdateInventory')}
                  </Button>
                </div>

                <div className="p-5">
                  {/* INVENTORY SEARCH AND FILTER */}

                  <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        placeholder={t('searchResource')}
                        value={inventorySearch}
                        onChange={(e) => setInventorySearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="relative sm:w-52">
                      <Filter
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="All">{t('allStock')}</option>
                        <option value="Available">{t('available')}</option>
                        <option value="Low stock">{t('lowStock')}</option>
                        <option value="Out of stock">{t('outOfStockStatus')}</option>
                      </select>
                    </div>
                  </div>

                  {/* INVENTORY TABLE */}

                  {inventory.length === 0 ? (
                    <EmptyState
                      message={t('noInventory')}
                      description={t('addResources')}
                    />
                  ) : filteredInventory.length === 0 ? (
                    <EmptyState
                      message={t('noMatchingInventory')}
                      description={t('changeFilters')}
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[750px] text-left">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                            <th className="px-4 py-3 font-semibold">{t('resourceType')}</th>
                            <th className="px-4 py-3 font-semibold">{t('quantity')}</th>
                            <th className="px-4 py-3 font-semibold">{t('unit')}</th>
                            <th className="px-4 py-3 font-semibold">{t('stockStatus')}</th>
                            <th className="px-4 py-3 font-semibold">{t('lastUpdated')}</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {filteredInventory.map((item) => (
                            <tr
                              key={item.id}
                              className="transition hover:bg-slate-50"
                            >
                              <td className="px-4 py-4">
                                <div className="flex items-center gap-2 font-semibold text-slate-800">
                                  <Package size={17} className="text-blue-500" />
                                  <span className="capitalize">{item.resource_type}</span>
                                </div>
                              </td>

                              <td className="px-4 py-4 text-sm font-bold text-slate-800">
                                {formatNumber(item.quantity, locale)}
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-600">
                                {item.unit}
                              </td>

                              <td className="px-4 py-4">
                                <StockBadge quantity={item.quantity} t={t} />
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-500">
                                {formatDate(item.updated_at, locale)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                    <span>
                      {t('showing')} {formatNumber(filteredInventory.length, locale)} {t('of')} {formatNumber(inventory.length, locale)} {t('inventoryItems')}
                    </span>

                    <span>
                      {t('lowThreshold')} {LOW_STOCK_THRESHOLD} {t('units')}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ADD WAREHOUSE MODAL */}

      {showWarehouseForm && (
        <Modal
          title={t('registerNew')}
          onClose={() => setShowWarehouseForm(false)}
          closeLabel={t('close')}
        >
          <form onSubmit={handleCreateWarehouse} className="space-y-4">
            <Input
              label={`${t('warehouseName')} *`}
              name="name"
              required
              minLength={2}
              maxLength={150}
              placeholder={t('enterWarehouseName')}
              value={warehouseForm.name}
              onChange={handleWarehouseChange}
            />

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {t('address')} *
              </span>

              <textarea
                name="address"
                required
                minLength={3}
                maxLength={500}
                rows={3}
                placeholder={t('enterAddress')}
                value={warehouseForm.address}
                onChange={handleWarehouseChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={`${t('latitude')} *`}
                type="number"
                name="latitude"
                step="any"
                min="-90"
                max="90"
                required
                placeholder="13.0827"
                value={warehouseForm.latitude}
                onChange={handleWarehouseChange}
              />

              <Input
                label={`${t('longitude')} *`}
                type="number"
                name="longitude"
                step="any"
                min="-180"
                max="180"
                required
                placeholder="80.2707"
                value={warehouseForm.longitude}
                onChange={handleWarehouseChange}
              />
            </div>

            <Input
              label={t('contactPerson')}
              name="contact_person"
              maxLength={150}
              placeholder={t('enterContact')}
              value={warehouseForm.contact_person}
              onChange={handleWarehouseChange}
            />

            <Input
              label={t('contactNumber')}
              name="contact_phone"
              maxLength={30}
              placeholder={t('enterPhone')}
              value={warehouseForm.contact_phone}
              onChange={handleWarehouseChange}
            />

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowWarehouseForm(false)}
              >
                {t('cancel')}
              </Button>

              <Button type="submit" disabled={savingWarehouse}>
                {savingWarehouse ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}

                {savingWarehouse
                  ? t('registering')
                  : t('registerWarehouse')}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ADD / UPDATE INVENTORY MODAL */}

      {showInventoryForm && (
        <Modal
          title={t('addInventoryTitle')}
          onClose={() => setShowInventoryForm(false)}
          closeLabel={t('close')}
        >
          <form onSubmit={handleSaveInventory} className="space-y-4">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs text-blue-600">
                {t('selectedWarehouse')}
              </p>

              <p className="mt-1 font-bold text-blue-900">
                {selectedWarehouse?.name}
              </p>
            </div>

            <Input
              label={`${t('resourceTypeLabel')} *`}
              name="resource_type"
              required
              minLength={2}
              maxLength={50}
              placeholder={t('exampleResources')}
              value={inventoryForm.resource_type}
              onChange={handleInventoryChange}
            />

            <Input
              label={`${t('quantity')} *`}
              name="quantity"
              type="number"
              min="0"
              step="any"
              required
              placeholder={t('enterQuantity')}
              value={inventoryForm.quantity}
              onChange={handleInventoryChange}
            />

            <Input
              label={`${t('unit')} *`}
              name="unit"
              required
              minLength={1}
              maxLength={30}
              placeholder={t('exampleUnits')}
              value={inventoryForm.unit}
              onChange={handleInventoryChange}
            />

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              {t('duplicateNote')}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowInventoryForm(false)}
              >
                {t('cancel')}
              </Button>

              <Button type="submit" disabled={savingInventory}>
                {savingInventory ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <CheckCircle size={17} />
                )}

                {savingInventory
                  ? t('saving')
                  : t('saveInventory')}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}