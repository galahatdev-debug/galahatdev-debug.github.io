// "Everyone on their own device": one beam goes from the saw to the site, and each person marks their work on a phone or tablet.
// Used on the TLI Steel Inspector page. Needs tli-hall.js (the sample project) and #crew in the page.
(() => {
const root = document.getElementById('crew');
if (!root) return;
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const HALL = window.TLI_HALL, TODAY = 38;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STAGE = ['#b87c1a', '#983a2a', '#9a70c8', '#2354c7'];      // in the shop, painted, shipped, erected
const QR = 'M0 0h7v1h-7zM8 0h2v1h-2zM12 0h1v1h-1zM14 0h1v1h-1zM16 0h1v1h-1zM18 0h2v1h-2zM23 0h3v1h-3zM30 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM11 1h2v1h-2zM15 1h3v1h-3zM20 1h3v1h-3zM25 1h1v1h-1zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h2v1h-2zM14 2h3v1h-3zM20 2h3v1h-3zM24 2h2v1h-2zM27 2h1v1h-1zM30 2h1v1h-1zM32 2h3v1h-3zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM16 3h6v1h-6zM24 3h2v1h-2zM28 3h1v1h-1zM30 3h1v1h-1zM32 3h3v1h-3zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h4v1h-4zM15 4h1v1h-1zM17 4h3v1h-3zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM30 4h1v1h-1zM32 4h3v1h-3zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h3v1h-3zM13 5h2v1h-2zM17 5h2v1h-2zM20 5h2v1h-2zM23 5h1v1h-1zM25 5h2v1h-2zM28 5h1v1h-1zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h7v1h-7zM9 7h1v1h-1zM11 7h1v1h-1zM15 7h2v1h-2zM19 7h3v1h-3zM23 7h1v1h-1zM25 7h2v1h-2zM28 7h1v1h-1zM0 8h1v1h-1zM3 8h6v1h-6zM10 8h1v1h-1zM12 8h2v1h-2zM16 8h1v1h-1zM18 8h1v1h-1zM20 8h2v1h-2zM24 8h1v1h-1zM26 8h4v1h-4zM32 8h1v1h-1zM34 8h3v1h-3zM0 9h1v1h-1zM3 9h1v1h-1zM8 9h4v1h-4zM13 9h1v1h-1zM17 9h1v1h-1zM20 9h1v1h-1zM22 9h1v1h-1zM26 9h2v1h-2zM29 9h1v1h-1zM31 9h3v1h-3zM35 9h1v1h-1zM1 10h2v1h-2zM4 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM13 10h2v1h-2zM22 10h1v1h-1zM24 10h1v1h-1zM27 10h1v1h-1zM30 10h2v1h-2zM36 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM4 11h2v1h-2zM14 11h2v1h-2zM17 11h1v1h-1zM26 11h1v1h-1zM33 11h4v1h-4zM0 12h1v1h-1zM2 12h1v1h-1zM4 12h3v1h-3zM9 12h1v1h-1zM11 12h2v1h-2zM14 12h1v1h-1zM16 12h1v1h-1zM19 12h2v1h-2zM24 12h1v1h-1zM27 12h1v1h-1zM30 12h2v1h-2zM33 12h1v1h-1zM36 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM11 13h1v1h-1zM13 13h5v1h-5zM23 13h1v1h-1zM27 13h2v1h-2zM32 13h2v1h-2zM0 14h3v1h-3zM4 14h6v1h-6zM12 14h6v1h-6zM19 14h1v1h-1zM21 14h2v1h-2zM25 14h1v1h-1zM27 14h1v1h-1zM29 14h2v1h-2zM32 14h3v1h-3zM36 14h1v1h-1zM0 15h2v1h-2zM3 15h2v1h-2zM7 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM17 15h3v1h-3zM28 15h1v1h-1zM30 15h2v1h-2zM33 15h2v1h-2zM36 15h1v1h-1zM0 16h3v1h-3zM4 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM15 16h3v1h-3zM19 16h3v1h-3zM23 16h1v1h-1zM25 16h1v1h-1zM27 16h1v1h-1zM30 16h1v1h-1zM34 16h1v1h-1zM3 17h1v1h-1zM5 17h1v1h-1zM13 17h1v1h-1zM16 17h3v1h-3zM20 17h2v1h-2zM23 17h2v1h-2zM27 17h1v1h-1zM29 17h1v1h-1zM31 17h1v1h-1zM0 18h3v1h-3zM5 18h2v1h-2zM9 18h2v1h-2zM12 18h1v1h-1zM15 18h1v1h-1zM17 18h1v1h-1zM20 18h4v1h-4zM27 18h1v1h-1zM29 18h2v1h-2zM32 18h1v1h-1zM34 18h1v1h-1zM36 18h1v1h-1zM2 19h1v1h-1zM4 19h1v1h-1zM7 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM14 19h1v1h-1zM18 19h1v1h-1zM22 19h1v1h-1zM24 19h4v1h-4zM29 19h2v1h-2zM32 19h2v1h-2zM36 19h1v1h-1zM2 20h1v1h-1zM4 20h3v1h-3zM8 20h1v1h-1zM10 20h1v1h-1zM12 20h4v1h-4zM17 20h1v1h-1zM27 20h7v1h-7zM1 21h1v1h-1zM4 21h1v1h-1zM7 21h4v1h-4zM13 21h3v1h-3zM18 21h4v1h-4zM23 21h1v1h-1zM26 21h2v1h-2zM32 21h1v1h-1zM34 21h1v1h-1zM0 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM13 22h1v1h-1zM15 22h4v1h-4zM20 22h1v1h-1zM22 22h6v1h-6zM31 22h1v1h-1zM33 22h1v1h-1zM36 22h1v1h-1zM4 23h1v1h-1zM8 23h1v1h-1zM10 23h2v1h-2zM14 23h4v1h-4zM19 23h1v1h-1zM21 23h2v1h-2zM24 23h1v1h-1zM26 23h1v1h-1zM28 23h1v1h-1zM31 23h4v1h-4zM36 23h1v1h-1zM0 24h4v1h-4zM5 24h2v1h-2zM10 24h1v1h-1zM13 24h1v1h-1zM15 24h5v1h-5zM21 24h1v1h-1zM23 24h2v1h-2zM28 24h1v1h-1zM30 24h2v1h-2zM36 24h1v1h-1zM0 25h1v1h-1zM2 25h1v1h-1zM4 25h1v1h-1zM7 25h1v1h-1zM9 25h1v1h-1zM13 25h2v1h-2zM16 25h2v1h-2zM19 25h2v1h-2zM26 25h2v1h-2zM29 25h1v1h-1zM32 25h3v1h-3zM0 26h2v1h-2zM3 26h4v1h-4zM8 26h2v1h-2zM11 26h1v1h-1zM14 26h1v1h-1zM16 26h1v1h-1zM19 26h3v1h-3zM23 26h5v1h-5zM29 26h1v1h-1zM31 26h1v1h-1zM33 26h1v1h-1zM35 26h2v1h-2zM0 27h1v1h-1zM2 27h2v1h-2zM5 27h1v1h-1zM7 27h4v1h-4zM12 27h1v1h-1zM14 27h2v1h-2zM18 27h1v1h-1zM20 27h1v1h-1zM22 27h2v1h-2zM27 27h1v1h-1zM30 27h1v1h-1zM32 27h4v1h-4zM0 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM16 28h1v1h-1zM20 28h1v1h-1zM22 28h1v1h-1zM24 28h2v1h-2zM28 28h5v1h-5zM34 28h1v1h-1zM8 29h2v1h-2zM15 29h1v1h-1zM18 29h3v1h-3zM22 29h1v1h-1zM28 29h1v1h-1zM32 29h1v1h-1zM34 29h2v1h-2zM0 30h7v1h-7zM8 30h1v1h-1zM10 30h1v1h-1zM12 30h1v1h-1zM15 30h1v1h-1zM19 30h1v1h-1zM21 30h3v1h-3zM25 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h1v1h-1zM36 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM8 31h1v1h-1zM12 31h2v1h-2zM16 31h4v1h-4zM22 31h1v1h-1zM25 31h1v1h-1zM27 31h2v1h-2zM32 31h1v1h-1zM35 31h2v1h-2zM0 32h1v1h-1zM2 32h3v1h-3zM6 32h1v1h-1zM8 32h2v1h-2zM11 32h2v1h-2zM19 32h1v1h-1zM21 32h2v1h-2zM24 32h1v1h-1zM26 32h7v1h-7zM35 32h2v1h-2zM0 33h1v1h-1zM2 33h3v1h-3zM6 33h1v1h-1zM8 33h2v1h-2zM11 33h2v1h-2zM16 33h3v1h-3zM21 33h1v1h-1zM24 33h1v1h-1zM27 33h4v1h-4zM34 33h2v1h-2zM0 34h1v1h-1zM2 34h3v1h-3zM6 34h1v1h-1zM9 34h1v1h-1zM11 34h1v1h-1zM13 34h9v1h-9zM23 34h1v1h-1zM27 34h1v1h-1zM29 34h1v1h-1zM32 34h1v1h-1zM34 34h3v1h-3zM0 35h1v1h-1zM6 35h1v1h-1zM16 35h2v1h-2zM19 35h2v1h-2zM22 35h1v1h-1zM24 35h1v1h-1zM29 35h2v1h-2zM32 35h5v1h-5zM0 36h7v1h-7zM8 36h1v1h-1zM10 36h2v1h-2zM15 36h2v1h-2zM18 36h1v1h-1zM23 36h2v1h-2zM27 36h3v1h-3zM31 36h1v1h-1zM36 36h1v1h-1z', QRN = 37;

/* ---------- words ---------- */
const TEXT = {
  en: {
    num: 'en-GB', rail: ['Pairing', 'Saw', 'Coping', 'Fit-up', 'Welding', 'Site', 'Report'],
    who: ['Scan the code, and the phone is in', 'Kemal is at the saw', 'Cem copes the ends', 'Murat fits the plates', 'İbrahim and Yusuf weld it', 'Osman is on site, with the tablet', 'The manager opens the report'],
    what: ['The computer shows a QR code, the phone scans it. You approve the phone and choose what it may do.',
           'He cuts the bar and ticks the piece in the cutting plan. No paper goes to the office.',
           'Cutting, coping and drilling are tracked one by one, for every single part.',
           'The part list of the beam is on his phone. Once the plates are on, he marks it done.',
           'Two people did the work, so he picks two names. The weight is shared between them.',
           'He taps the beam in the model: where it goes, what it is made of, which bolts it takes. Once it is up, he marks it erected.',
           'No call to the shop, no trip to the site. Who did what, and how many tonnes are up, is on the phone.'],
    play: 'Play', pause: 'Pause', again: 'Play again', hall: 'Sample Steel Hall', worker: 'Worker', manager: 'Manager', full: 'Full access',
    qrT: 'QR and remote connection code', qrP: 'Scan with an Android phone, or paste the code on another PC', dev: 'Connected devices', wait: 'Waiting for approval', short: 'Waiting', on: 'Connected', role: 'What may it do?',
    d: ['Manager’s phone', 'Site tablet', 'Kemal’s phone'], approve: 'Approve', scan: 'Scan the QR code', waitP: 'Approve it on the computer', okP: 'The project is open',
    cutT: 'Cutting records', cutP: 'IPE360, bar 2 of 4, 12,000 mm', rest: 'rest', cutB: 'Mark as cut', cutD: 'Cut', date: 'Date', by: 'Cut by',
    partT: 'Single parts', ops: ['Cut', 'Cope', 'Drill'], copeB: 'Coping done', copeD: 'Coped',
    asmT: 'Assembly', beam: 'Beam', parts: 'Parts', stages: ['Drawing out', 'Started', 'Fit-up', 'Welding', 'Cleaning', 'Blasting', 'Paint'], fitB: 'Fit-up done', fitD: 'Fitted up',
    weldT: 'Welding: who did it?', normal: 'Normal', extra: 'Overtime', weldB: n => `Confirm, ${n} ${n === 1 ? 'person' : 'people'}`, weldD: 'Saved', one: 'Choose at least one',
    tap: 'Tap a piece in the model', drag: 'Drag to turn', k: { mark: 'Mark', state: 'Status', prof: 'Profile', mat: 'Steel', len: 'Length', kg: 'Weight', made: 'Made of', bolt: 'Bolts' }, siteB: 'Mark as erected', siteD: 'Erected',
    none: 'Not started', st: ['In the shop', 'Painted', 'Shipped', 'Erected'], piece: '1 beam', plates: '2 plates', anchor: 'anchors',
    repT: 'Progress report', up: t => `erected, ${t} t in all`, done: 'Work done', op: ['Cutting', 'Coping', 'Fit-up', 'Welding', 'Erection', 'Blasting', 'Paint'],
    KL: 'Column', MK: 'Rafter', AS: 'Purlin', KS: 'Girt', CP: 'Bracing', KR: 'Beam', VK: 'Crane beam', RK: 'Wind post'
  },
  tr: {
    num: 'tr-TR', rail: ['Eşleştir', 'Testere', 'Oyma', 'Çatım', 'Kaynak', 'Şantiye', 'Rapor'],
    who: ['Kodu okutun, telefon bağlansın', 'Kemal testerede', 'Cem uçları oyuyor', 'Murat levhaları çatıyor', 'İbrahim ile Yusuf kaynakta', 'Osman şantiyede, elinde tablet', 'Yönetici raporu açıyor'],
    what: ['Bilgisayar QR kodu gösterir, telefon okutur. Telefonu siz onaylar, neye izni olduğunu siz seçersiniz.',
           'Çubuğu kesiyor, kestiği parçayı kesim planında işaretliyor. Ofise kâğıt gitmiyor.',
           'Kesme, oyma ve delme her tekil parça için ayrı ayrı izlenir.',
           'Kirişin parça listesi telefonunda. Levhalar yerine oturunca çatımı işaretliyor.',
           'İşi iki kişi yaptı, o da iki isim seçiyor. Ağırlık ikisine bölünüyor.',
           'Modelde kirişe dokunuyor: nereye gelecek, nelerden yapıldı, hangi cıvatayla bağlanacak. Yerine oturunca “monte edildi” diyor.',
           'Atölyeyi aramadan, şantiyeye gitmeden. Kim ne yaptı, kaç ton monte edildi, hepsi telefonunda.'],
    play: 'Oynat', pause: 'Durdur', again: 'Baştan oynat', hall: 'Örnek Çelik Hal', worker: 'Çalışan', manager: 'Yönetici', full: 'Tam yetki',
    qrT: 'QR ve uzak bağlantı kodu', qrP: 'Android telefonla okutun ya da kodu başka bilgisayara yapıştırın', dev: 'Bağlı cihazlar', wait: 'Onay bekliyor', short: 'Onay bekliyor', on: 'Bağlı', role: 'Neye izni olsun?',
    d: ['Yöneticinin telefonu', 'Şantiye tableti', 'Kemal’in telefonu'], approve: 'Onayla', scan: 'QR kodu okutun', waitP: 'Bilgisayardan onaylayın', okP: 'Proje açıldı',
    cutT: 'Kesim verisi girişi', cutP: 'IPE360, 2. çubuk / 4, 12.000 mm', rest: 'artık', cutB: 'Kesildi olarak işaretle', cutD: 'Kesildi', date: 'Tarih', by: 'Kesen',
    partT: 'Tekil parça', ops: ['Kesme', 'Oyma', 'Delme'], copeB: 'Oyma yapıldı', copeD: 'Oyuldu',
    asmT: 'Montaj', beam: 'Kiriş', parts: 'Parçaları', stages: ['Resim verildi', 'İmalata başlandı', 'Çatım', 'Kaynak', 'Temizlik', 'Kumlama', 'Boya'], fitB: 'Çatım bitti', fitD: 'Çatıldı',
    weldT: 'Kaynak: kim yaptı?', normal: 'Normal', extra: 'Mesai', weldB: n => `Onayla, ${n} kişi`, weldD: 'Kaydedildi', one: 'En az bir kişi seçin',
    tap: 'Modelde bir parçaya dokunun', drag: 'Çevirmek için sürükleyin', k: { mark: 'Poz', state: 'Durum', prof: 'Profil', mat: 'Malzeme', len: 'Uzunluk', kg: 'Ağırlık', made: 'Parçaları', bolt: 'Cıvata' }, siteB: 'Monte edildi', siteD: 'Monte edildi',
    none: 'Başlanmadı', st: ['Atölyede', 'Boyandı', 'Sevk edildi', 'Monte edildi'], piece: '1 kiriş', plates: '2 levha', anchor: 'ankraj',
    repT: 'İlerleme raporu', up: t => `monte edildi, toplam ${t} t`, done: 'Yapılan iş', op: ['Kesme', 'Oyma', 'Çatım', 'Kaynak', 'Montaj', 'Kumlama', 'Boya'],
    KL: 'Kolon', MK: 'Makas', AS: 'Aşık', KS: 'Kuşak', CP: 'Çapraz', KR: 'Kiriş', VK: 'Vinç kirişi', RK: 'Rüzgar kolonu'
  }
};
let lang = 'en', w = TEXT.en;
const fmt = (v, d = 0) => v.toLocaleString(w.num, { minimumFractionDigits: d, maximumFractionDigits: d });
const when = d => new Date(2026, 11, d).toLocaleDateString(w.num, { day: 'numeric', month: 'short' });

/* ---------- the beam and the project it belongs to ---------- */
const KG = 328, L = 5.684;                                         // KR2: IPE360, both ends coped, an end plate on each
const GATES = HALL.asm.map(a => [a[2][1], a[2][6], a[2][9], a[2][10]].map(d => d + 1));
const stageOf = i => { let s = -1; for (let k = 0; k < 4; k++) if (TODAY >= GATES[i][k]) s = k; return s; };
const TOTAL = (HALL.asm.reduce((s, a) => s + a[1], 0) + KG) / 1000;
const UP = HALL.asm.reduce((s, a, i) => s + (stageOf(i) === 3 ? a[1] : 0), 0) / 1000;
const NAMES = Object.keys(HALL.prof);
const BOLT = { KL: [4, 'M24x600', 1], RK: [4, 'M20x400', 1], MK: [8, 'M20x70'], AS: [4, 'M16x45'], KS: [4, 'M12x40'], VK: [4, 'M20x60'], CP: [2, 'M16x55'], KR: [4, 'M16x45'] };
const marked = new Set();                                          // pieces the visitor marked as erected on the tablet

/* ---------- the story: seven steps, each with a clock ---------- */
const STEPS = [{ tap: 4.1, end: 6.6 }, { tap: 3.5, end: 5.3 }, { tap: 3.5, end: 5.3 }, { tap: 3.5, end: 5.3 }, { tap: 4.0, end: 5.8 }, { tap: 7.6, end: 9.8 }, { tap: 99, end: 7 }];
const DAY = [14, 14, 15, 16, 22];
let step = 0, T = 0, done = STEPS.map(() => false), auto = !still, running = false, crew = [true, false, false], role = 1, scanned = false, pick = -2;
let on3d = () => {}, onPick = () => {};

/* ---------- screens ---------- */
const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6 6.4 12 13 4.6"/></svg>';
const MARK = '<svg class="ibeam" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5"/><path d="M6 6.2h12M6 17.8h12M12 6.2v11.6"/></svg>';
const code = '<svg class="qr" viewBox="-3 -3 ' + (QRN + 6) + ' ' + (QRN + 6) + '" aria-hidden="true"><path class="bg" d="M-3-3h' + (QRN + 6) + 'v' + (QRN + 6) + 'h-' + (QRN + 6) + 'z"/><path d="' + QR + '"/></svg>';
const bar = (name, r) => `<div class="p-app">${MARK}<div><b>${w.hall}</b><span>${name}, ${r}</span></div></div>`;
const act = (label, off = false) => `<button type="button" class="act" data-act ${off ? 'disabled' : ''}><span>${label}</span><i class="finger"></i></button>`;
const okay = label => `<p class="okay">${TICK}<span>${label}</span></p>`;
const CREW = ['İbrahim Koç', 'Yusuf Çetin', 'Orhan Şahin'];

const PHONE = [
  () => done[0] ? `<div class="p-in mid"><div class="big">${TICK}</div><h4>${w.on}</h4><p>${w.okP}</p><div class="p-card">${MARK}<div><b>${w.hall}</b><span>Kemal Aydın, ${[w.manager, w.worker, w.full][role]}</span></div></div></div>`
    : scanned ? `<div class="p-in mid"><div class="ring"></div><h4>${w.wait}</h4><p>${w.waitP}</p></div>`
    : `<div class="cam"><p>${w.scan}</p><div class="find">${code}<i></i><i></i><i></i><i></i></div></div>`,
  () => `${bar('Kemal Aydın', w.worker)}<div class="p-in"><h4>${w.cutT}</h4><p>${w.cutP}</p>
    <div class="stick"><b class="${done[1] ? 'yes' : ''}" style="flex:5684">${fmt(5684)}</b><b style="flex:5684">${fmt(5684)}</b><i style="flex:900"></i></div>
    <ul class="rows"><li class="${done[1] ? 'yes' : 'here'}"><em>${done[1] ? TICK : ''}</em><b>p/11</b><span>KR2</span><span>${fmt(5684)} mm</span></li><li><em></em><b>p/11</b><span>KR2</span><span>${fmt(5684)} mm</span></li></ul>
    <dl><div><dt>${w.date}</dt><dd>${when(DAY[0])} 2026</dd></div><div><dt>${w.by}</dt><dd>Kemal Aydın</dd></div></dl>${done[1] ? okay(w.cutD) : act(w.cutB)}</div>`,
  () => `${bar('Cem Aksoy', w.worker)}<div class="p-in"><h4>${w.partT}</h4>
    <table class="ops3"><thead><tr><th></th>${w.ops.map(o => `<th>${o}</th>`).join('')}</tr></thead><tbody>${[['p/5', 'HEA140', 7], ['p/6', 'IPE360', 5], ['p/9', 'IPE160', 5], ['p/11', 'IPE360', done[2] ? 3 : 1], ['p/10', 'IPE140', 1]].map(r =>
      `<tr class="${r[0] === 'p/11' ? 'here' : ''}"><th><b>${r[0]}</b><span>${r[1]}</span></th>${[1, 2, 4].map((b, k) => `<td><em class="c${k} ${r[2] & b ? 'yes' : ''}">${r[2] & b ? TICK : ''}</em></td>`).join('')}</tr>`).join('')}</tbody></table>
    ${done[2] ? okay(w.copeD) : act(w.copeB)}</div>`,
  () => `${bar('Murat Kaya', w.worker)}<div class="p-in"><h4>KR2, ${w.beam}</h4><p>IPE360, ${KG} kg</p>
    <ul class="rows"><li><b>p/11</b><span>IPE360</span><span>1</span></li><li><b>L/8</b><span>PL10*170</span><span>2</span></li></ul>
    <ul class="stages">${w.stages.map((s, k) => `<li class="${k < 2 || k === 2 && done[3] ? 'yes' : k === 2 ? 'here' : ''}"><em>${k < 2 || k === 2 && done[3] ? TICK : ''}</em>${s}</li>`).join('')}</ul>${done[3] ? okay(w.fitD) : act(w.fitB)}</div>`,
  () => { const n = crew.filter(Boolean).length; return `${bar('İbrahim Koç', w.worker)}<div class="p-in"><h4>${w.weldT}</h4><p>KR2, ${KG} kg</p>
    <div class="two"><b>${w.normal}</b><span>${w.extra}</span></div>
    <div class="crew3">${CREW.map((c, k) => `<button type="button" data-man="${k}" aria-pressed="${crew[k]}" ${done[4] ? 'disabled' : ''}><em>${crew[k] ? TICK : ''}</em><b>${c}</b><span>${crew[k] ? fmt(KG / n) + ' kg' : ''}</span></button>`).join('')}</div>
    ${done[4] ? okay(w.weldD) : act(n ? w.weldB(n) : w.one, !n)}</div>`; }
];
const FEED = [['Selim Acar', 6, 'KL2', 855, 11], ['Recep Uslu', 5, 'MK2', 970, 11], ['Hasan Yıldız', 2, 'VK1', 346, 11]];
function feed() {
  const f = [];
  if (done[1]) f.push(['Kemal Aydın', 0, 'KR2', KG, DAY[0]]);
  if (done[2]) f.push(['Cem Aksoy', 1, 'KR2', KG, DAY[1]]);
  if (done[3]) f.push(['Murat Kaya', 2, 'KR2', KG, DAY[2]]);
  if (done[4]) { const n = crew.filter(Boolean).length || 1; CREW.forEach((c, k) => { if (crew[k]) f.push([c, 3, 'KR2', KG / n, DAY[3]]); }); }
  if (done[5]) f.push(['Osman Tekin', 4, 'KR2', KG, DAY[4]]);
  marked.forEach(i => f.push(['Osman Tekin', 4, HALL.asm[i][0], HALL.asm[i][1], DAY[4]]));
  return f.reverse().concat(FEED);
}
const tonnes = () => UP + (done[5] ? KG / 1000 : 0) + [...marked].reduce((s, i) => s + HALL.asm[i][1] / 1000, 0);
let shown = UP, lastFeed = 0;
function boss() {
  const f = feed(), fresh = f.length > lastFeed && lastFeed; lastFeed = f.length;
  $('#c-boss').innerHTML = `${bar(w.manager, w.repT.toLocaleLowerCase(w.num))}<div class="p-in"><p class="ton"><b id="c-ton">${fmt(shown, 1)} t</b><span>${w.up(fmt(TOTAL, 1))}</span></p>
    <div class="fill"><i id="c-fill" style="width:${shown / TOTAL * 100}%"></i></div><h5>${w.done}</h5>
    <ul class="feed">${f.slice(0, 6).map((r, k) => `<li class="${fresh && !k ? 'fresh' : ''}"><b>${r[0]}</b><span>${w.op[r[1]]}, ${r[2]}</span><i>${fmt(r[3])} kg</i><u>${when(r[4])}</u></li>`).join('')}</ul></div>`;
}
function laptop() {
  const names = [w.manager, w.worker, w.full], seen = scanned || done[0];
  $('#c-pc').innerHTML = `<div class="pc-bar">${MARK}<b>TLI Steel Inspector</b><span>${w.hall}</span></div><div class="pc-in"><div class="pc-qr"><h4>${w.qrT}</h4>${code}<p>${w.qrP}</p></div>
    <div class="pc-dev"><h4>${w.dev}</h4><ul><li><b>${w.d[0]}</b><span>${w.manager}</span><i>${w.on}</i></li><li><b>${w.d[1]}</b><span>${w.worker}</span><i>${w.on}</i></li>
    <li class="new ${seen ? 'in' : ''} ${done[0] ? 'yes' : ''}"><b>${w.d[2]}</b><span>${done[0] ? names[role] : ''}</span><i>${done[0] ? w.on : w.short}</i></li></ul>
    <div class="ask ${seen && !done[0] ? 'in' : ''}"><p>${w.role}</p><div class="three">${names.map((n, k) => `<button type="button" data-role="${k}" aria-pressed="${k === role}" ${seen && !done[0] ? '' : 'disabled'}>${n}</button>`).join('')}</div>${act(w.approve, !seen || done[0])}</div></div></div>`;
}
const sizeOf = i => { const a = HALL.asm[i], q = a[3][0]; return Math.round(Math.hypot(q[4] - q[1], q[5] - q[2], q[6] - q[3]) * 10); };
function card() {
  const box = $('#c-card');
  if (pick === -2) { box.innerHTML = `<p class="hint">${w.tap}</p>`; onPick(); return; }
  const own = pick === -1, a = own ? null : HALL.asm[pick], mk = own ? 'KR' : a[0].slice(0, 2), b = own ? [8, 'M20x60'] : BOLT[mk];
  const up = own ? done[5] : marked.has(pick) || stageOf(pick) === 3, s = up ? 3 : own ? 2 : stageOf(pick);
  const rows = [[w.k.state, `<mark style="--c:${s < 0 ? '#7d8795' : STAGE[s]}">${s < 0 ? w.none : w.st[s]}</mark>`], [w.k.prof, own ? 'IPE360' : NAMES[a[3][0][0]]], [w.k.mat, 'S355JR'], [w.k.len, `${fmt(own ? 5684 : sizeOf(pick))} mm`], [w.k.kg, `${fmt(own ? KG : a[1])} kg`]];
  if (own) rows.push([w.k.made, `${w.piece}, ${w.plates}`]);
  rows.push([w.k.bolt, `${b[0]} × ${b[1]}${b[2] ? ' ' + w.anchor : ''}`]);
  box.innerHTML = `<h4>${own ? 'KR2' : a[0]}<span>${w[mk]}</span></h4><dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>${up ? okay(w.siteD) : act(w.siteB)}`;
  onPick();
}
function screens() {
  const p = $('#c-phone'); p.innerHTML = PHONE[Math.min(step, 4)](); p.classList.toggle('dark', step === 0 && !scanned && !done[0]);
  laptop(); card(); boss();
}

/* ---------- words beside the scene and the rail ---------- */
function say() {
  $('#c-who').textContent = w.who[step]; $('#c-what').textContent = w.what[step];
  $$('.c-rail li button').forEach((b, k) => { b.querySelector('span').textContent = w.rail[k]; if (k === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  toggle();
}
function toggle() { $('#c-play').textContent = running && auto ? w.pause : step === 6 && T >= STEPS[6].end ? w.again : w.play; }

function mark() {                                                  // the button of this step was pressed, by the story or by the visitor
  if (step === 5) {
    if (pick >= 0) { marked.add(pick); on3d(); card(); boss(); return; }
    if (pick === -2) { pick = -1; }
  }
  if (done[step] || step === 6 || step === 0 && !scanned) return;
  done[step] = true; T = Math.max(T, STEPS[step].tap);
  running = true; screens(); on3d(); wake();
}
function go(n) {
  step = n; T = 0; done = STEPS.map((_, k) => k < n); scanned = n > 0; pick = -2; marked.clear();
  crew = n > 4 ? [true, true, false] : [true, false, false]; if (!n) role = 1;
  lastFeed = 0; shown = UP + (n > 5 ? KG / 1000 : 0);
  if (still) { T = STEPS[n].end; if (n < 6) done[n] = true; if (n === 4) crew = [true, true, false]; scanned = true; if (n === 5) pick = -1; if (n === 5) shown += KG / 1000; }
  root.dataset.step = n; screens(); say(); on3d(); wake();
}
function clock(dt) {
  const s = STEPS[step], was = T;
  if (!running) return;
  T = Math.min(s.end, T + dt);
  const pass = t => was < t && T >= t;
  if (step === 0 && pass(1.9) && !scanned) { scanned = true; screens(); }
  if (step === 4 && pass(2.3) && !done[4] && !crew[1]) { crew[1] = true; screens(); }
  if (step === 5 && pass(5.9) && pick === -2) { pick = -1; card(); }
  root.classList.toggle('press', T > s.tap - .6 && !done[step]);
  if (pass(s.tap) && !done[step] && !(step === 5 && pick !== -1)) { root.classList.remove('press'); mark(); }
  if (T >= s.end) {
    if (auto && step < 6) go(step + 1); else { running = false; toggle(); }
  }
}
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go) { auto = !still && auto; running = !still; go(+b.dataset.go); toggle(); }
  else if (b.id === 'c-play') {
    if (running && auto) { auto = false; running = false; } else { auto = true; running = true; if (step === 6 && T >= STEPS[6].end) go(0); else if (T >= STEPS[step].end) go(step + 1); }
    toggle(); wake();
  }
  else if (b.dataset.man) { crew[+b.dataset.man] = !crew[+b.dataset.man]; const k = b.dataset.man; screens(); $(`[data-man="${k}"]`)?.focus({ preventScroll: true }); }
  else if (b.dataset.role) { role = +b.dataset.role; const k = b.dataset.role; screens(); $(`[data-role="${k}"]`)?.focus({ preventScroll: true }); }
  else if ('act' in b.dataset) mark();
});

/* ---------- one loop for the clock, the figures and the scene ---------- */
let frame = 0, last = 0, seen = false, draw = () => false;
function tick(now) {
  frame = 0;
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  clock(dt);
  const to = tonnes(); let busy = running;
  if (Math.abs(to - shown) > .004) { shown += (to - shown) * Math.min(1, dt * 4); busy = true; } else shown = to;
  const ton = $('#c-ton'); if (ton) { ton.textContent = `${fmt(shown, 1)} t`; $('#c-fill').style.width = shown / TOTAL * 100 + '%'; }
  $('.c-rail').style.setProperty('--at', (step + Math.min(1, T / STEPS[step].end)) / 7);
  if (draw(dt)) busy = true;
  if (busy && seen) wake();
}
function wake() { if (!frame && seen) { frame = requestAnimationFrame(tick); } }

/* ---------- the devices keep their drawing size and are scaled to fit ---------- */
const kit = $('.c-kit');
function scale() {
  const h = $('.c-dev'), small = matchMedia('(max-width: 760px)').matches, W = small ? 390 : 780, H = small ? 452 : 660;
  kit.style.width = W + 'px'; kit.style.height = H + 'px'; kit.style.setProperty('--k', Math.min(h.clientWidth / W, h.clientHeight / H, 1.25));
}
new ResizeObserver(scale).observe($('.c-dev')); scale();

window.TLICrew = { setLang(l) { lang = l === 'tr' ? 'tr' : 'en'; w = TEXT[lang]; screens(); say(); } };
go(0);
new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; root.classList.toggle('away', !seen); last = performance.now(); if (seen) wake(); }).observe(root);
{ // the story starts once the scene is properly in sight
  const eye = new IntersectionObserver(e => { if (e.some(x => x.intersectionRatio >= .6 || x.rootBounds && x.intersectionRect.height > x.rootBounds.height * .7)) { eye.disconnect(); if (auto) running = true; toggle(); last = performance.now(); wake(); } }, { threshold: [.3, .4, .5, .6, .8] });
  eye.observe($('.c-stage'));
}

/* ================= the scene: a white model of the shop, the road and the site ================= */
async function build() {
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js');
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const view = $('.c-view');
const maker = () => { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.NeutralToneMapping; return r; };
const renderer = maker();
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const breathe = () => new Promise(go => setTimeout(go));   // between two heavy steps the page may scroll and answer taps
await breathe();
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .5, 900);
function light(sc, r) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(.66, .69, .74), side: THREE.BackSide })));
  const panel = (pw, ph, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(26, 18, -8, 18, 6, 2.4); panel(10, 20, -18, 4, 8, 1.6); panel(22, 12, 16, -4, 10, .3);
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(s, .04).texture; pm.dispose();
}
light(scene, renderer);
await breathe();
const key = new THREE.DirectionalLight(0xffffff, 1.55); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0005; key.shadow.normalBias = .03;
scene.add(key, key.target);

/* materials of the model: plaster white, a little darker for machines, ink for tools */
const mat = (color, roughness = .85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const M = { slab: mat('#e3e7ec'), wall: mat('#eef1f4'), mach: mat('#c6cdd6', .6), deep: mat('#8e98a6', .6), ink: mat('#1b212b', .5), skin: mat('#d6c3b2', .8), cloth: mat('#7f8b9b', .9), glass: mat('#f3f6f9', .3), rail: mat('#d8a13c', .7), road: mat('#d3d9e0', .95), band: mat('#f2f4f6', .5) };
const add = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
const UPV = V3(0, 1, 0), qa = new THREE.Quaternion();
function limb(a, b, r, m, parent) {                                  // a rounded bar between two points
  const d = b.clone().sub(a), o = add(new THREE.CapsuleGeometry(r, Math.max(.01, d.length()), 4, 12), m, 0, 0, 0, parent);
  o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(UPV, d.normalize()); return o;
}
function person(x, z, turn, { vest = '#5b687b', hat = '#e0a63a', band = true, mask = false, tablet = false, hold = true } = {}) {
  const g = new THREE.Group(), v = mat(vest, .9), h = hat && mat(hat, .45); g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g);
  limb(V3(-.1, .1, 0), V3(-.09, .82, 0), .078, M.cloth, g); limb(V3(.1, .1, .03), V3(.09, .82, 0), .078, M.cloth, g);
  add(box(.12, .09, .27), M.ink, -.1, .045, .04, g); add(box(.12, .09, .27), M.ink, .1, .045, .07, g);
  const torso = add(new THREE.CapsuleGeometry(.185, .34, 6, 18), v, 0, 1.13, 0, g); torso.scale.set(1.08, 1, .7);
  if (band) for (const y of [1.0, 1.2]) add(cyl(.192, .035, 26), M.band, 0, y, 0, g).scale.set(1.08, 1, .7);
  add(cyl(.055, .1), M.skin, 0, 1.47, 0, g); const head = new THREE.Group(); head.position.set(0, 1.6, .01); g.add(head); head.rotation.x = .3;
  add(new THREE.SphereGeometry(.112, 22, 16), M.skin, 0, 0, 0, head).scale.set(.92, 1.1, 1);
  if (h) { add(new THREE.SphereGeometry(.137, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), h, 0, .035, 0, head); add(cyl(.15, .014, 26), h, 0, .037, .03, head); }
  else add(new THREE.SphereGeometry(.121, 22, 12, 0, Math.PI * 2, 0, Math.PI * .5), M.ink, 0, .02, -.012, head);
  if (mask) { const k = add(box(.2, .25, .05), M.ink, 0, -.03, .12, head); k.rotation.x = -.08; add(box(.12, .06, .01), M.deep, 0, .03, .147, head); }
  limb(V3(-.235, 1.33, 0), V3(-.26, 1.07, .06), .052, v, g); limb(V3(-.26, 1.07, .06), V3(-.09, 1.13, .3), .042, M.skin, g);
  const arm = new THREE.Group(); arm.position.set(.235, 1.33, 0); g.add(arm);
  limb(V3(0, 0, 0), V3(.02, -.26, .06), .052, v, arm); limb(V3(.02, -.26, .06), V3(-.13, -.19, .3), .042, M.skin, arm);
  if (hold) { const d = add(tablet ? box(.3, .21, .014) : box(.082, .165, .013), M.ink, 0, 1.18, .345, g), f = add(tablet ? box(.27, .18, .004) : box(.07, .145, .004), M.glass, 0, 0, .008, d); d.rotation.x = -.72 + Math.PI; d.rotation.y = Math.PI; f.castShadow = false; d.scale.setScalar(tablet ? 1.15 : 1.25); }
  return { g, arm, head };
}

/* the ground: two floors and a road */
{
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(420, 260), new THREE.ShadowMaterial({ opacity: .16, color: 0x18243a })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.24; floor.receiveShadow = true; scene.add(floor);
  const slab = (x0, x1, z0, z1, m = M.slab, h = .24) => { const o = add(box(x1 - x0, h, z1 - z0), m, (x0 + x1) / 2, -h / 2, (z0 + z1) / 2); o.castShadow = true; return o; };
  slab(-17, 38.5, -6.2, 3.6); slab(38.5, 64, 1.4, 6.6, M.road, .2); slab(64, 111, -30, 12);
  slab(50, 57, 15, 20.5); // the manager's spot
}
/* the shop: a wall in section, columns, a crane rail */
{
  add(box(55.5, 1.5, .16), M.wall, 10.75, .75, -6.1); add(box(55.5, 1.9, .16), M.wall, 10.75, 5.4, -6.1);
  for (let i = 0; i <= 8; i++) { const x = -17 + i * 6.93; add(box(.24, 6.4, .3), M.mach, x + .12, 3.2, -5.9); const r = add(box(.16, .34, 4.6), M.mach, x + .12, 6.35, -3.7); r.rotation.x = -.06; }
  for (let i = 0; i < 24; i++) add(box(.05, 1.55, .06), M.wall, -16.4 + i * 2.31, 3.0, -6.1);
  add(box(55.5, .36, .2), M.rail, 10.75, 5.15, -5.35);
}
function trestle(x, z, y) { for (const s of [-1, 1]) { limb(V3(x, .03, z + s * .42), V3(x, y - .07, z + s * .16), .035, M.deep, scene); } add(box(.1, .09, .74), M.deep, x, y - .045, z); }
/* a rack of bars at the back, so the shop is a shop */
function section([h, b, tw, tf]) {
  if (!tf) return new THREE.CylinderGeometry(h / 2000, h / 2000, 1, 12, 1).rotateX(Math.PI / 2).translate(0, 0, .5);
  const sh = h / 2000, sb = b / 2000, sw = tw / 2000, f = tf / 1000;
  return new THREE.ExtrudeGeometry(new THREE.Shape([[-sb, -sh], [sb, -sh], [sb, -sh + f], [sw, -sh + f], [sw, sh - f], [sb, sh - f], [sb, sh], [-sb, sh], [-sb, sh - f], [-sw, sh - f], [-sw, -sh + f], [-sb, -sh + f]].map(q => new THREE.Vector2(...q))), { depth: 1, bevelEnabled: false });
}
const lying = (p, len, m, x, y, z) => { const o = add(section(HALL.prof[p]), m, x, y, z); o.rotation.y = Math.PI / 2; o.scale.z = len; return o; };
{
  for (const x of [-4.5, -1, 2.5]) { add(box(.1, 2.3, .1), M.deep, x, 1.15, -4.9); for (const y of [.5, 1.25, 2]) add(box(.1, .08, 1.1), M.deep, x, y, -4.4); }
  [['IPE160', .62], ['IPE360', 1.48], ['HEA140', 2.12]].forEach(([p, y], k) => { for (let i = 0; i < (k === 1 ? 3 : 5); i++) lying(p, 9, M.mach, -5.6, y, -4.72 + i * (k === 1 ? .28 : .19)); });
  for (const x of [15.5, 19.5, 27, 30]) trestle(x, -3.6, .8); lying('IPE450', 5.6, M.mach, 14.6, 1.03, -3.6); lying('HEA320', 4.6, M.mach, 26.2, .96, -3.6);
}

/* ---------- the beam: web, flanges, two notches, two plates, weld seams, bolts ---------- */
const H = .36, B = .17, TW = .012, TF = .0135, N = .17, D = .085;       // a touch thicker than life, so it reads
const steel = new THREE.MeshStandardMaterial({ color: '#a9b3bf', metalness: .35, roughness: .42 });
const cut = mat('#e9edf1', .35, .4), beam = new THREE.Group(); scene.add(beam);
{
  const b = TF, t = H - TF, s = new THREE.Shape([[0, b], [L, b], [L, H - D], [L - N, H - D], [L - N, t], [N, t], [N, H - D], [0, H - D]].map(q => new THREE.Vector2(...q)));
  add(new THREE.ExtrudeGeometry(s, { depth: TW, bevelEnabled: false }), steel, -L, 0, -TW / 2, beam);
  add(box(L, TF, B), steel, -L / 2, TF / 2, 0, beam); add(box(L - 2 * N, TF, B), steel, -L / 2, H - TF / 2, 0, beam);
}
const chips = [0, 1].map(k => { const g = new THREE.Group(); beam.add(g); g.userData.x = k ? -N / 2 : -L + N / 2; add(box(N, TF, B), steel, 0, H - TF / 2, 0, g); add(box(N, D - TF, TW), steel, 0, H - TF - (D - TF) / 2, 0, g); return g; });
const plates = [0, 1].map(k => { const g = new THREE.Group(), y = (H - D) / 2 + .002; beam.add(g); add(box(.016, H - D + .02, B + .014), steel, 0, y, 0, g); g.userData.x = k ? .008 : -L - .008; g.userData.s = k ? 1 : -1;
  g.userData.bolts = [];
  for (const yy of [.07, .2]) for (const z of [-.052, .052]) { const c = add(cyl(.0115, .004, 14), M.ink, .0085 * (k ? 1 : -1), yy, z, g); c.rotation.z = Math.PI / 2; const n = add(cyl(.021, .02, 6), M.deep, .018 * (k ? 1 : -1), yy, z, g); n.rotation.z = Math.PI / 2; n.visible = false; g.userData.bolts.push(n); } return g; });
const seams = []; const seam = mat('#c98a26', .35, .5);
for (const e of [0, 1]) for (const z of [-1, 1]) {
  const x = e ? -.006 : -L + .006, v = add(cyl(.0065, 1, 8), seam, x, 0, z * (TW / 2 + .003), beam), f = add(cyl(.0065, 1, 8), seam, x, TF + .003, 0, beam); f.rotation.x = Math.PI / 2;
  seams.push({ v, f, z, from: TF, h: H - D - TF });
}
const rest = new THREE.Group(); { const o = add(section(HALL.prof.IPE360), steel.clone(), 0, .18, 0, rest); o.rotation.y = Math.PI / 2; o.scale.z = 12 - L; o.material.color.set('#a9b3bf'); } scene.add(rest);
const slings = [0, 1].map(() => add(cyl(.012, 1, 6), M.ink)); const rope = add(cyl(.022, 1, 6), M.ink), hook = add(new THREE.SphereGeometry(.13, 16, 12), M.rail);

/* ---------- the stations ---------- */
const X = [0, 0, 13, 22, 31], REST = .86;                             // where the right end of the beam lies at each step
/* saw */
const saw = new THREE.Group(); scene.add(saw);
{
  for (let x = -6; x <= 6.6; x += .7) { if (Math.abs(x) < .45) continue; const r = add(cyl(.055, .62, 16), M.mach, x, REST - .055, 0); r.rotation.x = Math.PI / 2; }
  for (const z of [-.36, .36]) { add(box(5.7, .14, .06), M.deep, -3.45, REST - .12, z); add(box(6.1, .14, .06), M.deep, 3.65, REST - .12, z); for (const x of [-6, -3.4, -.8, .8, 3.6, 6.4]) add(box(.08, REST - .16, .08), M.deep, x, (REST - .16) / 2, z); }
  add(box(.72, REST - .1, 1.1), M.mach, 0, (REST - .1) / 2, 0);
  for (const z of [-.62, .62]) add(box(.16, 1.75, .14), M.deep, 0, 1.3, z);
  add(box(.42, .34, 1.62), M.wall, 0, .3, 0, saw); add(box(.44, .05, 1.64), M.rail, 0, .11, 0, saw); add(box(.004, .1, 1.1), M.ink, 0, -.02, 0, saw); for (const z of [-.5, .5]) add(box(.1, .22, .09), M.ink, 0, .06, z, saw);
}
for (const s of [2, 3, 4]) for (const d of [-.9, -4.2]) trestle(X[s] + d, 0, REST);
/* what stands at each place */
{ add(box(1.5, .05, .7), M.wall, -12.2, .74, -.9); for (const x of [-12.85, -11.55]) add(box(.05, .73, .6), M.deep, x, .37, -.9); add(box(.62, .38, .03), M.ink, -12.2, 1.05, -1.02); add(box(.58, .34, .01), M.glass, -12.2, 1.05, -1.0); add(box(.05, .12, .05), M.ink, -12.2, .82, -1.04); add(box(.36, .016, .13), M.mach, -12.2, .775, -.72);
  add(box(.5, .08, .5), M.deep, -12.1, .46, .12); add(cyl(.04, .42, 10), M.deep, -12.1, .22, .12); add(cyl(.26, .04, 20), M.deep, -12.1, .02, .12); add(box(.48, .5, .07), M.deep, -12.1, .78, .36);
  add(box(.06, 2.5, 4), M.glass, -9.0, 1.25, -4); add(box(1.1, 1.9, .5), M.wall, -14.6, .95, -5.6); add(box(1.1, 1.9, .5), M.wall, -13.4, .95, -5.6); }
{ for (const x of [14.4, 23.4]) { add(cyl(.13, 1.15, 20), M.mach, x + .7, .6, -1.5); add(cyl(.13, 1.15, 20), M.deep, x + 1.02, .6, -1.5); add(box(.75, .06, .4), M.deep, x + .86, .05, -1.5); }
  add(box(.62, .72, .8), M.mach, 32.6, .46, -1.5); add(box(.64, .06, .82), M.rail, 32.6, .84, -1.5); add(cyl(.12, 1.1, 20), M.deep, 33.2, .56, -1.5); }
const men = {
  kemal: person(-.95, 1.35, 2.75), cem: person(12.7, 1.02, 2.95), murat: person(21.15, 1.05, 2.75),
  ibrahim: person(30.6, 1.0, 3.0, { mask: true }), yusuf: person(28.1, -1.0, .35, { mask: true, hold: false }),
  osman: person(85.4, 6.9, 2.6, { hat: '#f4f6f8', tablet: true }), boss: person(53.6, 17.6, .5, { vest: '#2b3442', hat: null, band: false })
};
const torch = add(cyl(.012, .34, 10), M.ink);
add(box(1.9, .09, .5), M.deep, 53.6, .46, 16.6); for (const x of [52.9, 54.3]) add(box(.08, .42, .42), M.deep, x, .21, 16.6);

/* ---------- the site: what is up on day 38 of the sample hall ---------- */
const HX = 88, HZ = -14;
const P = (x, y, z) => V3(x, z, -y);
function hallInto(parent, material, keep, shadows) {
  const lots = new Map(), pieces = HALL.asm.map(() => []), axes = [];
  HALL.asm.forEach((a, i) => { if (keep(i)) a[3].forEach((q, n) => {
    const m = new THREE.Matrix4(); let z, y, at, size;
    if (q[0] < 0) { z = P(q[4], q[5], q[6]).normalize(); y = P(q[7], q[8], q[9]).normalize(); at = P(q[1], q[2], q[3]).multiplyScalar(.001); size = [q[10] / 1000, q[11] / 1000, q[12] / 1000]; }
    else { at = P(q[1], q[2], q[3]).multiplyScalar(.01); const end = P(q[4], q[5], q[6]).multiplyScalar(.01); z = end.clone().sub(at); size = [1, 1, z.length()]; z.normalize(); y = P(q[7], q[8], q[9]).normalize(); if (!n) axes[i] = [at.clone(), end]; }
    const x = y.clone().cross(z).normalize(); y = z.clone().cross(x);
    m.makeBasis(x.multiplyScalar(size[0]), y.multiplyScalar(size[1]), z.multiplyScalar(size[2])).setPosition(at);
    if (!lots.has(q[0])) lots.set(q[0], []); lots.get(q[0]).push({ i, m });
  }); });
  lots.forEach((list, k) => {
    const mesh = new THREE.InstancedMesh(k < 0 ? box(1, 1, 1) : section(HALL.prof[NAMES[k]]), material, list.length); mesh.castShadow = mesh.receiveShadow = shadows; mesh.frustumCulled = false;
    list.forEach((e, n) => { mesh.setMatrixAt(n, e.m); mesh.setColorAt(n, new THREE.Color('#fff')); pieces[e.i].push({ mesh, n }); }); parent.add(mesh);
  });
  return { pieces, axes };
}
const site = new THREE.Group(); site.position.set(HX, 0, HZ); scene.add(site);
hallInto(site, new THREE.MeshStandardMaterial({ color: '#b4bdc9', metalness: .25, roughness: .5 }), i => stageOf(i) === 3, true);
const SPOT = V3(HX + 5.842, 3.0, HZ + 12);                             // the right end of KR2, between two columns of the near side

/* a truck and a mobile crane, as plain as the rest */
const wheel = (x, z, g, r = .5) => { const o = add(cyl(r, .34, 26), M.ink, x, r, z, g); o.rotation.x = Math.PI / 2; const c = add(cyl(r * .5, .36, 20), M.mach, x, r, z, g); c.rotation.x = Math.PI / 2; return o; };
const truck = new THREE.Group(); scene.add(truck);
{ add(box(8.2, .22, 2.3), M.deep, -1.2, 1.08, 0, truck); add(box(8.4, .1, .5), M.ink, -1, .86, 0, truck); add(box(1.9, 1.75, 2.3), M.wall, 4.2, 1.75, 0, truck); add(box(.06, .75, 2.0), M.ink, 5.16, 2.12, 0, truck); add(box(.95, .7, .02), M.ink, 4.45, 2.15, 1.16, truck); add(box(2.2, .5, 2.2), M.deep, 4.2, .72, 0, truck);
  for (const x of [-4.4, -3.2, 1.2, 4.1]) for (const z of [-1, 1]) wheel(x, z, truck); for (const x of [-4, -.9]) add(box(.14, .12, 2.1), M.rail, x, 1.25, 0, truck); }
const crane = new THREE.Group(); crane.position.set(HX + 15.5, 0, 5.2); scene.add(crane);
{ add(box(8.6, .7, 2.5), M.rail, 0, 1.15, 0, crane); add(box(1.7, 1.35, 2.4), M.wall, 3.9, 1.75, 0, crane); add(box(.05, .7, 2.0), M.ink, 4.76, 1.95, 0, crane); for (const x of [-3.2, -1.8, 1.6, 3.4]) for (const z of [-1.1, 1.1]) wheel(x, z, crane, .58);
  for (const x of [-3.9, 2.5]) { add(box(.24, .24, 5.6), M.deep, x, .95, 0, crane); for (const z of [-2.7, 2.7]) { add(box(.16, .9, .16), M.deep, x, .5, z, crane); add(box(.6, .07, .6), M.deep, x, .04, z, crane); } } }
const upper = new THREE.Group(); upper.position.set(-1.2, 1.5, 0); crane.add(upper);
{ add(box(2.6, 1.1, 2.0), M.wall, .5, .62, 0, upper); add(box(1.0, 1.2, .9), M.glass, -.6, .75, 1.25, upper); add(box(1.0, .9, 2.1), M.deep, 2.0, .6, 0, upper); }
const boom = [.34, .27, .2].map((s, k) => add(box(s * 2, 1, s * 2), k === 1 ? M.wall : M.rail));

/* ---------- lines from every device to the office computer, drawn at the end ---------- */
const lines = [[0, 1.2, 1.2], [13, 1.2, 1], [22, 1.2, 1], [31, 1.2, 1], [85.4, 1.3, 6.9], [53.6, 1.3, 17.6]].map(p => {
  const a = V3(...p), b = V3(-12.2, 1.2, -.9), d = a.distanceTo(b), c = a.clone().lerp(b, .5); c.y = 3 + d * .3;
  const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 90, .13, 8), o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: STAGE[3] })); geo.setDrawRange(0, 0); scene.add(o); return o;
});

/* ---------- the tablet: the whole project in stage colours ---------- */
const pad = $('.ifc'), r2 = maker(), s2 = new THREE.Scene(), c2 = new THREE.PerspectiveCamera(26, 1, 1, 300), hall2 = new THREE.Group();
light(s2, r2); { const k = new THREE.DirectionalLight(0xffffff, 1.4); k.position.set(-22, 40, 26); s2.add(k, hall2); }
const model = hallInto(hall2, new THREE.MeshStandardMaterial({ metalness: .1, roughness: .6 }), () => true, false);
{ const p = []; for (let i = 0; i < 7; i++) p.push(-18 + i * 6, 0, -15.5, -18 + i * 6, 0, 15.5); for (const z of [-12, 12]) p.push(-21.5, 0, z, 21.5, 0, z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); hall2.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc27a74 }))); }
const own = new THREE.Mesh(section(HALL.prof.IPE360), mat('#fff', .6)); own.rotation.y = Math.PI / 2; own.position.set(.158, 3.18, 12); own.scale.z = L; hall2.add(own);
model.axes[HALL.asm.length] = [V3(.158, 3.18, 12), V3(5.842, 3.18, 12)];
const orb = { a: .62, to: .62, z: 1, zt: 1, dirty: true }, YEL = new THREE.Color('#f2c230'), PALE = new THREE.Color('#cfd6de'), TINT = STAGE.map(c => new THREE.Color(c));
function paint() {
  model.pieces.forEach((list, i) => { const s = marked.has(i) ? 3 : stageOf(i), c = i === pick ? YEL : s < 0 ? PALE : TINT[s]; for (const p of list) { p.mesh.setColorAt(p.n, c); p.mesh.instanceColor.needsUpdate = true; } });
  own.material.color.copy(pick === -1 ? YEL : TINT[done[5] ? 3 : 2]); orb.dirty = true;
}
let PW = 1, PH = 1;
function fitPad() { PW = pad.clientWidth; PH = pad.clientHeight; if (!PW) return; r2.setPixelRatio(Math.min(2, (devicePixelRatio || 1) * 1.1)); r2.setSize(PW, PH, false); c2.aspect = PW / PH; c2.updateProjectionMatrix(); orb.dirty = true; wake(); }
pad.append(r2.domElement); new ResizeObserver(fitPad).observe(pad);
const pa = V3(), pb = V3(), label = $('.ifc b');
const onPad = v => [(v.x + 1) / 2 * PW, (1 - v.y) / 2 * PH];
function drawPad(dt) {
  const near = pick === -2 ? 1 : .62; orb.zt = near;
  orb.a += (orb.to - orb.a) * Math.min(1, dt * 7); orb.z += (orb.zt - orb.z) * Math.min(1, still ? 1 : dt * 3);
  const move = Math.abs(orb.to - orb.a) + Math.abs(orb.zt - orb.z) > .002;
  if (!orb.dirty && !move) return false;
  orb.dirty = false;
  const ax = pick === -2 ? null : model.axes[pick === -1 ? HALL.asm.length : pick], mid = V3(0, 3.4, 0);
  if (ax) mid.lerp(ax[0].clone().add(ax[1]).multiplyScalar(.5), (1 - orb.z) / .38 * .85);
  const fit = Math.max(24 / Math.min(c2.aspect, 1.6) * 1.62, 32) / (2 * Math.tan(13 * Math.PI / 180)) * orb.z;
  c2.position.set(Math.sin(orb.a) * .92, .42, Math.cos(orb.a) * .92).normalize().multiplyScalar(fit).add(mid); c2.lookAt(mid); c2.updateMatrixWorld();
  r2.render(s2, c2);
  if (ax) { pa.copy(ax[0]).add(ax[1]).multiplyScalar(.5).project(c2); const [x, y] = onPad(pa); label.textContent = pick === -1 ? 'KR2' : HALL.asm[pick][0]; label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -140%)`; }
  label.hidden = !ax;
  return move;
}
{
  const cv = r2.domElement; let drag = null;
  const spot = e => { const r = cv.getBoundingClientRect(), k = PW / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: orb.to, moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; if (Math.abs(e.clientX - drag.x) > 5) drag.moved = true; if (drag.moved) { orb.to = drag.from - (e.clientX - drag.x) * .008; wake(); } });
  cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('pointerup', e => {
    if (drag && !drag.moved) {
      const [px, py] = spot(e); let best = null, score = 22;
      model.axes.forEach(([a, b], i) => {
        pa.copy(a).project(c2); pb.copy(b).project(c2); const [ax, ay] = onPad(pa), [bx, by] = onPad(pb), dx = bx - ax, dy = by - ay, k = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
        const d = Math.hypot(px - ax - dx * k, py - ay - dy * k) + (pa.z + (pb.z - pa.z) * k - .97) * 60; if (d < score) { score = d; best = i; }
      });
      if (best != null) { pick = best === HALL.asm.length ? -1 : best; auto = false; toggle(); card(); }
    }
    drag = null;
  });
}
onPick = () => { paint(); wake(); };

/* ---------- everything in the scene follows the step and its clock ---------- */
const clamp = v => Math.min(1, Math.max(0, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (a, b) => ease((T - a) / (b - a));
const live = { cut: 0, cope: 0, fit: 0, weld: 0, bolts: 0, lines: 0, rgb: new THREE.Color('#a9b3bf') };
const RAW = new THREE.Color('#a9b3bf'), goal = new THREE.Color();
const glide = (k, to, dt, sp = 1.6) => { const d = to - live[k]; live[k] = still ? to : Math.abs(d) < .002 ? to : live[k] + Math.sign(d) * Math.min(Math.abs(d), dt * sp); return live[k] !== to; };
const pos = V3(), tip = V3(), foot = V3(), tmp = V3(), dirv = V3();
const bed = () => V3(truck.position.x + .7, 1.31, truck.position.z);
const TR0 = V3(43.5, 0, 4), TR1 = V3(HX + 1.5, 0, 4);
const eye = { at: V3(-11, 1, 0), dir: V3(.4, .3, 1).normalize(), d: 20 }, want = { at: V3(), dir: V3(), span: 5, tall: 3 };
let snap = true;
function shot() {
  const s = step, small = W < 1001;
  if (s === 0) { want.at.set(-11.15, 1.0, -.3); want.dir.set(.5, .36, 1); want.span = 5; want.tall = 3; }
  else if (s < 5) { want.at.set(X[s] - 1.05 + (s === 1 ? .7 : 0), 1.0, 0); want.dir.set(s === 1 ? .55 : .62, .4, 1); want.span = small ? 3.3 : 4.3; want.tall = 2.7; }
  else if (s === 5) {
    if (T < 3.4) { want.at.set(truck.position.x + .5, 1.6, 3); want.dir.set(.42, .36, 1); want.span = 15; want.tall = 7; }
    else { want.at.set(HX + 4.2, 4.6, HZ + 13); want.dir.set(-.34, .22, 1); want.span = small ? 19 : 21; want.tall = 14; }
  } else { want.at.set(42, 0, -2); want.dir.set(-.5, .5, 1); want.span = 128; want.tall = 46; }
}
function put(o, a, b, r = 1) { dirv.copy(b).sub(a); const len = dirv.length(); o.position.copy(a).addScaledVector(dirv, .5); o.scale.set(r, len, r); o.quaternion.setFromUnitVectors(UPV, dirv.normalize()); }
let W = 1, HH = 1;
function draw3(dt) {
  const s = step; let busy = false;
  /* how far each job is */
  const w1 = s > 1 ? 1 : s === 1 ? Math.max(done[1] ? 1 : 0, seg(1.0, 2.7)) : 0, w2 = s > 2 ? 1 : s === 2 ? Math.max(done[2] ? 1 : 0, seg(1.3, 2.9)) : 0;
  const w3 = s > 3 ? 1 : s === 3 ? Math.max(done[3] ? 1 : 0, seg(1.3, 2.8)) : 0, w4 = s > 4 ? 1 : s === 4 ? Math.max(done[4] ? 1 : 0, seg(1.3, 3.6)) : 0;
  busy = [glide('cut', w1, dt), glide('cope', w2, dt), glide('fit', w3, dt), glide('weld', w4, dt), glide('bolts', s > 5 || s === 5 && (T > 6.6 || done[5]) ? 1 : 0, dt, 2.4), glide('lines', s === 6 ? seg(1.2, 3.8) : 0, dt, 1.5)].some(Boolean);
  /* colour: raw, in the shop, painted, shipped, erected */
  const c = s === 0 || s === 1 && !done[1] ? -1 : s < 5 ? 0 : s === 5 ? done[5] ? 3 : T > 1.5 ? 2 : T > .35 ? 1 : 0 : 3;
  goal.copy(c < 0 ? RAW : TINT[c]); if (still) live.rgb.copy(goal); else live.rgb.lerp(goal, Math.min(1, dt * 5)); steel.color.copy(live.rgb);
  steel.metalness = c < 0 ? .35 : .2;
  /* saw */
  const down = live.cut < 1 ? Math.min(1, live.cut * 1.15) : 0;
  saw.position.set(0, s <= 1 ? REST + .62 - down * .6 : REST + .62, 0);
  rest.position.set((s === 1 ? ease((live.cut - .9) * 10) : s > 1 ? 1 : 0) * .28 + .004, REST, 0);
  /* where the beam is */
  let hang = 0, load = 0;
  if (s < 2) pos.set(X[s], REST, 0);
  else if (s < 5) { const k = seg(0, 1.15); pos.set(X[s - 1] + (X[s] - X[s - 1]) * k, REST + Math.sin(Math.PI * k) * .75, 0); hang = Math.sin(Math.PI * k); }
  truck.position.lerpVectors(TR0, TR1, s === 5 ? ease((T - 1.0) / 2.3) : s === 6 ? 1 : 0);
  if (s === 5) {
    const a = seg(0, .95), up = seg(3.6, 6.3), b = bed(), end = tmp.set(b.x + L / 2, b.y, b.z);
    if (T < 1) pos.set(X[4] + (end.x - X[4]) * a, REST + (end.y - REST) * a + Math.sin(Math.PI * a) * .9, end.z * a);
    else if (T < 3.6 && !done[5]) pos.copy(end);
    else { const k = done[5] ? 1 : up, q = ease(k * 1.5), z = ease(k * 1.9 - .9); pos.set(end.x + (SPOT.x - end.x) * q, end.y + (SPOT.y - end.y) * q + Math.sin(Math.PI * clamp(k)) * 1.9, end.z + (SPOT.z - end.z) * z); load = k < 1 ? 1 : 0; }
    if (s === 5 && T < 1) hang = Math.sin(Math.PI * a);
  } else if (s === 6) pos.copy(SPOT);
  beam.position.copy(pos);
  /* notches, plates, seams, bolts */
  chips.forEach((g, k) => { const f = clamp((live.cope - .62) / .38); g.position.set(g.userData.x + (k ? .1 : -.1) * f, -1.17 * f * f, .06 * f); g.rotation.set(f * .8, 0, (k ? -1 : 1) * f * 1.3); g.visible = live.cope < 1 || s === 2; });
  plates.forEach(g => { const f = 1 - ease(live.fit); g.position.set(g.userData.x + g.userData.s * f * .62, f * .16, f * .1); g.rotation.y = f * .7 * g.userData.s; g.visible = s >= 3; g.userData.bolts.forEach(b => { b.visible = live.bolts > 0; b.scale.setScalar(Math.max(.01, live.bolts)); }); });
  seams.forEach(q => { const v = clamp(live.weld * 1.9), f = clamp(live.weld * 1.9 - .9), n = (B - TW) / 2; q.v.visible = v > 0 && s < 5; q.f.visible = f > 0 && s < 5; q.v.scale.y = Math.max(.001, q.h * v); q.v.position.y = q.from + q.h - q.h * v / 2; q.f.scale.y = Math.max(.001, n * f); q.f.position.z = q.z * (TW / 2 + n * f / 2); });
  torch.visible = s === 2 || s === 4;
  if (s === 2) { const k = clamp(live.cope / .62), a = k < .4 ? tmp.set(-N, H - D * (k / .4), .03) : tmp.set(-N + N * (k - .4) / .6, H - D, .03); a.add(pos); put(torch, a, dirv.clone().set(a.x - .06, a.y + .2, a.z + .27)); torch.scale.set(1, .34 / .34, 1); }
  if (s === 4) { const k = clamp(live.weld * 1.9), a = tmp.set(-.02, TF + (H - D - TF) * (1 - k), .02).add(pos); put(torch, a, dirv.clone().set(a.x - .16, a.y + .14, a.z + .26)); torch.scale.set(1, 1, 1); }
  /* the overhead hoist in the shop, the mobile crane on site */
  const mid = tmp.copy(pos); mid.x -= L / 2; mid.y += H; const top = V3(mid.x, mid.y + (load ? 1.7 : 1.25), mid.z), lifted = hang > .02 || load > 0;
  slings.forEach((o, k) => { o.visible = lifted; if (lifted) put(o, V3(mid.x + (k ? 1.5 : -1.5), mid.y, mid.z), top); }); hook.visible = rope.visible = true;
  if (!lifted) top.set(s >= 5 ? HX + 3 : pos.x - L / 2, s >= 5 ? 9.2 : 4.6, s >= 5 ? 1.5 : 0);
  foot.set(crane.position.x - 1.2, 2.6, crane.position.z); tip.set(s >= 5 ? THREE.MathUtils.clamp(top.x, HX - 2, HX + 6) : HX + 3, 16.5, s >= 5 ? top.z : 1.5);
  hook.position.copy(top); put(rope, top, s >= 5 && T > 1 || s === 6 ? tip : V3(top.x, 5.1, top.z));
  dirv.copy(tip).sub(foot); upper.rotation.y = Math.atan2(dirv.z, -dirv.x);
  boom.forEach((o, k) => put(o, foot.clone().lerp(tip, k * .3), foot.clone().lerp(tip, .42 + k * .29)));
  /* a thumb on the button */
  const tapAt = STEPS[s].tap, nod = Math.max(0, 1 - Math.abs(T - tapAt) / .22);
  [men.kemal, men.kemal, men.cem, men.murat, men.ibrahim, men.osman, men.boss].forEach((m, k) => { if (k === s) m.arm.rotation.set(-.1 - nod * .12, nod * .3, 0); });
  if (s === 0) { men.kemal.g.position.set(-10.75, 0, .5); men.kemal.g.rotation.y = -2.3; } else { men.kemal.g.position.set(-.95, 0, 1.35); men.kemal.g.rotation.y = 2.75; }
  lines.forEach((o, k) => o.geometry.setDrawRange(0, Math.floor(clamp(live.lines * 1.6 - k * .1) * 90) * 48));
  /* camera */
  shot(); want.dir.normalize();
  const small = W < 1001, fw = small ? W * .92 : W * .5, fh = small ? HH * .92 : HH * .62, t = 2 * Math.tan(12 * Math.PI / 180), wide = s === 6 && !small;
  const dist = Math.max(want.span * HH / ((wide ? W * .72 : fw) * t), want.tall * HH / (fh * t));
  const k = snap || still ? 1 : 1 - Math.exp(-dt * (s === 5 && T > 1 && T < 3.4 ? 5 : 3.1)); snap = false;
  const gap = eye.at.distanceTo(want.at) / dist + Math.abs(Math.log(eye.d / dist)) + eye.dir.distanceTo(want.dir);
  eye.at.lerp(want.at, k); eye.dir.lerp(want.dir, k).normalize(); eye.d *= Math.pow(dist / eye.d, k);
  camera.position.copy(eye.at).addScaledVector(eye.dir, eye.d); camera.lookAt(eye.at); camera.aspect = W / HH;
  off.x += ((small ? .5 : wide ? .385 : .27) - off.x) * k; off.y += ((small ? .47 : wide ? .67 : s === 5 ? .64 : .6) - off.y) * k;
  camera.setViewOffset(W, HH, -(off.x - .5) * W, -(off.y - .5) * HH, W, HH);
  /* the light goes with the camera, so shadows stay sharp close up */
  const r = Math.min(80, eye.d * .34 + 3); key.target.position.copy(eye.at); key.position.copy(eye.at).add(V3(-.42, .8, .52).multiplyScalar(r * 2.2));
  const sc = key.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = .5; sc.far = r * 5; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  if (step === 5 || step === 6) { if (drawPad(dt)) busy = true; }
  return busy || gap > .004;
}
const off = { x: .27, y: .6 };
function fit() { W = view.clientWidth; HH = view.clientHeight; if (!W || !HH) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (W * HH)))); renderer.setSize(W, HH, false); wake(); }
view.append(renderer.domElement); new ResizeObserver(fit).observe(view); fit();
// compiled and drawn once before the section comes into sight, so scrolling to it does not stop
await breathe();
await renderer.compileAsync(scene, camera).catch(() => { /* then the first frame compiles */ });
draw = draw3; on3d = () => { paint(); wake(); }; paint(); if (W && HH) draw3(0);
root.classList.add('ready'); wake();
r2.compileAsync(s2, c2).catch(() => { /* then its first frame compiles */ });
}
const near = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; near.disconnect(); build().catch(err => { root.classList.add('flat'); console.warn(err); }); }, { rootMargin: '900px 0px' });
near.observe(root);
})();
