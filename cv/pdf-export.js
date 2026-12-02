// =========================================================
// EXECUTIVE A4 PDF TEMPLATE, HIGH-DPI DOWNLOADER & PRINT ENGINE
// Muhammed Sultan CV (TR / EN / AR)
// =========================================================

function showCvToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    const textEl = document.getElementById('toast-text');
    if (textEl) textEl.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
    clearTimeout(window._cvToastTimer);
    window._cvToastTimer = setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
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
    const latinRunRegex = /(\([A-Za-z\u00C0-\u024F][^()\u0600-\u06FF]*[A-Za-z0-9\u00C0-\u024F)]\)|[A-Za-z\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F.,&'’+\-/\s]*[A-Za-z0-9\u00C0-\u024F]|[A-Za-z\u00C0-\u024F])/g;
    return String(html).split(/(<[^>]+>)/g).map(part => {
        if (part.startsWith('<')) return part;
        return part.replace(latinRunRegex, match => {
            const trimmed = match.trim();
            if (!trimmed) return match;
            const start = match.indexOf(trimmed);
            const lead = match.slice(0, start);
            const trail = match.slice(start + trimmed.length);
            return `${lead}<span dir="ltr" style="display:inline-block; unicode-bidi:isolate;">${trimmed}</span>${trail}`;
        });
    }).join('');
}

function getStructuredCvData(lang) {
    const dict = (window.cvI18n && window.cvI18n[lang]) ? window.cvI18n[lang] : (window.cvI18n ? window.cvI18n.tr : {});
    const isRtl = lang === 'ar';

    return {
        lang,
        dir: isRtl ? 'rtl' : 'ltr',
        name: isRtl ? 'محمد سلطان' : 'Muhammed Sultan',
        role: dict.role || 'Endüstri Mühendisi',
        bio: dict.bio || '',
        email: 'msultan@galahat.com',
        secondaryEmail: 'msultan5974@gmail.com',
        webUrl: 'https://galahatdev-debug.github.io/',
        webLabel: 'galahatdev-debug.github.io',
        portfolioUrl: 'https://drive.google.com/file/d/10fHQ2x7F9hndjWoSjpTipSK_N8kPats6/view?usp=drivesdk',
        portfolioShort: lang === 'tr' ? 'Çizim & Modelleme Portfolyosu' : (lang === 'ar' ? 'معرض الرسم والنمذجة' : 'Drawing & Modeling Portfolio'),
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
            pdfBtn: dict.pdf_btn || 'PDF İndir',
            pageLabel: lang === 'tr' ? 'Sayfa 1 / 1' : (lang === 'ar' ? 'صفحة 1 / 1' : 'Page 1 of 1')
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
                color: '#262626',
                bg: '#ebebeb',
                items: [
                    { name: 'Excel', level: 5 },
                    { name: 'Minitab', level: 3 },
                    { name: 'MATLAB', level: 3 }
                ]
            },
            {
                category: dict.skill_eng || 'Mühendislik & Tasarım',
                color: '#262626',
                bg: '#ebebeb',
                items: [
                    { name: 'Tekla Structures', level: 5 },
                    { name: 'AutoCAD', level: 5 },
                    { name: 'SolidWorks', level: 2 }
                ]
            },
            {
                category: dict.skill_soft || 'Yazılım & Geliştirme',
                color: '#262626',
                bg: '#ebebeb',
                items: [
                    { name: 'C#', level: 5 },
                    { name: 'Android Studio', level: 4 },
                    { name: 'C++', level: 3 },
                    { name: lang === 'en' ? 'Robotics' : (lang === 'ar' ? 'الروبوتات' : 'Robotik'), level: 3 },
                    { name: 'Python', level: 2 }
                ]
            },
            {
                category: dict.skill_creative || 'Tasarım & Ofis',
                color: '#262626',
                bg: '#ebebeb',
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
            { name: dict.lang_tr || 'Türkçe', levelText: lang === 'tr' ? 'Akıcı / Ana Dil' : (lang === 'ar' ? 'طلاقة' : 'Fluent'), pct: 100, color: '#262626' },
            { name: dict.lang_ar || 'Arapça', levelText: lang === 'tr' ? 'Ana Dil' : (lang === 'ar' ? 'اللغة الأم' : 'Native'), pct: 100, color: '#262626' },
            { name: dict.lang_en || 'İngilizce', levelText: lang === 'tr' ? 'Temel - Orta' : (lang === 'ar' ? 'أساسي - متوسط' : 'Basic - Interm.'), pct: 45, color: '#262626' }
        ],
        interests: [
            { label: dict.int_1 || 'Seramik kursu', color: '#1f1f1f', bg: '#ebebeb', border: '#cfcfcf' },
            { label: dict.int_2 || 'Müzik dinleme', color: '#1f1f1f', bg: '#ebebeb', border: '#cfcfcf' },
            { label: dict.int_3 || 'Bitki ekmek', color: '#1f1f1f', bg: '#ebebeb', border: '#cfcfcf' },
            { label: dict.int_4 || 'Yazılım geliştirmek', color: '#1f1f1f', bg: '#ebebeb', border: '#cfcfcf' }
        ],
        experience: [
            {
                role: dict.exp1_role,
                period: dict.exp1_date,
                company: dict.exp1_company,
                current: true,
                accent: '#181818',
                bullets: [dict.exp1_b1, dict.exp1_b2, dict.exp1_b3]
            },
            {
                role: dict.exp2_role,
                period: dict.exp2_date,
                company: dict.exp2_company,
                current: false,
                accent: '#555555',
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
                current: false,
                accent: '#555555',
                bullets: [dict.exp3_b1]
            },
            {
                role: dict.exp4_role,
                period: dict.exp4_date,
                company: dict.exp3_company,
                current: false,
                accent: '#555555',
                bullets: [dict.exp4_b1]
            }
        ],
        projects: [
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
                accent: '#181818',
                bullets: [dict.edu1_b1]
            },
            {
                degree: dict.edu2_role,
                period: dict.edu2_date,
                institution: dict.edu2_company,
                accent: '#555555',
                bullets: [dict.edu2_b1]
            }
        ]
    };
}

// Build Executive Full-Bleed Single-Page A4 HTML Template (210mm x 296mm)
function buildA4CVHTML(data, photoSrc) {
    const isRtl = data.dir === 'rtl';
    const t = (val) => isolateLtrForPdf(val, isRtl);

    const iconMail = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
    const iconMailSub = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#a3a3a3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
    const iconGlobe = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    const iconFolder = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;

    const renderDots = (score, activeColor = '#262626') => {
        let html = '<span style="display:inline-flex; gap:3px; align-items:center; flex-shrink:0;">';
        for (let i = 1; i <= 5; i++) {
            html += `<span style="width:6.2px; height:6.2px; border-radius:50%; display:inline-block; background:${i <= score ? activeColor : '#d4d4d4'};"></span>`;
        }
        html += '</span>';
        return html;
    };

    const renderMainSectionTitle = (title, accentColor = '#181818') => `
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:9px;">
            <span style="width:4px; height:15px; border-radius:3px; background:${accentColor}; display:inline-block; flex-shrink:0;"></span>
            <span style="font-size:${isRtl ? '10.2pt' : '9.8pt'}; font-weight:800; color:#111111; ${isRtl ? '' : 'text-transform:uppercase; letter-spacing:0.6px;'}">${t(title)}</span>
            <span style="flex:1; height:1.2px; background:linear-gradient(${isRtl ? 'to left' : 'to right'}, #bdbdbd, #ececec); display:block;"></span>
        </div>
    `;

    const renderSidebarTitle = (title, accentColor = '#262626') => `
        <div style="display:flex; align-items:center; gap:6px; margin-bottom:6px; padding-bottom:4px; border-bottom:1.5px solid #dcdcdc;">
            <span style="width:6px; height:6px; border-radius:50%; background:${accentColor}; display:inline-block; flex-shrink:0;"></span>
            <span style="font-size:${isRtl ? '8.8pt' : '8.3pt'}; font-weight:800; color:#111111; ${isRtl ? '' : 'text-transform:uppercase; letter-spacing:0.55px;'}">${t(title)}</span>
        </div>
    `;

    const renderBullets = (bullets, dotColor = '#333333') => `
        <div style="font-size:${isRtl ? '8.2pt' : '8.35pt'}; color:#2e2e2e; line-height:${isRtl ? '1.42' : '1.45'};">
            ${bullets.filter(Boolean).map(b => `
                <div style="display:flex; align-items:flex-start; gap:6px; margin-bottom:3px;">
                    <span style="color:${dotColor}; font-weight:900; font-size:9.5pt; line-height:1.15;">•</span>
                    <span style="flex:1;">${t(b)}</span>
                </div>
            `).join('')}
        </div>
    `;

    const personalRowsHtml = data.personal.map((p, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:baseline; gap:6px; padding:3.5px 0; ${idx < data.personal.length - 1 ? 'border-bottom:1px solid #e0e0e0;' : ''}">
            <span style="font-size:7.3pt; color:#555555; font-weight:600;">${t(p.label)}</span>
            <span ${p.ltr ? 'dir="ltr"' : ''} style="font-size:7.7pt; color:#111111; font-weight:700; text-align:${isRtl ? 'left' : 'right'};">${p.ltr ? p.value : t(p.value)}</span>
        </div>
    `).join('');

    const skillGroupsHtml = data.skillGroups.map((g, idx) => `
        <div style="${idx < data.skillGroups.length - 1 ? 'margin-bottom:7.5px;' : ''}">
            <div style="display:inline-block; font-size:7.1pt; font-weight:800; color:#1a1a1a; background:${g.bg}; border:1px solid #cfcfcf; padding:1.5px 6px; border-radius:4px; margin-bottom:4px;">${t(g.category)}</div>
            <div style="padding-${isRtl ? 'right' : 'left'}:2px;">
                ${[...g.items].sort((a, b) => b.level - a.level).map(s => `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; font-size:7.65pt; color:#222222; line-height:1.35; margin-bottom:2.6px;">
                        <span style="font-weight:600;">${t(s.name)}</span>
                        ${renderDots(s.level, g.color)}
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');

    const langsHtml = [...data.languages].sort((a, b) => b.pct - a.pct).map((l, idx) => `
        <div style="${idx < data.languages.length - 1 ? 'margin-bottom:6.5px;' : ''}">
            <div style="display:flex; justify-content:space-between; align-items:baseline; font-size:7.7pt; margin-bottom:3px;">
                <span style="font-weight:700; color:#111111;">${t(l.name)}</span>
                <span style="font-size:6.9pt; font-weight:600; color:#666666;">${t(l.levelText)}</span>
            </div>
            <div style="width:100%; height:4.5px; background:#dcdcdc; border-radius:99px; overflow:hidden;">
                <div style="width:${l.pct}%; height:100%; background:${l.color}; border-radius:99px;"></div>
            </div>
        </div>
    `).join('');

    const interestsHtml = data.interests.map(item => `
        <span style="display:inline-block; background:${item.bg}; border:1px solid ${item.border}; color:${item.color}; font-size:7.2pt; font-weight:700; padding:2.5px 7px; border-radius:5px;">${t(item.label)}</span>
    `).join('');

    const expHtml = data.experience.map((exp, idx) => `
        <div style="position:relative; padding-${isRtl ? 'right' : 'left'}:14px; padding-bottom:${idx < data.experience.length - 1 ? '11px' : '0'}; border-${isRtl ? 'right' : 'left'}:2px solid ${idx < data.experience.length - 1 ? '#dcdcdc' : 'transparent'};">
            <span style="position:absolute; ${isRtl ? 'right' : 'left'}:-6px; top:3px; width:10px; height:10px; border-radius:50%; background:${exp.current ? '#181818' : '#ffffff'}; border:2px solid ${exp.accent}; box-sizing:border-box;"></span>
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:1.5px;">
                <span style="font-size:${isRtl ? '9.1pt' : '9.4pt'}; font-weight:800; color:#111111; line-height:1.25;">${t(exp.role)}</span>
                <span style="font-size:7.3pt; font-weight:700; color:${exp.current ? '#111111' : '#404040'}; background:${exp.current ? '#e8e8e8' : '#f4f4f4'}; border:1px solid ${exp.current ? '#bdbdbd' : '#d4d4d4'}; padding:1.5px 7px; border-radius:99px; white-space:nowrap; flex-shrink:0;">${t(exp.period)}</span>
            </div>
            <div style="font-size:8.1pt; font-weight:700; color:#454545; margin-bottom:4px;">${t(exp.company)}</div>
            ${renderBullets(exp.bullets, '#333333')}
            ${exp.link ? `
                <div style="margin-top:5px;">
                    <a href="${exp.link.url}" style="display:inline-block; font-size:7.5pt; font-weight:700; color:#1f1f1f; text-decoration:none; background:#f2f2f2; border:1px solid #cccccc; padding:3px 9px; border-radius:5px; line-height:1.35;">&#8599;&nbsp; ${t(exp.link.text)}</a>
                </div>
            ` : ''}
        </div>
    `).join('');

    const projHtml = data.projects.map(proj => `
        <div style="background:#f7f7f7; border:1px solid #d8d8d8; border-${isRtl ? 'right' : 'left'}:3.5px solid #262626; border-radius:7px; padding:9px 11px;">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:2px;">
                <span style="font-size:${isRtl ? '9.2pt' : '9.5pt'}; font-weight:800; color:#111111;">${t(proj.title)}</span>
                <span style="font-size:7.3pt; font-weight:800; color:#222222; background:#eaeaea; border:1px solid #cccccc; padding:1.5px 7px; border-radius:99px; white-space:nowrap;">${t(proj.organization)}</span>
            </div>
            <div style="font-size:8pt; font-weight:700; color:#454545; margin-bottom:4px;">${t(proj.subtitle)}</div>
            ${renderBullets(proj.bullets, '#333333')}
            ${proj.link ? `
                <div style="margin-top:5px;">
                    <a href="${proj.link.url}" style="display:inline-block; font-size:7.5pt; font-weight:700; color:#1f1f1f; text-decoration:none; background:#eeeeee; border:1px solid #cccccc; padding:2.5px 9px; border-radius:5px; line-height:1.35;">&#8599;&nbsp; ${t(proj.link.text)}</a>
                </div>
            ` : ''}
        </div>
    `).join('');

    const eduHtml = data.education.map((edu, idx) => `
        <div style="position:relative; padding-${isRtl ? 'right' : 'left'}:14px; padding-bottom:${idx < data.education.length - 1 ? '10px' : '0'}; border-${isRtl ? 'right' : 'left'}:2px solid ${idx < data.education.length - 1 ? '#dcdcdc' : 'transparent'};">
            <span style="position:absolute; ${isRtl ? 'right' : 'left'}:-6px; top:3px; width:10px; height:10px; border-radius:50%; background:${idx === 0 ? '#181818' : '#ffffff'}; border:2px solid ${edu.accent}; box-sizing:border-box;"></span>
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:1.5px;">
                <span style="font-size:${isRtl ? '9pt' : '9.2pt'}; font-weight:800; color:#111111;">${t(edu.degree)}</span>
                <span style="font-size:7.3pt; font-weight:700; color:#333333; background:#ebebeb; border:1px solid #cccccc; padding:1.5px 7px; border-radius:99px; white-space:nowrap; flex-shrink:0;">${t(edu.period)}</span>
            </div>
            <div style="font-size:8.1pt; font-weight:700; color:#454545; margin-bottom:3.5px;">${t(edu.institution)}</div>
            ${renderBullets(edu.bullets, '#333333')}
        </div>
    `).join('');

    return `
        <div class="a4-sheet" dir="${data.dir}">
            <!-- ==================== TOP EXECUTIVE MONOCHROME BANNER ==================== -->
            <div class="a4-header">
                <div style="width:29mm; height:36mm; border-radius:8px; background:#181818; border:2.5px solid #999999; overflow:hidden; flex-shrink:0; box-shadow:0 4px 14px rgba(0,0,0,0.3);">
                    <img src="${photoSrc}" alt="${data.name}" style="display:block; width:29mm; height:36mm; object-fit:cover; object-position:top;">
                </div>

                <div style="flex:1; min-width:0;">
                    <div style="font-size:18pt; font-weight:800; color:#ffffff; line-height:1.12; letter-spacing:${isRtl ? '0' : '-0.3px'};">${t(data.name)}</div>
                    <div style="display:inline-block; margin:4px 0 6px 0; padding:2px 9px; border-radius:99px; background:rgba(255, 255, 255, 0.12); border:1px solid rgba(255, 255, 255, 0.32); font-size:8.6pt; font-weight:700; color:#f0f0f0;">
                        ${t(data.role)}
                    </div>
                    <div style="font-size:${isRtl ? '7.9pt' : '8pt'}; color:#cccccc; line-height:1.45;">
                        ${t(data.bio)}
                    </div>
                </div>

                <div style="background:rgba(0, 0, 0, 0.35); border:1px solid rgba(255, 255, 255, 0.2); padding:8px 10px; border-radius:8px; flex-shrink:0; display:flex; flex-direction:column; gap:5px; font-size:7.35pt; color:#e5e5e5; white-space:nowrap;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        ${iconMail}
                        <a href="mailto:${data.email}" dir="ltr" style="display:inline-block; color:#ffffff; font-weight:700; text-decoration:none;">${data.email}</a>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        ${iconMailSub}
                        <a href="mailto:${data.secondaryEmail}" dir="ltr" style="display:inline-block; color:#cccccc; font-weight:500; text-decoration:none;">${data.secondaryEmail}</a>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        ${iconGlobe}
                        <a href="${data.webUrl}" dir="ltr" style="display:inline-block; color:#f0f0f0; font-weight:600; text-decoration:none;">${data.webLabel}</a>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        ${iconFolder}
                        <a href="${data.portfolioUrl}" style="display:inline-block; color:#e5e5e5; font-weight:700; text-decoration:none;">${t(data.portfolioShort)} &#8599;</a>
                    </div>
                </div>
            </div>

            <!-- Accent Divider (Monochrome Grayscale) -->
            <div style="height:3.5px; width:100%; background:linear-gradient(90deg, #262626 0%, #666666 50%, #a3a3a3 100%); flex-shrink:0;"></div>

            <!-- ==================== TWO-COLUMN FULL-HEIGHT BODY ==================== -->
            <div style="flex:1; display:flex; flex-direction:row; width:100%; min-height:0;">
                <!-- Left Neutral Gray Sidebar (33%) -->
                <div style="width:69mm; flex-shrink:0; background:#f6f6f6; border-${isRtl ? 'left' : 'right'}:1px solid #dddddd; padding:7.5mm 6.5mm 6.5mm 8mm; box-sizing:border-box; display:flex; flex-direction:column; justify-content:space-between;">
                    <!-- Personal Details -->
                    <div>
                        ${renderSidebarTitle(data.ui.personalInfo, '#262626')}
                        ${personalRowsHtml}
                    </div>

                    <!-- Skills & Software -->
                    <div>
                        ${renderSidebarTitle(data.ui.skillsTitle, '#262626')}
                        ${skillGroupsHtml}
                    </div>

                    <!-- Languages -->
                    <div>
                        ${renderSidebarTitle(data.ui.langTitle, '#262626')}
                        ${langsHtml}
                    </div>

                    <!-- Interests -->
                    <div>
                        ${renderSidebarTitle(data.ui.interestsTitle, '#262626')}
                        <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:2px;">
                            ${interestsHtml}
                        </div>
                    </div>
                </div>

                <!-- Right Main Content Column (67%) -->
                <div style="flex:1; min-width:0; background:#ffffff; padding:8mm 10mm 7mm 9.5mm; box-sizing:border-box; display:flex; flex-direction:column; justify-content:space-between;">
                    <!-- Work Experience -->
                    <div>
                        ${renderMainSectionTitle(data.ui.expTitle, '#181818')}
                        <div style="padding-${isRtl ? 'right' : 'left'}:4px;">
                            ${expHtml}
                        </div>
                    </div>

                    <!-- Projects & Applications -->
                    <div>
                        ${renderMainSectionTitle(data.ui.projTitle, '#181818')}
                        ${projHtml}
                    </div>

                    <!-- Education -->
                    <div>
                        ${renderMainSectionTitle(data.ui.eduTitle, '#181818')}
                        <div style="padding-${isRtl ? 'right' : 'left'}:4px;">
                            ${eduHtml}
                        </div>
                    </div>
                </div>
            </div>

            <!-- ==================== SLIM EXECUTIVE FOOTER ==================== -->
            <div style="height:8.5mm; background:#181818; color:#a3a3a3; padding:0 11mm; display:flex; align-items:center; justify-content:space-between; font-size:7.3pt; flex-shrink:0;">
                <div style="display:flex; align-items:center; gap:6px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#d4d4d4; display:inline-block;"></span>
                    <span style="color:#f5f5f5; font-weight:700;">${t(data.name)}</span>
                    <span>•</span>
                    <span>${t(data.role)}</span>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <span dir="ltr" style="color:#e5e5e5; font-weight:600;">${data.email}</span>
                    <span>|</span>
                    <span style="color:#cccccc; font-weight:600;">${t(data.ui.pageLabel)}</span>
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

// Also hook browser Ctrl+P so pressing Ctrl+P prints the executive A4 CV instead of the dark web UI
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
    overlay.innerHTML = `
        <svg class="w-9 h-9 text-cyan-400 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3.5"></circle>
            <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <span style="font-size:14px; font-weight:600;">${data.ui.generatingPdf}</span>
    `;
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
