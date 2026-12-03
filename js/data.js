// ─────────────────────────────────────────────────────────────
//  All business details + site content live in this one file.
//  Change a value here and the whole site updates.
// ─────────────────────────────────────────────────────────────

export const BUSINESS = {
  name: 'Vandana Security Solutions',
  owner: 'Shubham Kesari',
  years: 5,
  customers: 250, // "250+" — from Shubham's own voice note (250–300 satisfied customers)
  phone: '+91 96969 64134',
  whatsapp: '919696964134', // digits only, with country code — WhatsApp is on the same number
  email: '',
  address: { en: '', hi: '' }, // to be added
};

// While true, sample testimonials show a "Sample" tag and the charts show a
// "preview figures" note. Switch to false only after real data is filled in.
export const SAMPLE_MODE = true;

export const SERVICES = [
  {
    icon: 'install',
    en: { t: 'New installation', d: 'Site survey, camera placement, neat wiring, DVR/NVR setup and live view on your phone.' },
    hi: { t: 'नया इंस्टॉलेशन', d: 'साइट सर्वे, सही जगह कैमरा, साफ़ वायरिंग, DVR/NVR सेटअप और आपके फ़ोन पर लाइव व्यू।' },
  },
  {
    icon: 'repair',
    en: { t: 'Service & repair', d: 'Camera blank? Recording stopped? We find the fault and fix it — any brand, any setup.' },
    hi: { t: 'सर्विस और रिपेयर', d: 'कैमरा बंद? रिकॉर्डिंग रुक गई? हम खराबी ढूँढकर ठीक करते हैं — कोई भी ब्रांड, कोई भी सेटअप।' },
  },
  {
    icon: 'amc',
    en: { t: 'AMC — monthly or yearly', d: 'For factories, offices and stores: regular visits, every camera checked, problems sorted before they grow.' },
    hi: { t: 'AMC — मंथली या सालाना', d: 'फ़ैक्ट्री, ऑफ़िस और स्टोर के लिए: नियमित विज़िट, हर कैमरे की जाँच, दिक्कत बढ़ने से पहले हल।' },
  },
  {
    icon: 'parts',
    en: { t: 'Accessories & parts', d: 'Cables, connectors, PoE, hard disks, NVR/DVR and monitors — all from one trusted place.' },
    hi: { t: 'एक्सेसरीज़ और पार्ट्स', d: 'केबल, कनेक्टर, PoE, हार्ड डिस्क, NVR/DVR और मॉनिटर — सब एक भरोसेमंद जगह से।' },
  },
];

export const CAMERA_TYPES = [
  {
    id: 'hd', tag: 'HD',
    en: { t: 'HD cameras', d: 'Sharp picture at a fair price. The go-to for homes and shops.', best: 'Homes · shops' },
    hi: { t: 'HD कैमरे', d: 'सही दाम में साफ़ तस्वीर। घर और दुकान के लिए सबसे पसंदीदा।', best: 'घर · दुकान' },
  },
  {
    id: 'ip', tag: 'IP',
    en: { t: 'IP cameras', d: 'Network cameras with the most detail. One cable (PoE) for power + video, view from anywhere.', best: 'Offices · factories' },
    hi: { t: 'IP कैमरे', d: 'सबसे ज़्यादा डिटेल वाले नेटवर्क कैमरे। एक ही केबल (PoE) से बिजली + वीडियो, कहीं से भी देखें।', best: 'ऑफ़िस · फ़ैक्ट्री' },
  },
  {
    id: 'analog', tag: 'ANALOG',
    en: { t: 'Analog cameras', d: 'Budget-friendly and simple. Works with your existing DVR and coaxial cable.', best: 'Small budgets · old setups' },
    hi: { t: 'एनालॉग कैमरे', d: 'कम बजट और आसान। आपके पुराने DVR और कोएक्सियल केबल के साथ चल जाता है।', best: 'कम बजट · पुराना सेटअप' },
  },
  {
    id: 'ptz', tag: 'PTZ',
    en: { t: 'PTZ cameras', d: 'Pan, tilt and zoom. One camera can watch a whole gate, yard or parking.', best: 'Gates · yards · parking' },
    hi: { t: 'PTZ कैमरे', d: 'घूमता, झुकता और ज़ूम करता है। एक कैमरा पूरा गेट, यार्ड या पार्किंग देख ले।', best: 'गेट · यार्ड · पार्किंग' },
  },
];

export const PLACES = [
  {
    id: 'home', cams: '2–4',
    en: { t: 'Homes', d: 'Main door, gate, parking and the back side. Watch your home live on your phone — even when you travel.', pts: ['Door + gate view', 'Night vision', 'Phone alerts'] },
    hi: { t: 'घर', d: 'मेन दरवाज़ा, गेट, पार्किंग और पीछे का हिस्सा। सफ़र में भी अपने घर को फ़ोन पर लाइव देखें।', pts: ['दरवाज़ा + गेट', 'नाइट विज़न', 'फ़ोन पर अलर्ट'] },
  },
  {
    id: 'shop', cams: '3–6',
    en: { t: 'Shops & stores', d: 'Counter, entrance, stock room and the road outside. Clear faces at the cash counter.', pts: ['Counter close-up', 'Entrance + road', 'Stock room'] },
    hi: { t: 'दुकान और स्टोर', d: 'काउंटर, एंट्रेंस, स्टॉक रूम और बाहर की सड़क। कैश काउंटर पर साफ़ चेहरे।', pts: ['काउंटर क्लोज़-अप', 'एंट्रेंस + सड़क', 'स्टॉक रूम'] },
  },
  {
    id: 'office', cams: '8–24',
    en: { t: 'Offices', d: 'Reception, corridors, records room and every floor — recorded on one NVR, viewed from one screen.', pts: ['Every floor', 'One NVR', 'Remote viewing'] },
    hi: { t: 'ऑफ़िस', d: 'रिसेप्शन, कॉरिडोर, रिकॉर्ड रूम और हर फ़्लोर — एक NVR पर रिकॉर्ड, एक स्क्रीन पर देखें।', pts: ['हर फ़्लोर', 'एक NVR', 'रिमोट व्यू'] },
  },
  {
    id: 'factory', cams: '16–64',
    en: { t: 'Factories & warehouses', d: 'Gates, loading bay, boundary wall and the yard. PTZ cameras for wide areas, plus a monthly AMC visit.', pts: ['Boundary + gates', 'PTZ for yards', 'AMC visits'] },
    hi: { t: 'फ़ैक्ट्री और गोदाम', d: 'गेट, लोडिंग बे, बाउंड्री वॉल और यार्ड। बड़े एरिया के लिए PTZ कैमरे, साथ में हर महीने AMC विज़िट।', pts: ['बाउंड्री + गेट', 'यार्ड के लिए PTZ', 'AMC विज़िट'] },
  },
];

export const ACCESSORIES = [
  { icon: 'dc',      en: ['DC power supply', 'Steady power for every camera'],   hi: ['DC पावर सप्लाई', 'हर कैमरे को स्थिर बिजली'] },
  { icon: 'bnc',     en: ['BNC connectors', 'Clean, tight video joints'],         hi: ['BNC कनेक्टर', 'मज़बूत, साफ़ वीडियो जोड़'] },
  { icon: 'hdmi',    en: ['HDMI cables', 'Recorder to screen, crisp'],            hi: ['HDMI केबल', 'रिकॉर्डर से स्क्रीन तक साफ़'] },
  { icon: 'cable',   en: ['CCTV cable', 'Coaxial and Cat6, by the metre'],        hi: ['CCTV केबल', 'कोएक्सियल और Cat6, मीटर में'] },
  { icon: 'poe',     en: ['PoE switches', 'Power + data on one wire'],            hi: ['PoE स्विच', 'एक तार में बिजली + डेटा'] },
  { icon: 'monitor', en: ['Monitors', 'See all cameras at once'],                 hi: ['मॉनिटर', 'सारे कैमरे एक साथ देखें'] },
  { icon: 'hdd',     en: ['Hard disks', 'Surveillance-grade storage'],            hi: ['हार्ड डिस्क', 'सर्विलांस-ग्रेड स्टोरेज'] },
  { icon: 'nvr',     en: ['NVR', 'Recorder for IP cameras'],                      hi: ['NVR', 'IP कैमरों का रिकॉर्डर'] },
  { icon: 'dvr',     en: ['DVR', 'Recorder for HD / analog cameras'],             hi: ['DVR', 'HD / एनालॉग कैमरों का रिकॉर्डर'] },
];

export const PROCESS = [
  { en: ['Call or WhatsApp', 'Tell us about your place — home, shop, office or factory.'], hi: ['कॉल या WhatsApp', 'अपनी जगह के बारे में बताइए — घर, दुकान, ऑफ़िस या फ़ैक्ट्री।'] },
  { en: ['Site visit & plan', 'We walk the site and mark where each camera should go.'], hi: ['साइट विज़िट और प्लान', 'हम जगह देखकर तय करते हैं कि कौन सा कैमरा कहाँ लगेगा।'] },
  { en: ['Neat installation', 'Clean wiring, firm mounts, every angle tested.'], hi: ['साफ़ इंस्टॉलेशन', 'साफ़ वायरिंग, मज़बूत फ़िटिंग, हर एंगल टेस्ट।'] },
  { en: ['Phone setup & handover', 'Live view on your phone, and we show you how to use it.'], hi: ['फ़ोन सेटअप और हैंडओवर', 'आपके फ़ोन पर लाइव व्यू, और चलाना भी सिखाते हैं।'] },
  { en: ['We keep coming back', 'Check-up visits and quick repairs — that is how customers stay with us.'], hi: ['हम आते रहते हैं', 'चेक-अप विज़िट और जल्दी रिपेयर — इसीलिए ग्राहक हमारे साथ बने रहते हैं।'] },
];

// Names as Shubham said them in his voice note — confirm spelling + permission before going live.
export const CLIENTS = ['Bharat Finance', 'Aadarsh'];

// ── Chart data — PREVIEW FIGURES. Replace with Vandana's own records. ──
// Yearly customers sum to 263, matching "250+ customers in 5 years".
export const CHARTS = {
  years: ['2021', '2022', '2023', '2024', '2025', '2026'],
  customersPerYear: [14, 27, 41, 52, 61, 68],
  propertyMix: { // share of customers, %
    keys: ['home', 'shop', 'office', 'factory'],
    en: ['Homes', 'Shops', 'Offices', 'Factories'],
    hi: ['घर', 'दुकान', 'ऑफ़िस', 'फ़ैक्ट्री'],
    values: [42, 28, 17, 13],
  },
  cameraMix: { // share of cameras installed, %
    en: ['HD', 'IP', 'Analog', 'PTZ'], hi: ['HD', 'IP', 'एनालॉग', 'PTZ'],
    values: [46, 31, 15, 8],
  },
  months: { en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'], hi: ['जन','फ़र','मार्च','अप्रै','मई','जून','जुल','अग','सित','अक्टू','नव'] },
  amcVisits:   [18, 19, 21, 22, 22, 24, 25, 27, 28, 30, 31],
  repairCalls: [11, 9, 12, 10, 14, 16, 18, 15, 13, 12, 11],
  resolution: { labels: ['2 MP', '4 MP', '5 MP', '8 MP'], values: [38, 34, 17, 11] },
  rating: { labels: ['5 ★', '4 ★', '3 ★', '2 ★ or less'], labelsHi: ['5 ★', '4 ★', '3 ★', '2 ★ या कम'], values: [81, 15, 3, 1] },
};

// ── Testimonials — SAMPLE text for the preview. ──
// Replace with real customer reviews (WhatsApp / Google) before the site goes live.
export const TESTIMONIALS = [
  { n: 'Rakesh Gupta', r: { en: 'Shop owner', hi: 'दुकानदार' }, s: 5, tag: 'install', q: 'Shubham bhai ne 4 camera lagaye, wiring itni saaf ki dukaan ki shobha nahi bigdi. Phone pe live dekh leta hoon.' },
  { n: 'Neha Srivastava', r: { en: 'Homeowner', hi: 'गृहस्वामी' }, s: 5, tag: 'install', q: 'Very polite and on time. He explained the mobile app to my parents patiently — that mattered to us.' },
  { n: 'Imran Qureshi', r: { en: 'Warehouse manager', hi: 'गोदाम मैनेजर' }, s: 5, tag: 'amc', q: 'AMC ke baad se ek bhi camera band nahi mila. Har mahine aate hain, sab check karte hain.' },
  { n: 'Ankit Verma', r: { en: 'Office admin', hi: 'ऑफ़िस एडमिन' }, s: 5, tag: 'install', q: '16 IP cameras across three floors, all on one NVR. Clean job, fair price, zero drama.' },
  { n: 'Sunita Devi', r: { en: 'Homeowner', hi: 'गृहस्वामी' }, s: 5, tag: 'repair', q: 'Raat ko DVR band ho gaya tha, agle din subah hi aa gaye. Bahut bharosemand ladka hai.' },
  { n: 'Manoj Yadav', r: { en: 'Factory owner', hi: 'फ़ैक्ट्री मालिक' }, s: 5, tag: 'amc', q: 'PTZ camera se poora yard ek screen pe dikh jata hai. Shubham ji ki salah sahi nikli.' },
  { n: 'Priya Singh', r: { en: 'Boutique owner', hi: 'बुटीक मालिक' }, s: 4, tag: 'install', q: 'Good quality cameras and honest advice — he told me I did not need the costliest model.' },
  { n: 'Deepak Tiwari', r: { en: 'Clinic owner', hi: 'क्लिनिक मालिक' }, s: 5, tag: 'repair', q: 'Purana setup kisi aur ne lagaya tha, kharab pada tha. Inhone theek karke HD me upgrade kar diya.' },
  { n: 'Vikas Jaiswal', r: { en: 'Petrol pump manager', hi: 'पेट्रोल पंप मैनेजर' }, s: 5, tag: 'amc', q: 'Night vision is very clear, number plates are readable. Service is quick whenever we call.' },
  { n: 'Saurabh Mishra', r: { en: 'Homeowner', hi: 'गृहस्वामी' }, s: 5, tag: 'install', q: 'Ghar ke bahar 3 camera lage, mummy-papa ab safe feel karte hain. Thank you Shubham bhai.' },
  { n: 'Farhan Ali', r: { en: 'Mobile shop owner', hi: 'मोबाइल शॉप मालिक' }, s: 5, tag: 'repair', q: 'Hard disk kharab ho gayi thi, same din nayi lagakar recording chalu kar di.' },
  { n: 'Alok Pandey', r: { en: 'School office', hi: 'स्कूल ऑफ़िस' }, s: 5, tag: 'amc', q: 'Professional and respectful with staff. Their yearly AMC keeps everything running.' },
];

// ── Hindi text for the fixed parts of the page (English is in index.html). ──
export const HI = {
  'nav.services': 'सर्विस', 'nav.cameras': 'कैमरे', 'nav.places': 'कहाँ लगाते हैं', 'nav.numbers': 'आँकड़े', 'nav.plan': 'प्लान बनाएँ', 'nav.reviews': 'रिव्यू', 'nav.contact': 'संपर्क',
  'cta.whatsapp': 'WhatsApp करें',
  'boot.title': 'कैमरे चालू हो रहे हैं',
  'hero.eyebrow': 'CCTV इंस्टॉलेशन · सर्विस · AMC',
  'hero.title': 'हर कोना।<br><em>हर रात।</em><br>सुरक्षित।',
  'hero.sub': 'घर के एक कैमरे से लेकर पूरी फ़ैक्ट्री तक — शुभम केसरी और टीम आपके CCTV की प्लानिंग, इंस्टॉलेशन और देखभाल करते हैं। 5 साल से लगातार।',
  'hero.cta1': 'मेरा सेटअप प्लान करें', 'hero.cta2': 'हमारा काम देखें',
  'hero.scroll': 'स्क्रॉल करें — शहर के ऊपर से उड़िए',
  'about.kicker': '01 · हमारे बारे में',
  'about.title': 'एक भरोसेमंद नाम,<br>जो <em>दोबारा आता है</em>।',
  'about.body': 'Vandana Security Solutions को शुभम केसरी चलाते हैं। 5 साल से हम घरों, दुकानों, ऑफ़िस और फ़ैक्ट्रियों में CCTV लगा रहे हैं और उनकी सर्विस कर रहे हैं — और इंस्टॉलेशन के बाद भी अपने ग्राहकों से मिलते रहते हैं, उनकी हर दिक्कत देखते हैं।',
  'about.s1': 'साल का अनुभव', 'about.s2': 'संतुष्ट ग्राहक', 'about.s3': 'कैमरा रेंज', 'about.s4': 'तरह के कैमरे',
  'services.kicker': '02 · हमारी सर्विस', 'services.title': 'लगाना, ठीक करना,<br><em>और देखभाल करना।</em>',
  'cameras.kicker': '03 · कैमरे', 'cameras.title': 'हर जगह के लिए<br><em>सही कैमरा।</em>',
  'cameras.hint': 'किसी कैमरे पर कर्सर ले जाएँ — ड्रोन उसी पर फ़ोकस करेगा।',
  'mp.badge': 'लाइव क्लैरिटी टेस्ट', 'mp.title': 'देखिए हर कैमरा असल में कितना साफ़ दिखाता है', 'mp.sub': 'नीचे कैमरा क्वालिटी पर टैप कीजिए और नंबर प्लेट देखिए। फिर दिन और रात बदलकर देखिए।',
  'mp.step1': 'कैमरा क्वालिटी चुनें', 'mp.step2': 'दिन या रात?', 'mp.tap': 'टैप करके तुलना करें', 'mp.day': 'दिन', 'mp.nightir': 'रात (IR)',
  'mp.chip.yes': '✓ नंबर प्लेट साफ़ पढ़ी जा रही है', 'mp.chip.maybe': '~ नंबर प्लेट थोड़ी धुंधली', 'mp.chip.no': '✗ नंबर प्लेट नहीं पढ़ी जा रही',
  'mp.plate': 'नंबर प्लेट', 'mp.face': 'चेहरा', 'mp.night': 'नाइट विज़न', 'mp.yes': 'साफ़', 'mp.maybe': 'थोड़ा धुंधला', 'mp.no': 'नहीं पढ़ सकते',
  'places.kicker': '04 · कहाँ लगाते हैं', 'places.typical': 'आम तौर पर कैमरे',
  'acc.kicker': '05 · एक्सेसरीज़', 'acc.title': 'CCTV का हर सामान,<br><em>एक ही जगह।</em>', 'acc.sub': 'DC, BNC, HDMI, केबल, PoE, मॉनिटर, हार्ड डिस्क, NVR, DVR — जो भी चाहिए, हमसे पूछिए।', 'acc.ask': 'रेट WhatsApp पर पूछें',
  'num.kicker': '06 · आँकड़े', 'num.title': 'शहर की हर रोशनी<br><em>एक सुरक्षित ग्राहक।</em>',
  'num.sample': 'प्रीव्यू आँकड़े — Vandana के असली रिकॉर्ड से अपडेट होंगे।',
  'num.k1': 'ग्राहक (2021–26)', 'num.k2': 'ग्राहक जो 5★ देते हैं', 'num.k3': 'इस साल AMC विज़िट',
  'ch.growth': 'हर साल नए ग्राहक', 'ch.growth.per': 'हर साल', 'ch.growth.cum': 'कुल जोड़',
  'ch.places': 'कैमरे कहाँ लगे हैं', 'ch.types': 'कौन से कैमरे लगाते हैं', 'ch.visits': '2026 में हर महीने विज़िट',
  'ch.res': 'सबसे ज़्यादा चुना गया रेज़ोल्यूशन', 'ch.rating': 'ग्राहकों की रेटिंग', 'ch.table': 'टेबल', 'ch.chart': 'ग्राफ़',
  'plan.kicker': '07 · अपना सेटअप प्लान करें', 'plan.title': 'कितने कैमरे<br><em>चाहिए?</em>',
  'plan.sub': 'अपनी जगह के बारे में बताइए — मोटा अंदाज़ा तुरंत मिलेगा। फ़ाइनल प्लान शुभम साइट देखकर बताएँगे।',
  'plan.type': 'जगह', 'plan.area': 'एरिया (वर्ग फ़ुट)', 'plan.floors': 'फ़्लोर', 'plan.gates': 'गेट / एंट्रेंस', 'plan.days': 'रिकॉर्डिंग कितने दिन रखनी है', 'plan.mp': 'कैमरा क्वालिटी', 'plan.outdoor': 'बाहर बाउंड्री भी कवर करें',
  'plan.r.cams': 'कैमरे', 'plan.r.indoor': 'अंदर', 'plan.r.outdoor': 'बाहर', 'plan.r.rec': 'रिकॉर्डर', 'plan.r.hdd': 'हार्ड डिस्क', 'plan.r.mix': 'सुझाया गया मिक्स',
  'plan.send': 'यह प्लान WhatsApp पर भेजें', 'plan.note': 'यह सिर्फ़ मोटा अंदाज़ा है। असली गिनती साइट विज़िट के बाद तय होगी।',
  'proc.kicker': '08 · कैसे काम करते हैं', 'proc.title': 'पहली कॉल से<br><em>सालों की देखभाल तक।</em>',
  'rev.kicker': '09 · ग्राहक क्या कहते हैं', 'rev.title': '250+ ग्राहक।<br><em>ज़्यादातर दोबारा बुलाते हैं।</em>',
  'rev.clients': 'भरोसा करते हैं', 'rev.sample': 'सैंपल',
  'rev.all': 'सभी', 'rev.install': 'इंस्टॉलेशन', 'rev.repair': 'रिपेयर', 'rev.amc': 'AMC',
  'contact.kicker': '10 · संपर्क', 'contact.title': 'चलिए आपकी जगह<br><em>सुरक्षित करें।</em>',
  'contact.sub': 'कॉल करें, WhatsApp करें या फ़ॉर्म भरें — शुभम खुद जवाब देंगे।',
  'contact.phone': 'फ़ोन', 'contact.wa': 'WhatsApp', 'contact.addr': 'पता', 'contact.soon': 'जल्द जोड़ा जाएगा',
  'form.name': 'आपका नाम', 'form.phone': 'मोबाइल नंबर', 'form.type': 'जगह', 'form.msg': 'क्या चाहिए?', 'form.send': 'मैसेज भेजें',
  'form.err.name': 'अपना नाम लिखिए', 'form.err.phone': '10 अंकों का मोबाइल नंबर लिखिए',
  'form.pending': 'धन्यवाद! WhatsApp नंबर जुड़ते ही यह फ़ॉर्म सीधा WhatsApp पर मैसेज भेजेगा।',
  'opt.home': 'घर', 'opt.shop': 'दुकान', 'opt.office': 'ऑफ़िस', 'opt.factory': 'फ़ैक्ट्री',
  'foot.tag': 'आपकी जगह पर हमारी नज़र — दिन और रात।', 'foot.founder': 'संस्थापक',
  'hud.night': 'नाइट मोड',
};
