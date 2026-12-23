// =========================================================
// A4 SHEET, PDF DOWNLOAD AND PRINT
// Muhammed Sultan CV (TR / EN / AR)
// =========================================================

function showCvToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window._cvToastTimer);
    window._cvToastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

function getPdfPhotoSrc() {
    const liveImg = document.getElementById('cv-photo');
    if (liveImg && liveImg.complete && liveImg.naturalWidth > 0) {
        try {
            const canvas = document.createElement('canvas');
            const tw = 660;
            const th = 820;
            canvas.width = tw;
            canvas.height = th;
            const scale = Math.max(tw / liveImg.naturalWidth, th / liveImg.naturalHeight);
            const sw = tw / scale;
            const sh = th / scale;
            const sx = (liveImg.naturalWidth - sw) / 2;
            const sy = 0;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(liveImg, sx, sy, sw, sh, 0, 0, tw, th);
            return canvas.toDataURL('image/png');
        } catch (err) {
            // file:// origin taints canvas; fall back to embedded base64
        }
    }
    if (window.cvPhotoDataUri) return window.cvPhotoDataUri;
    return '../assets/images/profile/muhammed-sultan.jpeg';
}

// Isolate Latin/English runs inside RTL text so html2canvas renders word order cleanly without overlapping
function isolateLtrForPdf(html, isRtl) {
    if (!isRtl || html === null || html === undefined) return html;
    if (!/[\u0600-\u06FF]/.test(html)) return `<span dir="ltr" style="display:inline-block;">${html}</span>`; // C#, C++
    const latinRunRegex = /(\([A-Za-z\u00C0-\u024F][^()\u0600-\u06FF]*[A-Za-z0-9\u00C0-\u024F)]\)|[A-Za-z\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F.,&'’+\-/\s]*[A-Za-z0-9\u00C0-\u024F]|[A-Za-z\u00C0-\u024F])/g;
    return String(html).split(/(<[^>]+>)/g).map(part => {
        if (part.startsWith('<')) return part;
        // Every Arabic word gets its own span: html2canvas draws a word together with the space
        // after it, which lands on the wrong side in RTL and glues words together.
        return part.split(latinRunRegex).map((run, i) => i % 2
            ? `<span dir="ltr" style="display:inline-block; unicode-bidi:isolate;">${run.trim()}</span>`
            : run.replace(/\S+/g, word => `<span>${word}</span>`)
        ).join('');
    }).join('');
}

function getStructuredCvData(lang) {
    const dict = (window.cvI18n && window.cvI18n[lang]) ? window.cvI18n[lang] : (window.cvI18n ? window.cvI18n.tr : {});
    const isRtl = lang === 'ar';

    return {
        lang,
        dir: isRtl ? 'rtl' : 'ltr',
        name: dict.name || 'Muhammed Sultan',
        role: dict.role || 'Endüstri Mühendisi',
        bio: dict.bio || '',
        email: 'msultan@galahat.com',
        secondaryEmail: 'msultan5974@gmail.com',
        webUrl: 'https://galahatdev-debug.github.io/',
        webLabel: 'galahatdev-debug.github.io',
        ui: {
            personalInfo: dict.personal_info || 'Kişisel Bilgiler',
            skillsTitle: dict.skills_title || 'Beceriler & Yazılımlar',
            langTitle: dict.lang_title || 'Diller',
            interestsTitle: dict.interests_title || 'İlgi Alanları',
            expTitle: dict.exp_title || 'İş Deneyimi',
            projTitle: dict.proj_title || 'Projeler & Uygulamalar',
            eduTitle: dict.edu_title || 'Eğitim',
            generatingPdf: dict.generating_pdf || 'PDF Hazırlanıyor...',
            pdfReady: dict.pdf_ready || 'Muhammed_Sultan_CV.pdf indirildi!',
            pdfBtn: dict.pdf_btn || 'PDF İndir'
        },
        personal: [
            { label: dict.dob_label || 'Doğum Tarihi', value: '24-05-2002', ltr: true },
            { label: dict.pob_label || 'Doğum Yeri', value: 'HAMA', ltr: true },
            { label: dict.gender_label || 'Cinsiyet', value: dict.gender_val || 'Erkek' },
            { label: dict.marital_label || 'Medeni Durum', value: dict.marital_val || 'Bekar' },
            { label: dict.license_label || 'Sürücü Ehliyeti', value: 'B', ltr: true }
        ],
        skillGroups: [
            {
                category: dict.skill_data || 'Veri & Analiz',
                items: [
                    { name: 'Excel', level: 5 },
                    { name: 'Minitab', level: 3 },
                    { name: 'MATLAB', level: 3 }
                ]
            },
            {
                category: dict.skill_eng || 'Mühendislik & Tasarım',
                items: [
                    { name: 'Tekla Structures', level: 5 },
                    { name: 'AutoCAD', level: 5 },
                    { name: 'SolidWorks', level: 2 }
                ]
            },
            {
                category: dict.skill_soft || 'Yazılım & Geliştirme',
                items: [
                    { name: 'C#', level: 5 },
                    { name: 'Android Studio', level: 4 },
                    { name: 'C++', level: 3 },
                    { name: dict.skill_robotics || 'Robotik', level: 3 },
                    { name: 'Python', level: 2 }
                ]
            },
            {
                category: dict.skill_creative || 'Tasarım & Ofis',
                items: [
                    { name: 'PowerPoint', level: 5 },
                    { name: 'Word', level: 4 },
                    { name: 'Photoshop', level: 3 },
                    { name: 'Clip Studio', level: 3 },
                    { name: 'Blender', level: 3 }
                ]
            }
        ],
        languages: [
            { name: dict.lang_tr || 'Türkçe', levelText: dict.lang_tr_level },
            { name: dict.lang_ar || 'Arapça', levelText: dict.lang_ar_level },
            { name: dict.lang_en || 'İngilizce', levelText: dict.lang_en_level }
        ],
        interests: [
            { label: dict.int_1 || 'Seramik kursu' },
            { label: dict.int_2 || 'Müzik dinleme' },
            { label: dict.int_3 || 'Bitki ekmek' },
            { label: dict.int_4 || 'Yazılım geliştirmek' }
        ],
        experience: [
            {
                role: dict.exp1_role,
                period: dict.exp1_date,
                company: dict.exp1_company,
                bullets: [dict.exp1_b1, dict.exp1_b2, dict.exp1_b3]
            },
            {
                role: dict.exp2_role,
                period: dict.exp2_date,
                company: dict.exp2_company,
                bullets: [dict.exp2_b1, dict.exp2_b2],
                link: {
                    url: 'https://drive.google.com/file/d/10fHQ2x7F9hndjWoSjpTipSK_N8kPats6/view?usp=drivesdk',
                    text: dict.contact_portfolio
                }
            },
            {
                role: dict.exp3_role,
                period: dict.exp3_date,
                company: dict.exp3_company,
                bullets: [dict.exp3_b1]
            },
            {
                role: dict.exp4_role,
                period: dict.exp4_date,
                company: dict.exp3_company,
                bullets: [dict.exp4_b1]
            }
        ],
        projects: [
            {
                title: dict.proj_tli_role,
                organization: dict.proj1_date,
                subtitle: dict.proj_tli_company,
                bullets: [dict.proj_tli_b1, dict.proj_tli_b2],
                link: {
                    url: 'https://galahatdev-debug.github.io/tli-steel-inspector/index.html',
                    text: dict.proj1_link
                }
            },
            {
                title: dict.proj_qr_role,
                organization: dict.proj1_date,
                subtitle: dict.proj_qr_company,
                bullets: [dict.proj_qr_b1, dict.proj_qr_b2],
                link: {
                    url: 'https://galahatdev-debug.github.io/qr-sms-forwarder/index.html',
                    text: dict.proj1_link
                }
            },
            {
                title: dict.proj1_role,
                organization: dict.proj1_date,
                subtitle: dict.proj1_company,
                bullets: [dict.proj1_b1, dict.proj1_b2],
                link: {
                    url: 'https://galahatdev-debug.github.io/my-alarm/index.html',
                    text: dict.proj1_link
                }
            }
        ],
        education: [
            {
                degree: dict.edu1_role,
                period: dict.edu1_date,
                institution: dict.edu1_company,
                bullets: [dict.edu1_b1]
            },
            {
                degree: dict.edu2_role,
                period: dict.edu2_date,
                institution: dict.edu2_company,
                bullets: [dict.edu2_b1]
            }
        ]
    };
}

// The A4 sheet: one page, black on white, same order as the CV page.
// Inline styles only, because html2canvas has to read them.
function buildA4CVHTML(data, photoSrc) {
    const isRtl = data.dir === 'rtl';
    const t = (val) => isolateLtrForPdf(val, isRtl);
    const ink = '#12161d', soft = '#4c5563', line = '#c9ced6';
    const start = isRtl ? 'right' : 'left', end = isRtl ? 'left' : 'right';
    const display = isRtl ? 'font-weight:700;' : 'font-weight:700; letter-spacing:-0.2px;';

    const heading = (title) => `
        <div style="font-size:11.5pt; line-height:1.3; ${display} padding-bottom:1.4mm; margin-bottom:2.6mm; border-bottom:1px solid ${ink};">${t(title)}</div>`;

    const link = (item) => item ? `
        <div style="margin-top:1mm;"><a href="${item.url}" style="display:inline-block; color:${ink}; font-weight:600; text-decoration:none; border-bottom:1px solid ${ink}; line-height:1.4;">${t(item.text)}</a></div>` : '';

    const points = (bullets) => bullets.filter(Boolean).map(b => `
                <div style="position:relative; padding-${start}:3.6mm; margin-bottom:0.7mm;">
                    <span style="position:absolute; ${start}:0; top:5.6px; width:6px; height:1px; background:${ink};"></span>${t(b)}
                </div>`).join('');

    const entry = (title, when, where, bullets, item, last) => `
        <div style="margin-bottom:${last ? '0' : '2.3mm'};">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:10px;">
                <span style="font-size:10pt; font-weight:700; line-height:1.3;">${t(title)}</span>
                <span style="flex-shrink:0; white-space:nowrap; font-weight:600;">${t(when)}</span>
            </div>
            <div style="color:${soft}; margin-bottom:1mm;">${t(where)}</div>
            ${points(bullets)}
            ${link(item)}
        </div>`;

    // Projects take fewer lines: the name is the link, and what it is stands beside it.
    const project = (p, last) => `
        <div style="margin-bottom:${last ? '0' : '2.3mm'};">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:10px; margin-bottom:1mm;">
                <div style="white-space:nowrap;"><a href="${p.link.url}" style="display:inline-block; color:${ink}; font-size:10pt; font-weight:700; line-height:1.3; text-decoration:none; border-bottom:1px solid ${ink};">${t(p.title)}</a><span style="display:inline-block; margin-${start}:2.4mm; color:${soft};">${t(p.subtitle)}</span></div>
                <span style="flex-shrink:0; white-space:nowrap; font-weight:600;">${t(p.organization)}</span>
            </div>
            ${points(p.bullets)}
        </div>`;

    const level = (n) => `<span style="display:inline-flex; gap:1.6px; flex-shrink:0;">${[1, 2, 3, 4, 5].map(i =>
        `<span style="display:inline-block; width:10px; height:3.4px; background:${i <= n ? ink : line};"></span>`).join('')}</span>`;

    const skills = data.skillGroups.map((g, i) => `
        <div style="margin-bottom:${i < data.skillGroups.length - 1 ? '3.4mm' : '0'};">
            <div style="font-weight:700; margin-bottom:0.8mm;">${t(g.category)}</div>
            ${[...g.items].sort((a, b) => b.level - a.level).map(s => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:0.45mm 0;"><span>${t(s.name)}</span>${level(s.level)}</div>`).join('')}
        </div>`).join('');

    const pair = (a, b) => `<div style="display:flex; justify-content:space-between; gap:8px; padding:0.45mm 0;"><span style="font-weight:600;">${t(a)}</span><span style="color:${soft};">${t(b)}</span></div>`;
    const contact = (href, label, ltr) => `<a href="${href}" ${ltr ? 'dir="ltr"' : ''} style="color:${ink}; font-weight:600; text-decoration:none; white-space:nowrap;">${label}</a>`;

    return `
        <div class="a4-sheet" dir="${data.dir}">
            <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:10mm; flex-shrink:0;">
                <div style="flex:1; min-width:0; padding-bottom:4mm;">
                    <div style="font-size:30pt; line-height:${isRtl ? '1.35' : '1.05'}; ${isRtl ? 'font-weight:700;' : 'font-weight:700; letter-spacing:-0.8px;'}">${t(data.name)}</div>
                    <div style="font-size:12pt; font-weight:600; margin-top:1.6mm;">${t(data.role)}</div>
                    <div style="font-size:9pt; margin-top:2mm;">${t(data.bio)}</div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.8mm 6mm; margin-top:3mm;">
                        ${contact(`mailto:${data.email}`, data.email, true)}
                        ${contact(`mailto:${data.secondaryEmail}`, data.secondaryEmail, true)}
                        ${contact(data.webUrl, data.webLabel, true)}
                    </div>
                </div>
                <img src="${photoSrc}" alt="" style="display:block; width:33mm; height:41mm; object-fit:cover; object-position:top; flex-shrink:0;">
            </div>

            <div style="display:flex; border-top:1.5px solid ${ink}; border-bottom:1.5px solid ${ink}; flex-shrink:0;">
                ${data.personal.map((p, i) => `
                    <div style="flex:1; padding:1.7mm 3mm 1.9mm; ${i ? `border-${start}:1px solid ${line};` : `padding-${start}:0;`}">
                        <div style="font-size:7.4pt; color:${soft};">${t(p.label)}</div>
                        <div style="font-weight:700; text-align:${start};" ${p.ltr ? 'dir="ltr"' : ''}>${p.ltr ? p.value : t(p.value)}</div>
                    </div>`).join('')}
            </div>

            <div style="flex:1; min-height:0; display:flex; gap:9mm; padding-top:5mm;">
                <div style="width:51mm; flex-shrink:0; display:flex; flex-direction:column; justify-content:space-between;">
                    <div>${heading(data.ui.skillsTitle)}${skills}</div>
                    <div>${heading(data.ui.langTitle)}${data.languages.map(l => pair(l.name, l.levelText)).join('')}</div>
                    <div>${heading(data.ui.interestsTitle)}${data.interests.map(i => `<div style="padding:0.45mm 0;">${t(i.label)}</div>`).join('')}</div>
                </div>
                <div style="flex:1; min-width:0; display:flex; flex-direction:column; justify-content:space-between;">
                    <div>${heading(data.ui.expTitle)}${data.experience.map((e, i, a) => entry(e.role, e.period, e.company, e.bullets, e.link, i === a.length - 1)).join('')}</div>
                    <div>${heading(data.ui.projTitle)}${data.projects.map((p, i, a) => project(p, i === a.length - 1)).join('')}</div>
                    <div>${heading(data.ui.eduTitle)}${data.education.map((e, i, a) => entry(e.degree, e.period, e.institution, e.bullets, null, i === a.length - 1)).join('')}</div>
                </div>
            </div>
        </div>
    `;
}

// =========================================================
// PRINT ENGINE (Prints the Exact A4 Executive CV Sheet!)
// =========================================================
function mountPrintSheet() {
    const lang = window.currentLang || document.documentElement.lang || 'tr';
    const data = getStructuredCvData(lang);
    const photoSrc = getPdfPhotoSrc();

    let printRoot = document.getElementById('a4-print-root');
    if (!printRoot) {
        printRoot = document.createElement('div');
        printRoot.id = 'a4-print-root';
        document.body.appendChild(printRoot);
    }
    printRoot.innerHTML = buildA4CVHTML(data, photoSrc);
    return printRoot;
}

function clearPrintSheet() {
    const printRoot = document.getElementById('a4-print-root');
    if (printRoot) printRoot.remove();
}

async function printCV() {
    mountPrintSheet();
    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }
    await new Promise(resolve => setTimeout(resolve, 120));
    window.print();
}

// Also hook browser Ctrl+P so pressing Ctrl+P prints the A4 sheet, not the web page
window.addEventListener('beforeprint', () => {
    if (!document.getElementById('a4-print-root')) {
        mountPrintSheet();
    }
});

window.addEventListener('afterprint', () => {
    clearPrintSheet();
});

// =========================================================
// DIRECT HIGH-DPI A4 PDF DOWNLOADER
// =========================================================
async function downloadPDF() {
    const lang = window.currentLang || document.documentElement.lang || 'tr';
    const data = getStructuredCvData(lang);
    const topBtn = document.getElementById('btn-download-pdf');
    const footerBtn = document.getElementById('btn-download-pdf-footer');
    const topBtnText = document.getElementById('ui-pdf-btn-text');

    if (typeof html2pdf === 'undefined') {
        printCV();
        return;
    }

    if (topBtn) topBtn.disabled = true;
    if (footerBtn) footerBtn.disabled = true;
    if (topBtnText) topBtnText.textContent = data.ui.generatingPdf;

    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;

    const overlay = document.createElement('div');
    overlay.id = 'pdf-loading-overlay';
    overlay.textContent = data.ui.generatingPdf;
    document.body.appendChild(overlay);

    window.scrollTo(0, 0);

    const photoSrc = getPdfPhotoSrc();
    const wrapper = document.createElement('div');
    wrapper.id = 'a4-pdf-wrapper';
    wrapper.innerHTML = buildA4CVHTML(data, photoSrc);
    document.body.appendChild(wrapper);

    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }
    await new Promise(resolve => setTimeout(resolve, 200));

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const renderScale = isIOS ? 3 : 4;

    const sheet = wrapper.querySelector('.a4-sheet');
    const opt = {
        margin: 0,
        filename: 'Muhammed_Sultan_CV.pdf',
        image: { type: 'png' },
        enableLinks: true,
        html2canvas: {
            scale: renderScale,
            useCORS: true,
            backgroundColor: '#ffffff',
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
            width: sheet.offsetWidth,
            height: sheet.offsetHeight,
            windowWidth: sheet.offsetWidth,
            windowHeight: sheet.offsetHeight,
            ignoreElements: (el) => el.id === 'pdf-loading-overlay'
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }
    };

    // Patch Canvas fillText for crisp Arabic RTL rendering in html2canvas
    let origFillText = null;
    if (data.dir === 'rtl' && typeof CanvasRenderingContext2D !== 'undefined') {
        origFillText = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
            const hasArabic = typeof text === 'string' && /[\u0600-\u06FF]/.test(text);
            if (hasArabic && 'direction' in this) {
                const prevDir = this.direction;
                const prevAlign = this.textAlign;
                this.direction = 'rtl';
                if (prevAlign === 'start' || !prevAlign) {
                    this.textAlign = 'left';
                }
                try {
                    return maxWidth !== undefined
                        ? origFillText.call(this, text, x, y, maxWidth)
                        : origFillText.call(this, text, x, y);
                } finally {
                    this.direction = prevDir;
                    this.textAlign = prevAlign;
                }
            }
            return maxWidth !== undefined
                ? origFillText.call(this, text, x, y, maxWidth)
                : origFillText.call(this, text, x, y);
        };
    }

    const cleanup = () => {
        if (origFillText && typeof CanvasRenderingContext2D !== 'undefined') {
            CanvasRenderingContext2D.prototype.fillText = origFillText;
            origFillText = null;
        }
        if (wrapper.parentNode) wrapper.remove();
        if (overlay.parentNode) overlay.remove();
        window.scrollTo(prevScrollX, prevScrollY);
        if (topBtn) topBtn.disabled = false;
        if (footerBtn) footerBtn.disabled = false;
        if (topBtnText) topBtnText.textContent = data.ui.pdfBtn;
    };

    try {
        await html2pdf().set(opt).from(sheet).save();
        cleanup();
        showCvToast(data.ui.pdfReady);
    } catch (err) {
        console.error('PDF export error:', err);
        cleanup();
        printCV();
    }
}
