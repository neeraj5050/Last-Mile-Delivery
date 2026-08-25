import { DeliveryOrder, WarehouseHub } from './types';

export const SAMPLE_HUBS: Record<string, WarehouseHub> = {
  Bangalore: {
    id: 'hub_blr_01',
    name: 'Mappls Indiranagar Fulfillment Center',
    address: 'Plot 42, 100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
    latitude: 12.9719,
    longitude: 77.6412,
    eLoc: 'MMI001',
    city: 'Bangalore'
  },
  Delhi: {
    id: 'hub_del_01',
    name: 'Mappls Okhla Industrial Logistics Hub',
    address: 'Phase III, Okhla Industrial Area, New Delhi, Delhi 110020',
    latitude: 28.5355,
    longitude: 77.2732,
    eLoc: 'MMI002',
    city: 'Delhi'
  },
  Mumbai: {
    id: 'hub_bom_01',
    name: 'Mappls BKC Kurla Central Distribution Hub',
    address: 'G Block, Bandra Kurla Complex, Bandra East, Mumbai, Maharashtra 400051',
    latitude: 19.0657,
    longitude: 72.8688,
    eLoc: 'MMI003',
    city: 'Mumbai'
  }
};

export const SAMPLE_BANGALORE_ORDERS: Omit<DeliveryOrder, 'riskAnalysis'>[] = [
  {
    id: 'ord_blr_01',
    orderNumber: 'IND-88421',
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98450 12345',
    rawAddress: 'Flat 402, Sai Orchid Apt, 12th Main, 4th Cross, HAL 2nd Stage, Indiranagar, Bangalore 560038',
    city: 'Bangalore',
    pincode: '560038',
    latitude: 12.9698,
    longitude: 77.6455,
    packageWeightKg: 1.4,
    priority: 'HIGH',
    status: 'PENDING',
    timeWindow: { start: '10:00', end: '12:30' }
  },
  {
    id: 'ord_blr_02',
    orderNumber: 'IND-88422',
    customerName: 'Pooja Iyer',
    customerPhone: '+91 97412 88765',
    rawAddress: 'Near Sony World Signal, Koramangala 4th Block, Bengaluru',
    city: 'Bangalore',
    pincode: '560034',
    latitude: 12.9345,
    longitude: 77.6288,
    packageWeightKg: 0.8,
    priority: 'NORMAL',
    status: 'PENDING',
    timeWindow: { start: '11:00', end: '14:00' }
  },
  {
    id: 'ord_blr_03',
    orderNumber: 'IND-88423',
    customerName: 'Vikramaditya Roy',
    customerPhone: '+91 98860 55432',
    rawAddress: 'Villa 14, Rainbow Drive Layout, Sarjapur Main Rd, Carmelaram, Bangalore 560035',
    city: 'Bangalore',
    pincode: '560035',
    latitude: 12.9082,
    longitude: 77.6983,
    packageWeightKg: 3.2,
    priority: 'NORMAL',
    status: 'PENDING',
    timeWindow: { start: '12:00', end: '16:00' }
  },
  {
    id: 'ord_blr_04',
    orderNumber: 'IND-88424',
    customerName: 'Meera Nair',
    customerPhone: '+91 91080 34211',
    rawAddress: 'Behind BDA Complex, HSR Layout Sector 2, Bangalore',
    city: 'Bangalore',
    pincode: '560102',
    latitude: 12.9118,
    longitude: 77.6482,
    packageWeightKg: 2.1,
    priority: 'HIGH',
    status: 'PENDING',
    timeWindow: { start: '09:30', end: '11:30' }
  },
  {
    id: 'ord_blr_05',
    orderNumber: 'IND-88425',
    customerName: 'Dr. Suresh Kulkarni',
    customerPhone: '+91 94481 99012',
    rawAddress: '#88/2, Ground Floor, 14th Main, Domlur 2nd Stage, Bangalore 560071',
    city: 'Bangalore',
    pincode: '560071',
    latitude: 12.9609,
    longitude: 77.6387,
    packageWeightKg: 0.5,
    priority: 'URGENT_MEDICINE',
    status: 'PENDING',
    timeWindow: { start: '09:00', end: '10:30' }
  },
  {
    id: 'ord_blr_06',
    orderNumber: 'IND-88426',
    customerName: 'Deepak Chawla',
    customerPhone: '+91 96112 43210',
    rawAddress: 'Koramangala 6th Block, Bangalore',
    city: 'Bangalore',
    pincode: '560095',
    latitude: 12.9389,
    longitude: 77.6215,
    packageWeightKg: 1.9,
    priority: 'NORMAL',
    status: 'PENDING',
    timeWindow: { start: '13:00', end: '16:30' }
  },
  {
    id: 'ord_blr_07',
    orderNumber: 'IND-88427',
    customerName: 'Ananya Deshmukh',
    customerPhone: '+91 99001 77889',
    rawAddress: 'Tower 3, Flat 1104, Prestige St Johns Woods, Tavarekere Main Rd, SG Palya, Bengaluru 560029',
    city: 'Bangalore',
    pincode: '560029',
    latitude: 12.9267,
    longitude: 77.6105,
    packageWeightKg: 4.5,
    priority: 'NORMAL',
    status: 'PENDING',
    timeWindow: { start: '14:00', end: '18:00' }
  },
  {
    id: 'ord_blr_08',
    orderNumber: 'IND-88428',
    customerName: 'Karan Patel',
    customerPhone: '+91 98200 45678',
    rawAddress: 'Opposite Toit Brewpub, 100ft Road, Indiranagar, Bangalore 560038',
    city: 'Bangalore',
    pincode: '560038',
    latitude: 12.9789,
    longitude: 77.6408,
    packageWeightKg: 1.1,
    priority: 'VIP',
    status: 'PENDING',
    timeWindow: { start: '10:30', end: '13:00' }
  }
];

export const SAMPLE_DELHI_ORDERS: Omit<DeliveryOrder, 'riskAnalysis'>[] = [
  {
    id: 'ord_del_01',
    orderNumber: 'DEL-10291',
    customerName: 'Rajesh Malhotra',
    customerPhone: '+91 98110 33421',
    rawAddress: 'B-44, Greater Kailash 1, Near M Block Market, New Delhi 110048',
    city: 'Delhi',
    pincode: '110048',
    latitude: 28.5535,
    longitude: 77.2412,
    packageWeightKg: 1.2,
    priority: 'HIGH',
    status: 'PENDING'
  },
  {
    id: 'ord_del_02',
    orderNumber: 'DEL-10292',
    customerName: 'Simran Kaur',
    customerPhone: '+91 99100 88219',
    rawAddress: 'Saket, Near Select Citywalk, New Delhi',
    city: 'Delhi',
    pincode: '110017',
    latitude: 28.5284,
    longitude: 77.2185,
    packageWeightKg: 2.0,
    priority: 'NORMAL',
    status: 'PENDING'
  },
  {
    id: 'ord_del_03',
    orderNumber: 'DEL-10293',
    customerName: 'Amit Bansal',
    customerPhone: '+91 98711 66543',
    rawAddress: 'Flat 702, Cyber Heights, DLF Phase 2, Gurugram 122002',
    city: 'Delhi',
    pincode: '122002',
    latitude: 28.4891,
    longitude: 77.0894,
    packageWeightKg: 0.9,
    priority: 'URGENT_MEDICINE',
    status: 'PENDING'
  }
];
