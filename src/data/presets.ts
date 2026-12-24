export type PresetId =
  | 'tile-stone'
  | 'flatbed-logistics'
  | 'real-estate'
  | 'boutique-salon'
  | 'farm-machinery'
  | 'dhaba-restaurant'
  | 'wedding-palace'
  | 'ielts-immigration'
  | 'coaching-institute'
  | 'jewellery-showroom'
  | 'phulkari-boutique'
  | 'clothing-boutique'
  | 'family-clinic';

/** Gurmukhi (Punjabi) copy for a preset. */
export interface PresetCopyPa {
  name: string;
  shortName: string;
  headline: string;
  subcopy: string;
  cta: string;
  serviceTags: string[];
  trustSignals: string[];
}

export interface IndustryPreset {
  id: PresetId;
  name: string;
  shortName: string;
  accent: string;
  audience: string;
  headline: string;
  subcopy: string;
  cta: string;
  serviceTags: string[];
  trustSignals: string[];
  pa: PresetCopyPa;
}

// Sample copy is intentionally generic: no real business names, addresses or phone numbers.
export const PRESETS: IndustryPreset[] = [
  {
    id: 'tile-stone',
    name: 'Tile & Stone Showroom',
    shortName: 'Tile & Stone',
    accent: '#F59E0B',
    audience: 'homeowners, kitchen and bath remodelers, and contractors choosing surfaces in person',
    headline: 'Touch the stone before it touches your home.',
    subcopy:
      'Walk a curated showroom of porcelain, natural stone and mosaic slabs, then leave with samples, measurements and a clear install timeline.',
    cta: 'Book a Showroom Visit',
    serviceTags: ['Porcelain & Ceramic', 'Natural Stone Slabs', 'Backsplash Design', 'Contractor Pricing'],
    trustSignals: ['Free take-home samples', 'Licensed installers', 'In-stock slab yard', 'Written quotes in 48h'],
    pa: {
      name: "ਟਾਈਲ ਤੇ ਪੱਥਰ ਸ਼ੋਅਰੂਮ",
      shortName: "ਟਾਈਲ ਤੇ ਪੱਥਰ",
      headline: "ਪੱਥਰ ਘਰ ਲੱਗਣ ਤੋਂ ਪਹਿਲਾਂ ਹੱਥ ਲਾ ਕੇ ਵੇਖੋ।",
      subcopy: "ਪੋਰਸਲੀਨ, ਕੁਦਰਤੀ ਪੱਥਰ ਤੇ ਮੋਜ਼ੇਕ ਦਾ ਸ਼ੋਅਰੂਮ ਘੁੰਮੋ, ਨਮੂਨੇ, ਨਾਪ ਅਤੇ ਲਗਵਾਈ ਦਾ ਸਾਫ਼ ਸਮਾਂ ਨਾਲ ਲੈ ਜਾਓ।",
      cta: "ਸ਼ੋਅਰੂਮ ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਪੋਰਸਲੀਨ ਤੇ ਸਿਰਾਮਿਕ", "ਕੁਦਰਤੀ ਪੱਥਰ", "ਰਸੋਈ ਡਿਜ਼ਾਈਨ", "ਠੇਕੇਦਾਰ ਰੇਟ"],
      trustSignals: ["ਮੁਫ਼ਤ ਨਮੂਨੇ", "ਤਜਰਬੇਕਾਰ ਮਿਸਤਰੀ", "ਸਟਾਕ ਵਿੱਚ ਸਲੈਬਾਂ", "48 ਘੰਟੇ ਵਿੱਚ ਲਿਖਤੀ ਕੋਟੇਸ਼ਨ"],
    },
  },
  {
    id: 'flatbed-logistics',
    name: 'Flatbed Trucking & Logistics',
    shortName: 'Flatbed Logistics',
    accent: '#F97316',
    audience: 'construction suppliers, manufacturers and project managers moving oversized or time-critical loads',
    headline: 'Oversized loads. Undersized surprises.',
    subcopy:
      'Flatbed, step-deck and heavy-haul capacity with load securement you can verify and dispatch updates you do not have to chase.',
    cta: 'Request a Freight Quote',
    serviceTags: ['Flatbed & Step-Deck', 'Heavy Haul', 'Regional Dedicated Lanes', 'Load Securement'],
    trustSignals: ['DOT-compliant fleet', 'Fully insured cargo', 'Real-time dispatch updates', 'Safety-trained drivers'],
    pa: {
      name: "ਫਲੈਟਬੈੱਡ ਟਰੱਕਿੰਗ ਤੇ ਲੌਜਿਸਟਿਕਸ",
      shortName: "ਫਲੈਟਬੈੱਡ ਲੌਜਿਸਟਿਕਸ",
      headline: "ਭਾਰੀ ਮਾਲ, ਹਲਕੀ ਚਿੰਤਾ।",
      subcopy: "ਫਲੈਟਬੈੱਡ ਤੇ ਹੈਵੀ-ਹੌਲ ਗੱਡੀਆਂ, ਪੱਕੀ ਲੋਡ ਬੰਨ੍ਹਾਈ ਅਤੇ ਬਿਨਾਂ ਪੁੱਛੇ ਮਿਲਦੀ ਲਾਈਵ ਜਾਣਕਾਰੀ।",
      cta: "ਭਾੜੇ ਦਾ ਰੇਟ ਮੰਗੋ",
      serviceTags: ["ਫਲੈਟਬੈੱਡ", "ਹੈਵੀ ਹੌਲ", "ਨਿਯਮਿਤ ਰੂਟ", "ਸੁਰੱਖਿਅਤ ਲੋਡਿੰਗ"],
      trustSignals: ["ਪੂਰੇ ਕਾਗਜ਼ ਵਾਲੀਆਂ ਗੱਡੀਆਂ", "ਮਾਲ ਦਾ ਬੀਮਾ", "ਸਮੇਂ-ਸਮੇਂ ਤੇ ਅਪਡੇਟ", "ਸਿਖਲਾਈ ਪ੍ਰਾਪਤ ਡਰਾਈਵਰ"],
    },
  },
  {
    id: 'real-estate',
    name: 'Independent Real Estate Firm',
    shortName: 'Real Estate',
    accent: '#38BDF8',
    audience: 'first-time buyers, relocating families and sellers who want a local advisor instead of a call center',
    headline: 'Local knowledge. Straight answers. Your next address.',
    subcopy:
      'An independent brokerage that prices with neighborhood data, markets with intent and stays reachable from first showing to closing day.',
    cta: 'Get a Home Valuation',
    serviceTags: ['Buyer Representation', 'Listing & Staging', 'Relocation Support', 'Market Valuations'],
    trustSignals: ['Licensed local agents', 'Verified client reviews', 'Neighborhood market reports', 'No-pressure consultations'],
    pa: {
      name: "ਸੁਤੰਤਰ ਪ੍ਰਾਪਰਟੀ ਫਰਮ",
      shortName: "ਪ੍ਰਾਪਰਟੀ",
      headline: "ਇਲਾਕੇ ਦੀ ਜਾਣਕਾਰੀ, ਸਿੱਧੀ ਗੱਲ, ਤੁਹਾਡਾ ਅਗਲਾ ਪਤਾ।",
      subcopy: "ਇਲਾਕੇ ਦੇ ਅੰਕੜਿਆਂ ਨਾਲ ਕੀਮਤ, ਸੋਚ-ਸਮਝ ਕੇ ਮਾਰਕੀਟਿੰਗ ਅਤੇ ਪਹਿਲੀ ਵਿਜ਼ਿਟ ਤੋਂ ਰਜਿਸਟਰੀ ਤੱਕ ਹਮੇਸ਼ਾ ਪਹੁੰਚ ਵਿੱਚ।",
      cta: "ਘਰ ਦੀ ਕੀਮਤ ਪੁੱਛੋ",
      serviceTags: ["ਖਰੀਦਦਾਰ ਸਹਾਇਤਾ", "ਵਿਕਰੀ ਤੇ ਸਜਾਵਟ", "ਸ਼ਹਿਰ ਬਦਲਣ ਵਿੱਚ ਮਦਦ", "ਮਾਰਕੀਟ ਮੁੱਲ"],
      trustSignals: ["ਸਥਾਨਕ ਤਜਰਬੇਕਾਰ ਏਜੰਟ", "ਗਾਹਕਾਂ ਦੇ ਸੱਚੇ ਰਿਵਿਊ", "ਇਲਾਕੇ ਦੀ ਮਾਰਕੀਟ ਰਿਪੋਰਟ", "ਬਿਨਾਂ ਦਬਾਅ ਸਲਾਹ"],
    },
  },
  {
    id: 'boutique-salon',
    name: 'Boutique Salon & Studio',
    shortName: 'Boutique Salon',
    accent: '#F472B6',
    audience: 'clients looking for a personal stylist, color specialists and a calm, appointment-first studio',
    headline: 'Your chair, your stylist, your signature look.',
    subcopy:
      'A small-team studio for precision cuts, dimensional color and bridal styling, booked around your schedule, never rushed.',
    cta: 'Book an Appointment',
    serviceTags: ['Precision Cuts', 'Dimensional Color', 'Bridal & Events', 'Treatments & Care'],
    trustSignals: ['Certified colorists', 'Real client portfolio', 'Online booking', 'Consultation before every service'],
    pa: {
      name: "ਬੁਟੀਕ ਸੈਲੂਨ ਤੇ ਸਟੂਡੀਓ",
      shortName: "ਬੁਟੀਕ ਸੈਲੂਨ",
      headline: "ਤੁਹਾਡੀ ਕੁਰਸੀ, ਤੁਹਾਡਾ ਸਟਾਈਲਿਸਟ, ਤੁਹਾਡਾ ਆਪਣਾ ਲੁੱਕ।",
      subcopy: "ਸਹੀ ਕਟਿੰਗ, ਰੰਗ ਅਤੇ ਦੁਲਹਨ ਸਟਾਈਲਿੰਗ ਲਈ ਛੋਟੀ ਟੀਮ ਦਾ ਸ਼ਾਂਤ ਸਟੂਡੀਓ, ਤੁਹਾਡੇ ਸਮੇਂ ਮੁਤਾਬਕ, ਕਦੇ ਕਾਹਲੀ ਨਹੀਂ।",
      cta: "ਅਪੌਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਸਹੀ ਕਟਿੰਗ", "ਹੇਅਰ ਕਲਰ", "ਦੁਲਹਨ ਮੇਕਅੱਪ", "ਹੇਅਰ ਟ੍ਰੀਟਮੈਂਟ"],
      trustSignals: ["ਸਿਖਲਾਈ ਪ੍ਰਾਪਤ ਕਲਰਿਸਟ", "ਅਸਲੀ ਕੰਮ ਦਾ ਪੋਰਟਫੋਲੀਓ", "ਆਨਲਾਈਨ ਬੁਕਿੰਗ", "ਹਰ ਸੇਵਾ ਤੋਂ ਪਹਿਲਾਂ ਸਲਾਹ"],
    },
  },
  {
    id: 'farm-machinery',
    name: "Farm Machinery Dealer",
    shortName: "Farm Machinery",
    accent: '#22C55E',
    audience: "farmers and farm contractors comparing tractors, harvesters and implements before the season",
    headline: "See the power of your farm before you buy it.",
    subcopy: "Tractors, harvesters and implements in one showroom, with clear pricing, finance guidance and service that reaches the village on time.",
    cta: "Ask for a Price",
    serviceTags: ["Tractors", "Combine Harvesters", "Farm Implements", "Service & Spare Parts"],
    trustSignals: ["Finance guidance", "Test drive on request", "Genuine spare parts", "Village-level service"],
    pa: {
      name: "ਖੇਤੀ ਮਸ਼ੀਨਰੀ ਡੀਲਰ",
      shortName: "ਖੇਤੀ ਮਸ਼ੀਨਰੀ",
      headline: "ਖੇਤ ਦੀ ਤਾਕਤ, ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਵੇਖੋ।",
      subcopy: "ਟਰੈਕਟਰ, ਕੰਬਾਈਨ ਤੇ ਖੇਤੀ ਔਜ਼ਾਰ ਇੱਕੋ ਸ਼ੋਅਰੂਮ ਵਿੱਚ, ਸਾਫ਼ ਕੀਮਤ, ਫਾਈਨੈਂਸ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਪਿੰਡ ਤੱਕ ਸਮੇਂ ਸਿਰ ਸਰਵਿਸ।",
      cta: "ਕੀਮਤ ਪੁੱਛੋ",
      serviceTags: ["ਟਰੈਕਟਰ", "ਕੰਬਾਈਨ ਹਾਰਵੈਸਟਰ", "ਖੇਤੀ ਔਜ਼ਾਰ", "ਸਰਵਿਸ ਤੇ ਸਪੇਅਰ ਪਾਰਟਸ"],
      trustSignals: ["ਫਾਈਨੈਂਸ ਦੀ ਜਾਣਕਾਰੀ", "ਮੰਗ ਤੇ ਟੈਸਟ ਡਰਾਈਵ", "ਅਸਲੀ ਸਪੇਅਰ ਪਾਰਟਸ", "ਪਿੰਡ ਤੱਕ ਸਰਵਿਸ"],
    },
  },
  {
    id: 'dhaba-restaurant',
    name: "Dhaba & Family Restaurant",
    shortName: "Dhaba",
    accent: '#EF4444',
    audience: "families, travellers and office groups choosing a place to eat",
    headline: "Real taste. Slow-cooked. Served with love.",
    subcopy: "Tandoor, tadka and home-style Punjabi dishes made fresh every day, with family seating, takeaway and party orders.",
    cta: "Reserve a Table",
    serviceTags: ["Punjabi Thali", "Tandoor & Grill", "Takeaway & Delivery", "Party Orders"],
    trustSignals: ["Fresh ingredients daily", "Family seating", "Hygiene-first kitchen", "Bulk orders on request"],
    pa: {
      name: "ਢਾਬਾ ਤੇ ਫੈਮਿਲੀ ਰੈਸਟੋਰੈਂਟ",
      shortName: "ਢਾਬਾ",
      headline: "ਅਸਲੀ ਸੁਆਦ, ਹੌਲੀ ਆਂਚ, ਪਿਆਰ ਨਾਲ ਪਰੋਸਿਆ।",
      subcopy: "ਤੰਦੂਰ, ਤੜਕਾ ਅਤੇ ਘਰ ਵਰਗੇ ਪੰਜਾਬੀ ਪਕਵਾਨ ਹਰ ਰੋਜ਼ ਤਾਜ਼ੇ, ਪਰਿਵਾਰ ਲਈ ਬੈਠਣ ਦੀ ਥਾਂ, ਟੇਕਅਵੇ ਤੇ ਪਾਰਟੀ ਆਰਡਰ।",
      cta: "ਮੇਜ਼ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਪੰਜਾਬੀ ਥਾਲੀ", "ਤੰਦੂਰ ਤੇ ਗ੍ਰਿਲ", "ਟੇਕਅਵੇ ਤੇ ਡਿਲੀਵਰੀ", "ਪਾਰਟੀ ਆਰਡਰ"],
      trustSignals: ["ਹਰ ਰੋਜ਼ ਤਾਜ਼ਾ ਸਮਾਨ", "ਪਰਿਵਾਰ ਲਈ ਬੈਠਕ", "ਸਾਫ਼-ਸੁਥਰੀ ਰਸੋਈ", "ਵੱਡੇ ਆਰਡਰ ਮੰਗ ਤੇ"],
    },
  },
  {
    id: 'wedding-palace',
    name: "Wedding Palace & Photography",
    shortName: "Wedding Palace",
    accent: '#E879F9',
    audience: "families planning weddings, engagements and receptions who want venue, decor and photography in one place",
    headline: "Your big day, planned like it matters.",
    subcopy: "Spacious halls, decor, catering coordination and cinematic photography, planned with one point of contact from booking to farewell.",
    cta: "Check Available Dates",
    serviceTags: ["Banquet Halls", "Stage & Decor", "Catering Coordination", "Photo & Video"],
    trustSignals: ["Date-blocking in writing", "Parking and guest seating", "Backup power", "One point of contact"],
    pa: {
      name: "ਵਿਆਹ ਪੈਲੇਸ ਤੇ ਫੋਟੋਗ੍ਰਾਫੀ",
      shortName: "ਵਿਆਹ ਪੈਲੇਸ",
      headline: "ਤੁਹਾਡਾ ਖ਼ਾਸ ਦਿਨ, ਪੂਰੀ ਤਿਆਰੀ ਨਾਲ।",
      subcopy: "ਖੁੱਲ੍ਹੇ ਹਾਲ, ਸਜਾਵਟ, ਖਾਣੇ ਦਾ ਇੰਤਜ਼ਾਮ ਤੇ ਸਿਨੇਮੈਟਿਕ ਫੋਟੋਗ੍ਰਾਫੀ, ਬੁਕਿੰਗ ਤੋਂ ਵਿਦਾਈ ਤੱਕ ਇੱਕੋ ਸੰਪਰਕ ਨਾਲ।",
      cta: "ਖਾਲੀ ਤਰੀਕਾਂ ਵੇਖੋ",
      serviceTags: ["ਬੈਂਕੁਇਟ ਹਾਲ", "ਸਟੇਜ ਤੇ ਸਜਾਵਟ", "ਖਾਣੇ ਦਾ ਇੰਤਜ਼ਾਮ", "ਫੋਟੋ ਤੇ ਵੀਡੀਓ"],
      trustSignals: ["ਤਰੀਕ ਦੀ ਲਿਖਤੀ ਪੁਸ਼ਟੀ", "ਪਾਰਕਿੰਗ ਤੇ ਮਹਿਮਾਨਾਂ ਲਈ ਬੈਠਕ", "ਬੈਕਅੱਪ ਬਿਜਲੀ", "ਇੱਕ ਹੀ ਸੰਪਰਕ ਵਿਅਕਤੀ"],
    },
  },
  {
    id: 'ielts-immigration',
    name: "IELTS & Immigration Centre",
    shortName: "IELTS & Immigration",
    accent: '#3B82F6',
    audience: "students and families planning to study or settle abroad who need honest, step-by-step guidance",
    headline: "Plan your move abroad, one clear step at a time.",
    subcopy: "IELTS coaching, document checks and honest guidance on study and work routes, with timelines explained before any fee is discussed.",
    cta: "Book a Free Counselling",
    serviceTags: ["IELTS & PTE Coaching", "Study Visa Guidance", "Document Checklist", "Mock Tests"],
    trustSignals: ["Honest, written timelines", "Small batch sizes", "Mock tests every week", "No guaranteed-visa claims"],
    pa: {
      name: "IELTS ਤੇ ਇਮੀਗ੍ਰੇਸ਼ਨ ਸੈਂਟਰ",
      shortName: "IELTS ਤੇ ਇਮੀਗ੍ਰੇਸ਼ਨ",
      headline: "ਵਿਦੇਸ਼ ਦੀ ਯੋਜਨਾ, ਇੱਕ-ਇੱਕ ਸਾਫ਼ ਕਦਮ ਨਾਲ।",
      subcopy: "IELTS ਕੋਚਿੰਗ, ਕਾਗਜ਼ਾਂ ਦੀ ਜਾਂਚ ਅਤੇ ਪੜ੍ਹਾਈ ਤੇ ਕੰਮ ਦੇ ਰਾਹਾਂ ਬਾਰੇ ਸੱਚੀ ਸਲਾਹ, ਫੀਸ ਦੀ ਗੱਲ ਤੋਂ ਪਹਿਲਾਂ ਸਮਾਂ-ਸਾਰਣੀ ਸਮਝਾਈ ਜਾਂਦੀ ਹੈ।",
      cta: "ਮੁਫ਼ਤ ਸਲਾਹ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["IELTS ਤੇ PTE ਕੋਚਿੰਗ", "ਸਟੱਡੀ ਵੀਜ਼ਾ ਸਲਾਹ", "ਕਾਗਜ਼ਾਂ ਦੀ ਸੂਚੀ", "ਮੌਕ ਟੈਸਟ"],
      trustSignals: ["ਸੱਚੀ ਤੇ ਲਿਖਤੀ ਸਮਾਂ-ਸਾਰਣੀ", "ਛੋਟੇ ਬੈਚ", "ਹਰ ਹਫ਼ਤੇ ਮੌਕ ਟੈਸਟ", "ਵੀਜ਼ੇ ਦੀ ਪੱਕੀ ਗਰੰਟੀ ਦਾ ਦਾਅਵਾ ਨਹੀਂ"],
    },
  },
  {
    id: 'coaching-institute',
    name: "Coaching Institute",
    shortName: "Coaching",
    accent: '#A3E635',
    audience: "students and parents comparing coaching for school boards, competitive exams and spoken English",
    headline: "Learn with a plan. Improve every week.",
    subcopy: "Small batches, regular tests and clear progress reports for school, competitive exams and spoken English.",
    cta: "Book a Demo Class",
    serviceTags: ["School Tuition", "Competitive Exams", "Spoken English", "Weekly Tests"],
    trustSignals: ["Free demo class", "Small batches", "Monthly parent updates", "Doubt-clearing sessions"],
    pa: {
      name: "ਕੋਚਿੰਗ ਇੰਸਟੀਚਿਊਟ",
      shortName: "ਕੋਚਿੰਗ",
      headline: "ਯੋਜਨਾ ਨਾਲ ਪੜ੍ਹੋ, ਹਰ ਹਫ਼ਤੇ ਸੁਧਾਰ ਵੇਖੋ।",
      subcopy: "ਸਕੂਲ, ਮੁਕਾਬਲੇ ਦੀਆਂ ਪ੍ਰੀਖਿਆਵਾਂ ਅਤੇ ਬੋਲਚਾਲ ਦੀ ਅੰਗਰੇਜ਼ੀ ਲਈ ਛੋਟੇ ਬੈਚ, ਨਿਯਮਿਤ ਟੈਸਟ ਅਤੇ ਸਾਫ਼ ਤਰੱਕੀ ਰਿਪੋਰਟ।",
      cta: "ਡੈਮੋ ਕਲਾਸ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਸਕੂਲ ਟਿਊਸ਼ਨ", "ਮੁਕਾਬਲੇ ਦੀਆਂ ਪ੍ਰੀਖਿਆਵਾਂ", "ਸਪੋਕਨ ਇੰਗਲਿਸ਼", "ਹਫ਼ਤਾਵਾਰੀ ਟੈਸਟ"],
      trustSignals: ["ਮੁਫ਼ਤ ਡੈਮੋ ਕਲਾਸ", "ਛੋਟੇ ਬੈਚ", "ਮਾਪਿਆਂ ਨੂੰ ਮਹੀਨਾਵਾਰ ਜਾਣਕਾਰੀ", "ਸ਼ੱਕ ਦੂਰ ਕਰਨ ਵਾਲੇ ਸੈਸ਼ਨ"],
    },
  },
  {
    id: 'jewellery-showroom',
    name: "Jewellery Showroom",
    shortName: "Jewellery",
    accent: '#FACC15',
    audience: "families buying gold, silver and bridal sets who want clear purity and pricing",
    headline: "Pure gold. Clear pricing. Trusted for generations.",
    subcopy: "Bridal sets, daily wear and custom designs with purity marking explained and a price breakdown you can read before you buy.",
    cta: "Visit the Showroom",
    serviceTags: ["Bridal Sets", "Daily Wear", "Custom Designs", "Silver & Gifts"],
    trustSignals: ["Hallmarked jewellery", "Itemised price breakdown", "Written buy-back terms", "Custom design consultation"],
    pa: {
      name: "ਗਹਿਣਿਆਂ ਦਾ ਸ਼ੋਅਰੂਮ",
      shortName: "ਗਹਿਣੇ",
      headline: "ਖਰਾ ਸੋਨਾ, ਸਾਫ਼ ਕੀਮਤ, ਪੀੜ੍ਹੀਆਂ ਦਾ ਭਰੋਸਾ।",
      subcopy: "ਵਿਆਹ ਦੇ ਸੈੱਟ, ਰੋਜ਼ ਪਹਿਨਣ ਵਾਲੇ ਗਹਿਣੇ ਅਤੇ ਖ਼ਾਸ ਡਿਜ਼ਾਈਨ, ਸ਼ੁੱਧਤਾ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਪੜ੍ਹਨ ਯੋਗ ਕੀਮਤ ਦਾ ਵੇਰਵਾ।",
      cta: "ਸ਼ੋਅਰੂਮ ਆਓ",
      serviceTags: ["ਵਿਆਹ ਦੇ ਸੈੱਟ", "ਰੋਜ਼ ਪਹਿਨਣ ਵਾਲੇ ਗਹਿਣੇ", "ਖ਼ਾਸ ਡਿਜ਼ਾਈਨ", "ਚਾਂਦੀ ਤੇ ਤੋਹਫ਼ੇ"],
      trustSignals: ["ਹਾਲਮਾਰਕ ਵਾਲੇ ਗਹਿਣੇ", "ਕੀਮਤ ਦਾ ਪੂਰਾ ਵੇਰਵਾ", "ਵਾਪਸੀ ਦੀਆਂ ਸ਼ਰਤਾਂ ਲਿਖਤੀ", "ਡਿਜ਼ਾਈਨ ਬਾਰੇ ਸਲਾਹ"],
    },
  },
  {
    id: 'phulkari-boutique',
    name: "Phulkari & Boutique",
    shortName: "Phulkari Boutique",
    accent: '#FB7185',
    audience: "women and families looking for suits, phulkari, bridal wear and made-to-measure stitching",
    headline: "Tradition, stitched to your measure.",
    subcopy: "Handcrafted phulkari, suits and bridal wear with made-to-measure stitching, finished on a date you can plan around.",
    cta: "Book a Fitting",
    serviceTags: ["Phulkari Suits", "Bridal Wear", "Made-to-Measure", "Alterations"],
    trustSignals: ["Fitting before delivery", "Delivery date in writing", "Hand-finished details", "Fabric samples shown first"],
    pa: {
      name: "ਫੁਲਕਾਰੀ ਤੇ ਬੁਟੀਕ",
      shortName: "ਫੁਲਕਾਰੀ ਬੁਟੀਕ",
      headline: "ਪਰੰਪਰਾ, ਤੁਹਾਡੇ ਨਾਪ ਦੀ ਸਿਲਾਈ ਵਿੱਚ।",
      subcopy: "ਹੱਥ ਦੀ ਫੁਲਕਾਰੀ, ਸੂਟ ਤੇ ਦੁਲਹਨ ਦੇ ਪਹਿਰਾਵੇ, ਨਾਪ ਮੁਤਾਬਕ ਸਿਲਾਈ ਅਤੇ ਉਸ ਤਰੀਕ ਤੇ ਤਿਆਰ ਜਿਸ ਤੇ ਤੁਸੀਂ ਭਰੋਸਾ ਕਰ ਸਕੋ।",
      cta: "ਫਿਟਿੰਗ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਫੁਲਕਾਰੀ ਸੂਟ", "ਦੁਲਹਨ ਪਹਿਰਾਵਾ", "ਨਾਪ ਮੁਤਾਬਕ ਸਿਲਾਈ", "ਅਲਟਰੇਸ਼ਨ"],
      trustSignals: ["ਡਿਲੀਵਰੀ ਤੋਂ ਪਹਿਲਾਂ ਫਿਟਿੰਗ", "ਡਿਲੀਵਰੀ ਦੀ ਤਰੀਕ ਲਿਖਤੀ", "ਹੱਥ ਨਾਲ ਪੂਰੀ ਕੀਤੀ ਕਢਾਈ", "ਪਹਿਲਾਂ ਕੱਪੜੇ ਦੇ ਨਮੂਨੇ"],
    },
  },
  {
    id: 'clothing-boutique',
    name: "Clothing Boutique",
    shortName: "Clothing Boutique",
    accent: '#D4A373',
    audience: "shoppers looking for tailored outfits, occasion wear and ready-to-wear collections",
    headline: "Dressed for every chapter of your story.",
    subcopy: "Ready-to-wear and occasion collections, tailored fittings and a boutique team that helps you choose the right cut for the moment.",
    cta: "View Collection",
    serviceTags: ["Ready-to-Wear", "Occasion Wear", "Tailoring & Alterations", "Styling Consultation"],
    trustSignals: ["Fitting room by appointment", "Fabric samples shown first", "Delivery date agreed in writing", "Alterations available"],
    pa: {
      name: "ਕੱਪੜਾ ਬੁਟੀਕ",
      shortName: "ਕੱਪੜਾ ਬੁਟੀਕ",
      headline: "ਹਰ ਮੌਕੇ ਲਈ, ਤੁਹਾਡੀ ਆਪਣੀ ਪੋਸ਼ਾਕ।",
      subcopy: "ਤਿਆਰ ਕੱਪੜੇ ਤੇ ਖ਼ਾਸ ਮੌਕਿਆਂ ਦੇ ਕਲੈਕਸ਼ਨ, ਨਾਪ ਮੁਤਾਬਕ ਫਿਟਿੰਗ ਅਤੇ ਬੁਟੀਕ ਟੀਮ ਦੀ ਸਲਾਹ ਨਾਲ ਸਹੀ ਕੱਟ ਚੁਣੋ।",
      cta: "ਕਲੈਕਸ਼ਨ ਵੇਖੋ",
      serviceTags: ["ਤਿਆਰ ਕੱਪੜੇ", "ਖ਼ਾਸ ਮੌਕੇ ਦੇ ਕੱਪੜੇ", "ਸਿਲਾਈ ਤੇ ਅਲਟਰੇਸ਼ਨ", "ਸਟਾਈਲ ਸਲਾਹ"],
      trustSignals: ["ਟ੍ਰਾਇਲ ਰੂਮ ਅਪੌਇੰਟਮੈਂਟ ਨਾਲ", "ਕੱਪੜੇ ਦੇ ਨਮੂਨੇ ਪਹਿਲਾਂ", "ਡਿਲੀਵਰੀ ਦੀ ਤਰੀਕ ਲਿਖਤੀ", "ਅਲਟਰੇਸ਼ਨ ਉਪਲਬਧ"],
    },
  },
  {
    id: 'family-clinic',
    name: "Family Clinic",
    shortName: "Family Clinic",
    accent: '#2DD4BF',
    audience: "families looking for a local clinic with clear timings, fees and follow-up care",
    headline: "Care that knows your family.",
    subcopy: "General consultation, check-ups and follow-up care with clear timings and fees, so you know what to expect before you arrive.",
    cta: "Book an Appointment",
    serviceTags: ["General Consultation", "Health Check-ups", "Child Care", "Follow-up Care"],
    trustSignals: ["Clear timings and fees", "Qualified, registered doctors", "Appointment reminders", "Clean, calm waiting area"],
    pa: {
      name: "ਫੈਮਿਲੀ ਕਲੀਨਿਕ",
      shortName: "ਫੈਮਿਲੀ ਕਲੀਨਿਕ",
      headline: "ਉਹ ਇਲਾਜ ਜੋ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਨੂੰ ਜਾਣਦਾ ਹੈ।",
      subcopy: "ਆਮ ਸਲਾਹ, ਜਾਂਚ ਅਤੇ ਮੁੜ ਦੇਖਭਾਲ, ਸਮਾਂ ਤੇ ਫੀਸ ਸਾਫ਼, ਤਾਂ ਜੋ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹੀ ਸਭ ਪਤਾ ਹੋਵੇ।",
      cta: "ਅਪੌਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ",
      serviceTags: ["ਆਮ ਸਲਾਹ", "ਸਿਹਤ ਜਾਂਚ", "ਬੱਚਿਆਂ ਦੀ ਦੇਖਭਾਲ", "ਮੁੜ ਦੇਖਭਾਲ"],
      trustSignals: ["ਸਮਾਂ ਤੇ ਫੀਸ ਸਾਫ਼", "ਰਜਿਸਟਰਡ ਯੋਗ ਡਾਕਟਰ", "ਅਪੌਇੰਟਮੈਂਟ ਦੀ ਯਾਦ", "ਸਾਫ਼ ਤੇ ਸ਼ਾਂਤ ਉਡੀਕ ਥਾਂ"],
    },
  },
];

export const DEFAULT_PRESET_ID: PresetId = 'real-estate';

export function getPreset(id: PresetId): IndustryPreset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

/** Preset text in the chosen language. Unknown language falls back to English. */
export function localizePreset(preset: IndustryPreset, lang: 'en' | 'pa'): IndustryPreset {
  return lang === 'pa' ? { ...preset, ...preset.pa } : preset;
}
