// =========================================================
// TWO-PAGE A4 PDF TEMPLATE, DOWNLOADER & PRINT ENGINE
// Preserves Mert's exact 2-page layout with readable typography,
// balanced page fill, executive colors & Print-as-A4 support
// =========================================================

function getPdfPhotoSrc() {
    const liveImg = document.getElementById('cv-photo');
    if (liveImg && liveImg.complete && liveImg.naturalWidth > 0) {
        try {
            const canvas = document.createElement('canvas');
            const tw = 660;
            const th = 840;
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
    return 'cv_ph.jpeg';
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

// Build Two-Page A4 HTML Template (Original 2-Page Layout + Balanced Larger Typography)
function buildTwoPageA4HTML(data, photoSrc) {
    const isRtl = data.dir === 'rtl';
    const t = (val) => isolateLtrForPdf(val, isRtl);
    const cleanBullet = (html) => t(html.replace(/class="metric-highlight"/g, 'class="a4-metric"'));

    const iconWhatsapp = `<svg xmlns="http://www.w3.org/2000/svg" width="11.5" height="11.5" viewBox="0 0 448 512" fill="#34d399" style="display:block; flex-shrink:0;"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>`;
    const iconPhoneTeal = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    const iconMail = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block; flex-shrink:0;"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;

    const renderDots = (score, activeColor = '#0891b2') => {
        let html = '<span style="display:inline-flex; gap:3.5px; align-items:center; flex-shrink:0;">';
        for (let i = 1; i <= 5; i++) {
            html += `<span style="width:7.2px; height:7.2px; border-radius:50%; display:inline-block; background:${i <= score ? activeColor : '#cbd5e1'};"></span>`;
        }
        html += '</span>';
        return html;
    };

    const renderSectionHeading = (title, accentColor, compact = false) => `
        <div style="display:flex; align-items:center; gap:7.5px; margin-bottom:${compact ? '6.5px' : '10px'};">
            <span style="width:4px; height:${compact ? '13px' : '15.5px'}; border-radius:3px; background:${accentColor}; display:inline-block; flex-shrink:0;"></span>
            <span style="font-size:${compact ? (isRtl ? '9.6pt' : '9.3pt') : (isRtl ? '10.8pt' : '10.4pt')}; font-weight:800; color:#0f172a; ${isRtl ? '' : 'text-transform:uppercase; letter-spacing:0.55px;'}">${t(title)}</span>
            <span style="flex:1; height:1.3px; background:linear-gradient(${isRtl ? 'to left' : 'to right'}, #cbd5e1, #f1f5f9); display:block;"></span>
        </div>
    `;

    const renderBulletList = (bullets, dotColor = '#0891b2', page1 = false) => `
        <div style="font-size:${page1 ? '8.95pt' : '9.15pt'}; color:#334155; line-height:${page1 ? '1.46' : '1.52'};">
            ${bullets.map(b => `
                <div style="display:flex; align-items:flex-start; gap:7px; margin-bottom:${page1 ? '3.5px' : '4.5px'};">
                    <span style="color:${dotColor}; font-weight:900; font-size:9.8pt; line-height:1.18;">•</span>
                    <span style="flex:1;">${cleanBullet(b)}</span>
                </div>
            `).join('')}
        </div>
    `;

    const expAccents = ['#0891b2', '#0d9488', '#4f46e5', '#0284c7', '#64748b'];

    const renderExpTimeline = (items, startIndex = 0, page1 = false) => items.map((exp, idx) => {
        const globalIdx = startIndex + idx;
        const accent = expAccents[globalIdx % expAccents.length];
        const isFirst = globalIdx === 0;
        const isLast = idx === items.length - 1;
        return `
            <div style="position:relative; padding-${isRtl ? 'right' : 'left'}:15px; padding-bottom:${isLast ? '0' : (page1 ? '12px' : '14px')}; border-${isRtl ? 'right' : 'left'}:2px solid ${isLast ? 'transparent' : '#e2e8f0'};">
                <span style="position:absolute; ${isRtl ? 'right' : 'left'}:-6px; top:3.5px; width:10px; height:10px; border-radius:50%; background:${isFirst ? '#0891b2' : '#ffffff'}; border:2px solid ${accent}; box-sizing:border-box;"></span>
                <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:2px;">
                    <span style="font-size:${page1 ? '10.2pt' : '10.5pt'}; font-weight:800; color:#0f172a; line-height:1.22;">${t(exp.role)}</span>
                    <span style="font-size:7.9pt; font-weight:700; color:${isFirst ? '#0e7490' : '#475569'}; background:${isFirst ? '#ecfeff' : '#f1f5f9'}; border:1px solid ${isFirst ? '#a5f3fc' : '#cbd5e1'}; padding:1.5px 8px; border-radius:99px; white-space:nowrap; flex-shrink:0;">${t(exp.period)}</span>
                </div>
                <div style="font-size:8.75pt; font-weight:700; color:${accent}; margin-bottom:${page1 ? '4.5px' : '5.5px'};">${t(exp.company)}</div>
                ${renderBulletList(exp.bullets, accent, page1)}
            </div>
        `;
    }).join('');

    // Keep exact original split: 4 roles on Page 1 (3 in Arabic), remaining on Page 2
    const p1ExpCount = isRtl ? 3 : 4;
    const page1Experiences = renderExpTimeline(data.experience.slice(0, p1ExpCount), 0, true);
    const page2Experiences = renderExpTimeline(data.experience.slice(p1ExpCount), p1ExpCount, false);

    // 2x2 Personal Info Grid (Larger & more readable)
    const personalAccents = ['#0891b2', '#0d9488', '#4f46e5', '#0284c7'];
    const personalGridHtml = data.personal.map((p, idx) => `
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-${isRtl ? 'right' : 'left'}:3.5px solid ${personalAccents[idx % personalAccents.length]}; border-radius:6px; padding:6px 10px;">
            <div style="font-size:7.4pt; color:${personalAccents[idx % personalAccents.length]}; font-weight:800; ${isRtl ? '' : 'text-transform:uppercase; letter-spacing:0.35px;'}">${t(p.label)}</div>
            <div style="font-size:8.65pt; color:#0f172a; font-weight:700; margin-top:1.5px; line-height:1.32;">${t(p.value)}</div>
        </div>
    `).join('');

    // Languages inside Education & Languages Two-Column Bar (sorted descending)
    const langPalette = ['#0891b2', '#0d9488', '#4f46e5'];
    const langsHtml = [...data.languages].sort((a, b) => b.score - a.score).map((l, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:8.7pt; margin-bottom:${idx < data.languages.length - 1 ? '5px' : '0'};">
            <div>
                <span style="font-weight:700; color:#0f172a;">${t(l.name)}</span>
                <span style="color:#64748b; font-size:7.7pt; margin-${isRtl ? 'right' : 'left'}:4px;">(${t(l.levelText)})</span>
            </div>
            ${renderDots(l.score, langPalette[idx % langPalette.length])}
        </div>
    `).join('');

    // Education inside Education & Languages Two-Column Bar
    const eduHtml = data.education.map(edu => `
        <div>
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-size:9.3pt; font-weight:800; color:#0f172a;">${t(edu.degree)}</span>
                <span style="font-size:7.4pt; font-weight:700; color:#4338ca; background:#eef2ff; border:1px solid #c7d2fe; padding:1px 7px; border-radius:99px;">${t(edu.period)}</span>
            </div>
            <div style="font-size:8.65pt; font-weight:700; color:#4f46e5; margin-top:2px;">${t(edu.institution)}</div>
            ${edu.description ? `<div style="font-size:8pt; color:#475569; margin-top:2px; line-height:1.4;">${t(edu.description)}</div>` : ''}
        </div>
    `).join('');

    // Projects (Emerald highlight card)
    const projHtml = data.projects.map(proj => `
        <div style="background:linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%); border:1px solid #bbf7d0; border-${isRtl ? 'right' : 'left'}:4px solid #10b981; border-radius:8px; padding:12px 15px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:5px;">
                <span style="font-size:10.5pt; font-weight:800; color:#0f172a;">${t(proj.title)}</span>
                <span style="font-size:8pt; font-weight:800; color:#047857; background:#d1fae5; border:1px solid #6ee7b7; padding:2px 9px; border-radius:99px; white-space:nowrap;">${t(proj.organization)}</span>
            </div>
            ${renderBulletList(proj.bullets, '#10b981', false)}
        </div>
    `).join('');

    // Skills (Original 3-Column Grid + Larger Readable Text & Dots)
    const skillPalettes = [
        { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
        { color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
        { color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' }
    ];
    const skillsGridHtml = data.skillGroups.map((g, idx) => {
        const pal = skillPalettes[idx % skillPalettes.length];
        const sortedItems = [...g.items].sort((a, b) => b.level - a.level);
        return `
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-top:3.5px solid ${pal.color}; border-radius:8px; padding:11px 12px;">
                <div style="display:inline-block; font-size:8.4pt; font-weight:800; color:${pal.color}; background:${pal.bg}; border:1px solid ${pal.border}; padding:2.5px 8px; border-radius:5px; margin-bottom:9px;">${t(g.category)}</div>
                <div>
                    ${sortedItems.map(s => `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:8.65pt; color:#1e293b; line-height:1.42; margin-bottom:6px;">
                            <span style="font-weight:600;">${t(s.name)}</span>
                            ${renderDots(s.level, pal.color)}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');

    const pageLabel1 = currentLang === 'tr' ? 'Sayfa 1 / 2' : (currentLang === 'ar' ? 'صفحة 1 / 2' : 'Page 1 of 2');
    const pageLabel2 = currentLang === 'tr' ? 'Sayfa 2 / 2' : (currentLang === 'ar' ? 'صفحة 2 / 2' : 'Page 2 of 2');
    const titleParts = String(data.hero.title || '').split('|').map(s => s.trim()).filter(Boolean);
    const primaryTitleBadge = titleParts[0] || '';
    const secondaryTitleLine = titleParts.slice(1).join(' | ');

    const renderFooter = (pageLabel) => `
        <div style="height:8.5mm; background:#0f172a; color:#94a3b8; padding:0 12mm; display:flex; align-items:center; justify-content:space-between; font-size:7.8pt; flex-shrink:0;">
            <div style="display:flex; align-items:center; gap:6px;">
                <span style="width:6px; height:6px; border-radius:50%; background:#06b6d4; display:inline-block;"></span>
                <span style="color:#f1f5f9; font-weight:700;">${t(`${data.hero.name} — CV`)}</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                <span dir="ltr" style="color:#7dd3fc; font-weight:600;">mert.koc.ksa@gmail.com</span>
                <span>|</span>
                <span style="color:#cbd5e1; font-weight:600;">${t(pageLabel)}</span>
            </div>
        </div>
    `;

    return `
        <!-- ==================== PAGE 1 ==================== -->
        <div class="a4-sheet" dir="${data.dir}" style="page-break-after: always; break-after: page;">
            <!-- Top Executive Navy Banner -->
            <div class="a4-header" style="padding:8mm 12mm;">
                <div style="width:31mm; height:39mm; border-radius:8px; background:#0f172a; border:2.5px solid #38bdf8; overflow:hidden; flex-shrink:0; box-shadow:0 4px 14px rgba(0,0,0,0.28);">
                    <img src="${photoSrc}" alt="${data.hero.name}" style="display:block; width:31mm; height:39mm; object-fit:cover; object-position:top;">
                </div>

                <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:${secondaryTitleLine ? '4px' : '6px'};">
                        <span style="font-size:19pt; font-weight:800; color:#ffffff; line-height:1.12; letter-spacing:${isRtl ? '0' : '-0.3px'};">${t(data.hero.name)}</span>
                        ${primaryTitleBadge ? `
                            <span style="display:inline-block; padding:2px 9px; border-radius:99px; background:rgba(56, 189, 248, 0.16); border:1px solid rgba(56, 189, 248, 0.45); font-size:7.9pt; font-weight:700; color:#7dd3fc; white-space:nowrap;">
                                ${t(primaryTitleBadge)}
                            </span>
                        ` : ''}
                    </div>
                    ${secondaryTitleLine ? `
                        <div style="font-size:${currentLang === 'en' ? '7.85pt' : '8.2pt'}; font-weight:700; color:#bae6fd; line-height:1.3; margin-bottom:5.5px; letter-spacing:-0.1px;">
                            ${t(secondaryTitleLine)}
                        </div>
                    ` : ''}
                    <div style="font-size:${isRtl ? '8.3pt' : '8.4pt'}; color:#cbd5e1; line-height:1.45;">
                        ${t(data.hero.bio)}
                    </div>
                </div>

                <!-- Right Contact Card -->
                <div style="background:rgba(15, 23, 42, 0.55); border:1px solid rgba(148, 163, 184, 0.25); padding:9px 11px; border-radius:8px; flex-shrink:0; display:flex; flex-direction:column; gap:7.5px; font-size:7.8pt; color:#e2e8f0; white-space:nowrap;">
                    <div style="display:flex; align-items:center; gap:5.5px;">
                        ${iconWhatsapp}
                        <a href="https://wa.me/905318259956" style="display:inline-block; color:#ffffff; font-weight:700; text-decoration:none;"><strong style="color:#6ee7b7;">${t(data.ui.trPhoneLabel)}</strong> <span dir="ltr">+90 531 825 9956</span></a>
                    </div>
                    <div style="display:flex; align-items:center; gap:5.5px;">
                        ${iconPhoneTeal}
                        <a href="tel:+966502717235" style="display:inline-block; color:#f1f5f9; font-weight:600; text-decoration:none;"><strong style="color:#5eead4;">${t(data.ui.saPhoneLabel)}</strong> <span dir="ltr">+966 50 271 7235</span></a>
                    </div>
                    <div style="display:flex; align-items:center; gap:5.5px;">
                        ${iconMail}
                        <a href="mailto:mert.koc.ksa@gmail.com" dir="ltr" style="display:inline-block; color:#a5b4fc; font-weight:700; text-decoration:none;">mert.koc.ksa@gmail.com</a>
                    </div>
                </div>
            </div>

            <!-- Accent Gradient Strip -->
            <div style="height:3.5px; width:100%; background:linear-gradient(90deg, #06b6d4 0%, #14b8a6 50%, #6366f1 100%); flex-shrink:0;"></div>

            <!-- Page 1 Body (Original Stacked Layout with Larger Typography & Balanced Fill) -->
            <div style="flex:1; padding:7.5mm 12mm 6.5mm 12mm; box-sizing:border-box; display:flex; flex-direction:column;">
                <!-- 1. Personal Info 2x2 Grid -->
                <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:7px; margin-bottom:10.5px;">
                    ${personalGridHtml}
                </div>

                <!-- 2. Education & Languages Two-Column Bar -->
                <div style="display:grid; grid-template-columns: 52% 46%; gap:2%; margin-bottom:12.5px; background:linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border:1px solid #e2e8f0; border-radius:8px; padding:9px 12px;">
                    <div>
                        ${renderSectionHeading(data.ui.educationTitle, '#4f46e5', true)}
                        ${eduHtml}
                    </div>
                    <div>
                        ${renderSectionHeading(data.ui.languagesTitle, '#0d9488', true)}
                        ${langsHtml}
                    </div>
                </div>

                <!-- 3. Work Experience (Part 1 — Timeline) -->
                <div style="flex:1;">
                    ${renderSectionHeading(data.ui.experienceTitle, '#0891b2', false)}
                    <div style="padding-${isRtl ? 'right' : 'left'}:4px;">
                        ${page1Experiences}
                    </div>
                </div>
            </div>

            <!-- Footer Page 1 -->
            ${renderFooter(pageLabel1)}
        </div>

        <!-- ==================== PAGE 2 ==================== -->
        <div class="a4-sheet" dir="${data.dir}">
            <!-- Compact Continuation Navy Banner -->
            <div class="a4-header-compact" style="padding:6.5mm 12mm;">
                <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                    <span style="font-size:13pt; font-weight:800; color:#ffffff; white-space:nowrap;">${t(data.hero.name)}</span>
                    ${primaryTitleBadge ? `<span style="padding:2px 8.5px; border-radius:99px; background:rgba(56, 189, 248, 0.16); border:1px solid rgba(56, 189, 248, 0.45); font-size:7.6pt; font-weight:700; color:#7dd3fc; white-space:nowrap;">${t(primaryTitleBadge)}</span>` : ''}
                    ${secondaryTitleLine ? `<span style="font-size:7.6pt; font-weight:600; color:#bae6fd; white-space:nowrap;">${t(secondaryTitleLine)}</span>` : ''}
                </div>
                <span dir="ltr" style="font-size:8pt; font-weight:700; color:#cbd5e1; white-space:nowrap;">mert.koc.ksa@gmail.com</span>
            </div>

            <!-- Accent Gradient Strip -->
            <div style="height:3px; width:100%; background:linear-gradient(90deg, #06b6d4 0%, #14b8a6 50%, #6366f1 100%); flex-shrink:0;"></div>

            <!-- Page 2 Body (Original Stacked Layout with Larger Typography & Comfortable Rhythm) -->
            <div style="flex:1; padding:10mm 12mm 8.5mm 12mm; box-sizing:border-box; display:flex; flex-direction:column;">
                <!-- 1. Work Experience (Continued) -->
                ${page2Experiences ? `
                    <div style="margin-bottom:20px;">
                        ${renderSectionHeading(data.ui.experienceTitle, '#0284c7', false)}
                        <div style="padding-${isRtl ? 'right' : 'left'}:4px;">
                            ${page2Experiences}
                        </div>
                    </div>
                ` : ''}

                <!-- 2. Projects -->
                <div style="margin-bottom:20px;">
                    ${renderSectionHeading(data.ui.projectsTitle, '#10b981', false)}
                    ${projHtml}
                </div>

                <!-- 3. Skills (3 Columns) -->
                <div style="margin-bottom:22px;">
                    ${renderSectionHeading(data.ui.skillsTitle, '#4f46e5', false)}
                    <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:11px;">
                        ${skillsGridHtml}
                    </div>
                </div>

                <!-- 4. References Note -->
                <div style="margin-top:8px; padding:12px 15px; background:#f4f7fb; border:1px solid #e2e8f0; border-${isRtl ? 'right' : 'left'}:4px solid #0891b2; border-radius:7px; font-size:9pt; font-style:italic; color:#334155;">
                    ${t(data.ui.references)}
                </div>
            </div>

            <!-- Footer Page 2 -->
            ${renderFooter(pageLabel2)}
        </div>
    `;
}

// =========================================================
// TWO-PAGE A4 PRINT ENGINE (Prints Exact Executive A4 Sheets)
// =========================================================
function mountPrintSheets() {
    const data = window.cvData[currentLang];
    const photoSrc = getPdfPhotoSrc();

    let printRoot = document.getElementById('a4-print-root');
    if (!printRoot) {
        printRoot = document.createElement('div');
        printRoot.id = 'a4-print-root';
        document.body.appendChild(printRoot);
    }
    printRoot.innerHTML = buildTwoPageA4HTML(data, photoSrc);
    return printRoot;
}

function clearPrintSheets() {
    const printRoot = document.getElementById('a4-print-root');
    if (printRoot) printRoot.remove();
}

async function printCV() {
    mountPrintSheets();
    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }
    await new Promise(resolve => setTimeout(resolve, 120));
    window.print();
}

window.addEventListener('beforeprint', () => {
    if (!document.getElementById('a4-print-root')) {
        mountPrintSheets();
    }
});

window.addEventListener('afterprint', () => {
    clearPrintSheets();
});

// =========================================================
// DIRECT HIGH-DPI TWO-PAGE A4 PDF GENERATOR & DOWNLOADER
// =========================================================
async function downloadPDF() {
    const data = window.cvData[currentLang];
    const btn = document.getElementById('btn-download-pdf');
    const btnText = document.getElementById('ui-print-btn');
    const btnIcon = document.getElementById('ui-pdf-icon');

    if (typeof html2pdf === 'undefined') {
        printCV();
        return;
    }

    btn.disabled = true;
    btnIcon.className = 'fa-solid fa-spinner fa-spin';
    btnText.textContent = data.ui.generatingPdf;

    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;

    const overlay = document.createElement('div');
    overlay.id = 'pdf-loading-overlay';
    overlay.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin text-3xl text-sky-400"></i>
        <span class="text-sm font-semibold">${data.ui.generatingPdf}</span>
    `;
    document.body.appendChild(overlay);

    window.scrollTo(0, 0);

    const photoSrc = getPdfPhotoSrc();
    const wrapper = document.createElement('div');
    wrapper.id = 'a4-pdf-wrapper';
    wrapper.innerHTML = buildTwoPageA4HTML(data, photoSrc);
    document.body.appendChild(wrapper);

    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }
    await new Promise(resolve => setTimeout(resolve, 200));

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const renderScale = isIOS ? 3 : 4;

    const makePageOpt = (sheet) => ({
        margin: 0,
        filename: 'Mert_Koc_CV.pdf',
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
    });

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
        btn.disabled = false;
        btnIcon.className = 'fa-solid fa-file-pdf';
        btnText.textContent = data.ui.print;
    };

    try {
        const sheets = Array.from(wrapper.querySelectorAll('.a4-sheet'));
        sheets.forEach((s, idx) => {
            s.style.display = idx === 0 ? 'flex' : 'none';
        });

        const pdf = await html2pdf().set(makePageOpt(sheets[0])).from(sheets[0]).toPdf().get('pdf');

        for (let i = 1; i < sheets.length; i++) {
            sheets[i - 1].style.display = 'none';
            sheets[i].style.display = 'flex';
            const canvas = await html2pdf().set(makePageOpt(sheets[i])).from(sheets[i]).toCanvas().get('canvas');
            const pageW = pdf.internal.pageSize.getWidth();
            const pageH = Math.min((canvas.height * pageW) / canvas.width, pdf.internal.pageSize.getHeight());
            pdf.addPage('a4', 'portrait');
            pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageW, pageH, undefined, 'FAST');
        }

        pdf.save('Mert_Koc_CV.pdf');
        cleanup();
        showToast(data.ui.pdfReady);
    } catch (err) {
        console.error('PDF export error:', err);
        cleanup();
        printCV();
    }
}
