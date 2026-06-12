export interface Lead {
  id: string;
  clientName: string;
  companyName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  dateReceived: string;
  status: string;
  amount: number;
  quotationNo?: string;
  emailSource?: string;
  threadId?: string;
  items: QuotationItem[];
  emailActivity: EmailActivity[];
  followupReminder: FollowupReminder | null;
}

export interface FollowupReminder {
  date: string;
  note: string;
  type: 'call' | 'email' | 'meeting' | 'whatsapp';
}

export const ITEM_CATEGORIES = ['Sheet', 'Pipe', 'Rod', 'Flanges', 'Fitting', 'Coil', 'Plate', 'Other'] as const;
export type ItemCategory = typeof ITEM_CATEGORIES[number];

export const UNIT_OPTIONS = [
  { value: 'kg',     label: 'kg (per kilogram)' },
  { value: 'MT',     label: 'MT (per metric ton)' },
  { value: 'sq_ft',  label: 'sq ft (per sq foot)' },
  { value: 'meter',  label: 'meter (per meter)' },
  { value: 'piece',  label: 'piece (per piece)' },
  { value: 'sheet',  label: 'sheet (per sheet)' },
  { value: 'custom', label: 'Custom unit...' },
] as const;

export interface QuotationItem {
  id: string;
  name: string;
  description?: string;
  category?: string;
  unit?: string;
  customUnit?: string;
  quantity: number;
  unitPrice: number;
  tax: number;
  total: number;
}

export interface EmailActivity {
  id: string;
  type: 'received' | 'sent' | 'generated' | 'reply';
  title: string;
  description: string;
  timestamp: string;
}

export const pipelineColumns = [
  { id: 'new', title: 'New Leads', color: 'bg-info' },
  { id: 'email-received', title: 'Email Received', color: 'bg-primary' },
  { id: 'quotation-generated', title: 'Quotation Generated', color: 'bg-accent' },
  { id: 'review-pending', title: 'Review Pending', color: 'bg-warning' },
  { id: 'sent-to-client', title: 'Sent to Client', color: 'bg-success' },
  { id: 'closed', title: 'Closed', color: 'bg-muted-foreground' },
];

export const sampleLeads: Lead[] = [
  {
    id: '1',
    clientName: 'Mayur Jain',
    companyName: 'M B Metal',
    email: 'mayur@mbmetal.com',
    phone: '+91 98765 43210',
    subject: 'Request for SS Pipe Quote',
    message: 'Dear Sir, We require quotation for SS 304 pipes in various sizes for our upcoming project. Please provide your best rates with delivery timeline. Regards, Mayur Jain',
    dateReceived: '2025-04-07',
    status: 'quotation-generated',
    amount: 920400,
    followupReminder: { date: '2025-04-10', note: 'Send revised quote with discount', type: 'email' },
    items: [
      { id: '1a', name: 'SS 304 Pipe 1"', description: 'Stainless Steel 304 Grade, 1 inch', quantity: 200, unitPrice: 1200, tax: 18, total: 283200 },
      { id: '1b', name: 'SS 304 Pipe 2"', description: 'Stainless Steel 304 Grade, 2 inch', quantity: 150, unitPrice: 2400, tax: 18, total: 424800 },
      { id: '1c', name: 'SS 304 Elbow', description: '90° Elbow Fitting', quantity: 100, unitPrice: 1800, tax: 18, total: 212400 },
    ],
    emailActivity: [
      { id: 'e1', type: 'received', title: 'Email Received', description: 'Inquiry for SS Pipe Quote from Mayur Jain', timestamp: '2025-04-07T10:30:00' },
      { id: 'e2', type: 'generated', title: 'Quotation Generated', description: 'AI generated quotation #QT-2025-001', timestamp: '2025-04-07T10:32:00' },
    ],
  },
  {
    id: '2',
    clientName: 'Sanjay Godkar',
    companyName: 'General Instruments',
    email: 'sanjay@geninstruments.com',
    phone: '+91 99887 76655',
    subject: 'Inquiry for Pipes',
    message: 'Hello, We need a quote for GI and MS pipes for our factory setup. Please share catalogue and pricing. Thanks, Sanjay',
    dateReceived: '2025-04-06',
    status: 'review-pending',
    amount: 780000,
    followupReminder: { date: '2025-04-09', note: 'Call to discuss pricing', type: 'call' },
    items: [
      { id: '2a', name: 'GI Pipe 1.5"', description: 'Galvanized Iron Pipe, 1.5 inch', quantity: 300, unitPrice: 800, tax: 18, total: 283200 },
      { id: '2b', name: 'MS Pipe 2"', description: 'Mild Steel Pipe, 2 inch', quantity: 200, unitPrice: 1500, tax: 18, total: 354000 },
      { id: '2c', name: 'Pipe Clamps', description: 'Heavy duty pipe clamps', quantity: 500, unitPrice: 240, tax: 18, total: 141600 },
    ],
    emailActivity: [
      { id: 'e3', type: 'received', title: 'Email Received', description: 'Inquiry for Pipes from Sanjay Godkar', timestamp: '2025-04-06T14:00:00' },
      { id: 'e4', type: 'generated', title: 'Quotation Generated', description: 'AI generated quotation #QT-2025-002', timestamp: '2025-04-06T14:05:00' },
      { id: 'e5', type: 'sent', title: 'Review Requested', description: 'Quotation sent for internal review', timestamp: '2025-04-06T14:10:00' },
    ],
  },
  {
    id: '3',
    clientName: 'Priya Sharma',
    companyName: 'BuildRight Construction',
    email: 'priya@buildright.in',
    phone: '+91 87654 32109',
    subject: 'Bulk Order - Construction Materials',
    message: 'Hi, We are looking for bulk supply of construction steel materials. Please provide quotation for TMT bars and channels.',
    dateReceived: '2025-04-08',
    status: 'new',
    amount: 0,
    followupReminder: null,
    items: [],
    emailActivity: [
      { id: 'e6', type: 'received', title: 'Email Received', description: 'Bulk order inquiry from Priya Sharma', timestamp: '2025-04-08T09:15:00' },
    ],
  },
  {
    id: '4',
    clientName: 'Rajesh Patel',
    companyName: 'Patel Engineering',
    email: 'rajesh@pateleng.com',
    phone: '+91 76543 21098',
    subject: 'Valve and Fitting Quote',
    message: 'We need SS valves and fittings for our chemical plant. Urgent requirement.',
    dateReceived: '2025-04-05',
    status: 'sent-to-client',
    amount: 1250000,
    followupReminder: { date: '2025-04-11', note: 'Follow up on quote response', type: 'whatsapp' },
    items: [
      { id: '4a', name: 'SS Ball Valve 2"', description: 'Stainless Steel Ball Valve', quantity: 50, unitPrice: 8500, tax: 18, total: 501500 },
      { id: '4b', name: 'SS Gate Valve 3"', description: 'Stainless Steel Gate Valve', quantity: 30, unitPrice: 12000, tax: 18, total: 424800 },
      { id: '4c', name: 'Flanges', description: 'SS 304 Flanges', quantity: 80, unitPrice: 3400, tax: 18, total: 320960 },
    ],
    emailActivity: [
      { id: 'e7', type: 'received', title: 'Email Received', description: 'Valve inquiry from Rajesh Patel', timestamp: '2025-04-05T11:00:00' },
      { id: 'e8', type: 'generated', title: 'Quotation Generated', description: 'AI generated quotation #QT-2025-003', timestamp: '2025-04-05T11:03:00' },
      { id: 'e9', type: 'sent', title: 'Quotation Sent', description: 'Quotation emailed to client', timestamp: '2025-04-05T15:00:00' },
    ],
  },
  {
    id: '5',
    clientName: 'Amit Desai',
    companyName: 'Desai Industries',
    email: 'amit@desaiind.com',
    phone: '+91 65432 10987',
    subject: 'Annual Contract for Pipes',
    message: 'Looking to set up annual supply contract for various pipes.',
    dateReceived: '2025-04-04',
    status: 'closed',
    amount: 3500000,
    followupReminder: null,
    items: [
      { id: '5a', name: 'Annual Supply - SS Pipes', description: 'Mixed sizes, monthly delivery', quantity: 1, unitPrice: 3500000, tax: 18, total: 4130000 },
    ],
    emailActivity: [
      { id: 'e10', type: 'received', title: 'Email Received', description: 'Annual contract inquiry', timestamp: '2025-04-04T08:00:00' },
      { id: 'e11', type: 'generated', title: 'Proposal Generated', description: 'AI generated proposal', timestamp: '2025-04-04T08:05:00' },
      { id: 'e12', type: 'sent', title: 'Proposal Sent', description: 'Proposal emailed to client', timestamp: '2025-04-04T10:00:00' },
      { id: 'e13', type: 'reply', title: 'Client Accepted', description: 'Amit confirmed the contract', timestamp: '2025-04-04T16:00:00' },
    ],
  },
  {
    id: '6',
    clientName: 'Neha Kulkarni',
    companyName: 'TechFab Solutions',
    email: 'neha@techfab.in',
    phone: '+91 54321 09876',
    subject: 'Custom Fabrication Quote',
    message: 'Need custom fabricated SS components as per attached drawings.',
    dateReceived: '2025-04-08',
    status: 'email-received',
    amount: 0,
    followupReminder: { date: '2025-04-12', note: 'Schedule meeting to discuss drawings', type: 'meeting' },
    items: [],
    emailActivity: [
      { id: 'e14', type: 'received', title: 'Email Received', description: 'Custom fabrication inquiry from Neha', timestamp: '2025-04-08T11:30:00' },
    ],
  },
];

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
