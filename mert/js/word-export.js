// =========================================================
// MONOCHROME EXECUTIVE A4 EDITABLE WORD (.docx) EXPORTER
// Balanced Two-Page A4 Layout with Larger Readable Typography,
// Full-Bleed Header, Page-2 Continuation Header & Repeating Footer
// 100% Native Editable Text & Tables (TR / EN / AR)
// Mert Koç CV
// =========================================================

async function getWordPhotoBytes() {
    const src = typeof getPdfPhotoSrc === 'function' ? getPdfPhotoSrc() : null;
    if (!src) return null;
    try {
        if (src.startsWith('data:')) {
            const match = src.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
            if (!match) return null;
            const rawType = match[1].toLowerCase();
            const type = (rawType === 'jpeg' || rawType === 'jpg') ? 'jpg' : 'png';
            const bin = atob(match[2]);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return { data: bytes, type };
        }
        const res = await fetch(src);
        const buf = await res.arrayBuffer();
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const type = (ct.includes('jpeg') || ct.includes('jpg') || /\.jpe?g$/i.test(src)) ? 'jpg' : 'png';
        return { data: new Uint8Array(buf), type };
    } catch (err) {
        return null;
    }
}

function triggerWordBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function decodeHtmlEntities(str) {
    const el = document.createElement('textarea');
    el.innerHTML = str;
    return el.value;
}

function downloadFallbackDoc(data, photoSrc) {
    const bodyHtml = typeof buildTwoPageA4HTML === 'function' ? buildTwoPageA4HTML(data, photoSrc) : '';
    const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40"
      lang="${currentLang}" dir="${data.dir}">
<head>
<meta charset="utf-8">
<title>${data.hero.name} - CV</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: ${data.dir === 'rtl' ? 'Arial' : 'Calibri'}, sans-serif; color: #111111; background: #ffffff; margin: 0; }
  .a4-header, .a4-header-compact { background: #181818; color: #ffffff; padding: 16px 22px; }
  .a4-metric { font-weight: bold; color: #111111; background: #efefef; padding: 0 3px; }
</style>
</head>
<body>${bodyHtml}</body>
</html>`;
    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
    triggerWordBlobDownload(blob, 'Mert_Koc_CV.doc');
}

async function buildMertDocxBlob(data, photo) {
    const {
        Document,
        Packer,
        Paragraph,
        TextRun,
        ExternalHyperlink,
        ImageRun,
        Table,
        TableRow,
        TableCell,
        Header,
        Footer,
        WidthType,
        BorderStyle,
        ShadingType,
        AlignmentType,
        VerticalAlign,
        TableLayoutType,
        UnderlineType,
        HeightRule,
        LineRuleType,
        Tab,
        TabStopType
    } = window.docx;

    const isRtl = data.dir === 'rtl';
    const font = isRtl ? 'Arial' : 'Calibri';
    const baseAlign = isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
    const oppAlign = isRtl ? AlignmentType.LEFT : AlignmentType.RIGHT;

    // Full-Bleed A4: 210mm x 297mm = 11906 x 16838 DXA
    // Top/Left/Right page margin = 0 so dark header & footer run edge-to-edge;
    // Bottom margin = 580 DXA (footer = 0) reserves space for the repeating dark footer bar.
    const PAGE_W = 11906;
    const PAGE_H = 16838;
    const BODY_PAD = 620;
    const CONTENT_W = PAGE_W - BODY_PAD * 2; // 10666 DXA
    const EXACT_LINE = (LineRuleType && LineRuleType.EXACT) || 'exact';

    const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const NO_BORDERS = {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER
    };

    const makeText = (text, opts = {}) => new TextRun({
        text: String(text || ''),
        font: opts.font || font,
        size: Math.round(opts.size || 20),
        bold: !!opts.bold,
        italics: !!opts.italics,
        color: opts.color || '222222',
        shading: opts.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.fill } : undefined
    });

    const makeTabRun = () => new TextRun({ children: [new Tab()], font });

    const makeZeroSpacer = () => new Paragraph({
        spacing: { before: 0, after: 0, line: 20, lineRule: EXACT_LINE },
        children: [new TextRun({ text: '', size: 2 })]
    });

    const makeLink = (label, url, opts = {}) => new ExternalHyperlink({
        link: url,
        children: [
            new TextRun({
                text: String(label || ''),
                font,
                size: Math.round(opts.size || 16),
                bold: !!opts.bold,
                color: opts.color || 'FFFFFF',
                underline: opts.underline === false ? undefined : { type: UnderlineType.SINGLE }
            })
        ]
    });

    const makeDotRuns = (score, size = 16) => {
        const runs = [];
        for (let i = 1; i <= 5; i++) {
            runs.push(new TextRun({
                text: i < 5 ? '● ' : '●',
                font: 'Arial',
                size: Math.round(size),
                color: i <= score ? '222222' : 'D4D4D4'
            }));
        }
        return runs;
    };

    const parseHtmlToRuns = (html, baseSize = 20, baseColor = '2E2E2E') => {
        const runs = [];
        const regex = /<span[^>]*class=["']metric-highlight["'][^>]*>([\s\S]*?)<\/span>|<strong>([\s\S]*?)<\/strong>/gi;
        let lastIndex = 0;
        let match;
        while ((match = regex.exec(html)) !== null) {
            if (match.index > lastIndex) {
                const plain = decodeHtmlEntities(html.slice(lastIndex, match.index).replace(/<[^>]+>/g, ''));
                if (plain) runs.push(makeText(plain, { size: baseSize, color: baseColor }));
            }
            const boldContent = decodeHtmlEntities((match[1] || match[2] || '').replace(/<[^>]+>/g, ''));
            if (boldContent) {
                runs.push(makeText(` ${boldContent} `, { size: baseSize, bold: true, color: '111111', fill: 'EFEFEF' }));
            }
            lastIndex = regex.lastIndex;
        }
        if (lastIndex < html.length) {
            const tail = decodeHtmlEntities(html.slice(lastIndex).replace(/<[^>]+>/g, ''));
            if (tail) runs.push(makeText(tail, { size: baseSize, color: baseColor }));
        }
        if (runs.length === 0) {
            runs.push(makeText(decodeHtmlEntities(String(html || '').replace(/<[^>]+>/g, '')), { size: baseSize, color: baseColor }));
        }
        return runs;
    };

    const makeSectionHeading = (title, compact = false, withPageMargin = true) => new Paragraph({
        bidirectional: isRtl,
        alignment: baseAlign,
        keepNext: true,
        indent: withPageMargin ? { left: BODY_PAD, right: BODY_PAD } : undefined,
        spacing: { before: compact ? 0 : 250, after: compact ? 90 : 125 },
        border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D4D4D4', space: 5 }
        },
        children: [
            makeText('┃', { font: 'Arial', size: compact ? 19 : 22, bold: true, color: '181818' }),
            makeText('  ', { size: 14 }),
            makeText(isRtl ? title : String(title || '').toUpperCase(), { size: compact ? 19 : 22, bold: true, color: '111111' })
        ]
    });

    const makeBulletPara = (html, indentLeft = 180) => new Paragraph({
        bidirectional: isRtl,
        alignment: baseAlign,
        spacing: { before: 20, after: 60, line: 285 },
        indent: { left: isRtl ? 0 : indentLeft, right: isRtl ? indentLeft : 0, hanging: 140 },
        children: [
            makeText('•  ', { size: 19, bold: true, color: '333333' }),
            ...parseHtmlToRuns(html, 20, '2E2E2E')
        ]
    });

    const titleParts = String(data.hero.title || '').split('|').map(s => s.trim()).filter(Boolean);
    const primaryTitleBadge = titleParts[0] || '';
    const secondaryTitleLine = titleParts.slice(1).join(' | ');

    // ==================== 1. FULL-BLEED EXECUTIVE HEADER BANNER ====================
    const photoColW = photo ? (1720 + BODY_PAD) : 0;
    const contactColW = 3360 + BODY_PAD;
    const bioColW = PAGE_W - photoColW - contactColW;

    const headerCells = [];
    if (photo) {
        headerCells.push(new TableCell({
            width: { size: photoColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: '1D1D1D' },
            margins: { top: 230, bottom: 230, left: isRtl ? 100 : BODY_PAD, right: isRtl ? BODY_PAD : 100 },
            borders: NO_BORDERS,
            children: [
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 0, after: 0 },
                    children: [
                        new ImageRun({
                            type: photo.type,
                            data: photo.data,
                            transformation: { width: 104, height: 130 }
                        })
                    ]
                })
            ]
        }));
    }

    const bioChildren = [
        new Paragraph({
            bidirectional: isRtl,
            alignment: baseAlign,
            spacing: { before: 0, after: 60 },
            children: [
                makeText(data.hero.name, { size: 42, bold: true, color: 'FFFFFF' }),
                ...(primaryTitleBadge ? [
                    makeText('   ', { size: 16 }),
                    makeText(`  ${primaryTitleBadge}  `, { size: 17, bold: true, color: 'F2F2F2', fill: '333333' })
                ] : [])
            ]
        })
    ];

    if (secondaryTitleLine) {
        bioChildren.push(new Paragraph({
            bidirectional: isRtl,
            alignment: baseAlign,
            spacing: { before: 0, after: 75 },
            children: [makeText(secondaryTitleLine, { size: 17, bold: true, color: 'D4D4D4' })]
        }));
    }

    bioChildren.push(new Paragraph({
        bidirectional: isRtl,
        alignment: baseAlign,
        spacing: { before: 0, after: 0, line: 270 },
        children: [makeText(data.hero.bio, { size: 17, color: 'CCCCCC' })]
    }));

    headerCells.push(new TableCell({
        width: { size: bioColW, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: '1D1D1D' },
        margins: { top: 220, bottom: 220, left: photo ? 150 : BODY_PAD, right: 160 },
        borders: NO_BORDERS,
        children: bioChildren
    }));

    const innerContactW = 3240;
    const contactCardTable = new Table({
        width: { size: innerContactW, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [innerContactW],
        visuallyRightToLeft: isRtl,
        rows: [
            new TableRow({
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: innerContactW, type: WidthType.DXA },
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: '141414' },
                        margins: { top: 120, bottom: 120, left: 150, right: 150 },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
                            left: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
                            right: { style: BorderStyle.SINGLE, size: 4, color: '444444' }
                        },
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                spacing: { before: 0, after: 65 },
                                children: [
                                    makeText(`${data.ui.trPhoneLabel} `, { size: 15, bold: true, color: 'D4D4D4' }),
                                    makeLink('+90 531 825 9956', 'https://wa.me/905318259956', { size: 15, bold: true, color: 'FFFFFF', underline: false })
                                ]
                            }),
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                spacing: { before: 0, after: 65 },
                                children: [
                                    makeText(`${data.ui.saPhoneLabel} `, { size: 15, bold: true, color: 'D4D4D4' }),
                                    makeLink('+966 50 271 7235', 'tel:+966502717235', { size: 15, color: 'F0F0F0', underline: false })
                                ]
                            }),
                            new Paragraph({
                                alignment: AlignmentType.LEFT,
                                spacing: { before: 0, after: 0 },
                                children: [
                                    makeText('✉  ', { size: 15, color: 'D4D4D4' }),
                                    makeLink('mert.koc.ksa@gmail.com', 'mailto:mert.koc.ksa@gmail.com', { size: 15, bold: true, color: 'E5E5E5', underline: false })
                                ]
                            })
                        ]
                    })
                ]
            })
        ]
    });

    headerCells.push(new TableCell({
        width: { size: contactColW, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: '1D1D1D' },
        margins: { top: 200, bottom: 200, left: isRtl ? BODY_PAD : 100, right: isRtl ? 100 : BODY_PAD },
        borders: NO_BORDERS,
        children: [contactCardTable, makeZeroSpacer()]
    }));

    const headerTable = new Table({
        width: { size: PAGE_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: photo ? [photoColW, bioColW, contactColW] : [bioColW, contactColW],
        visuallyRightToLeft: isRtl,
        borders: {
            top: NO_BORDER,
            left: NO_BORDER,
            right: NO_BORDER,
            insideHorizontal: NO_BORDER,
            insideVertical: NO_BORDER,
            bottom: { style: BorderStyle.SINGLE, size: 18, color: '555555' }
        },
        rows: [
            new TableRow({
                height: { value: 2640, rule: HeightRule.ATLEAST },
                cantSplit: true,
                children: headerCells
            })
        ]
    });

    // ==================== 2. TOP-LEVEL FLOW SECTIONS (BALANCED ACROSS 2 PAGES) ====================
    const docChildren = [
        headerTable,
        new Paragraph({ spacing: { before: 200, after: 0, line: 40, lineRule: EXACT_LINE }, children: [new TextRun({ text: '', size: 2 })] })
    ];

    // 2.1 Personal Info 2x2 Grid
    const halfW = Math.floor(CONTENT_W / 2);
    const personalRows = [];
    for (let i = 0; i < data.personal.length; i += 2) {
        const pair = [data.personal[i], data.personal[i + 1]];
        personalRows.push(new TableRow({
            cantSplit: true,
            children: pair.map((item, cIdx) => {
                const colW = cIdx === 0 ? halfW : CONTENT_W - halfW;
                if (!item) {
                    return new TableCell({ width: { size: colW, type: WidthType.DXA }, borders: NO_BORDERS, children: [makeZeroSpacer()] });
                }
                return new TableCell({
                    width: { size: colW, type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F7F7F7' },
                    margins: { top: 105, bottom: 105, left: 160, right: 160 },
                    borders: {
                        top: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                        bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                        left: isRtl
                            ? { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' }
                            : { style: BorderStyle.SINGLE, size: 22, color: '333333' },
                        right: isRtl
                            ? { style: BorderStyle.SINGLE, size: 22, color: '333333' }
                            : { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' }
                    },
                    children: [
                        new Paragraph({
                            bidirectional: isRtl,
                            alignment: baseAlign,
                            spacing: { before: 0, after: 30 },
                            children: [makeText(isRtl ? item.label : item.label.toUpperCase(), { size: 16, bold: true, color: '555555' })]
                        }),
                        new Paragraph({
                            bidirectional: isRtl,
                            alignment: baseAlign,
                            spacing: { before: 0, after: 0 },
                            children: [makeText(item.value, { size: 19, bold: true, color: '111111' })]
                        })
                    ]
                });
            })
        }));
    }

    docChildren.push(new Table({
        alignment: AlignmentType.CENTER,
        width: { size: CONTENT_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [halfW, CONTENT_W - halfW],
        visuallyRightToLeft: isRtl,
        rows: personalRows
    }));

    docChildren.push(new Paragraph({ spacing: { before: 170, after: 0, line: 40, lineRule: EXACT_LINE }, children: [new TextRun({ text: '', size: 2 })] }));

    // 2.2 Education & Languages Two-Column Bar
    const eduColW = Math.floor(CONTENT_W * 0.54);
    const langColW = CONTENT_W - eduColW;
    const langInnerW = langColW - 320;

    const eduChildren = [makeSectionHeading(data.ui.educationTitle, true, false)];
    data.education.forEach(edu => {
        eduChildren.push(new Paragraph({
            bidirectional: isRtl,
            alignment: baseAlign,
            spacing: { before: 25, after: 35 },
            children: [
                makeText(edu.degree, { size: 20, bold: true, color: '111111' }),
                makeText('  ', { size: 14 }),
                makeText(`  ${edu.period}  `, { size: 15, bold: true, color: '333333', fill: 'E8E8E8' })
            ]
        }));
        eduChildren.push(new Paragraph({
            bidirectional: isRtl,
            alignment: baseAlign,
            spacing: { before: 0, after: 30 },
            children: [makeText(edu.institution, { size: 18, bold: true, color: '454545' })]
        }));
        if (edu.description) {
            eduChildren.push(new Paragraph({
                bidirectional: isRtl,
                alignment: baseAlign,
                spacing: { before: 0, after: 0, line: 260 },
                children: [makeText(edu.description, { size: 17, color: '555555' })]
            }));
        }
    });

    const langChildren = [makeSectionHeading(data.ui.languagesTitle, true, false)];
    [...data.languages].sort((a, b) => b.score - a.score).forEach(l => {
        langChildren.push(new Paragraph({
            bidirectional: isRtl,
            alignment: baseAlign,
            tabStops: [{ type: isRtl ? TabStopType.LEFT : TabStopType.RIGHT, position: langInnerW }],
            spacing: { before: 30, after: 55 },
            children: [
                makeText(`${l.name} `, { size: 19, bold: true, color: '111111' }),
                makeText(`(${l.levelText})`, { size: 16, color: '666666' }),
                makeTabRun(),
                ...makeDotRuns(l.score, 17)
            ]
        }));
    });

    docChildren.push(new Table({
        alignment: AlignmentType.CENTER,
        width: { size: CONTENT_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [eduColW, langColW],
        visuallyRightToLeft: isRtl,
        rows: [
            new TableRow({
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: eduColW, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.TOP,
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F6F6F6' },
                        margins: { top: 130, bottom: 130, left: 160, right: 160 },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            left: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            right: { style: BorderStyle.SINGLE, size: 4, color: 'E2E2E2' }
                        },
                        children: eduChildren
                    }),
                    new TableCell({
                        width: { size: langColW, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.TOP,
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F6F6F6' },
                        margins: { top: 130, bottom: 130, left: 160, right: 160 },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            left: { style: BorderStyle.SINGLE, size: 4, color: 'E2E2E2' },
                            right: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' }
                        },
                        children: langChildren
                    })
                ]
            })
        ]
    }));

    // 2.3 Work Experience (Clean 2-column timeline table; cantSplit keeps each job intact across pages)
    docChildren.push(makeSectionHeading(data.ui.experienceTitle, false, true));
    const dotColW = 260;
    const expContentColW = CONTENT_W - dotColW;
    const expInnerW = expContentColW - 160;

    docChildren.push(new Table({
        alignment: AlignmentType.CENTER,
        width: { size: CONTENT_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [dotColW, expContentColW],
        visuallyRightToLeft: isRtl,
        borders: NO_BORDERS,
        rows: data.experience.map((exp, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === data.experience.length - 1;
            const lineBorder = isLast
                ? NO_BORDER
                : { style: BorderStyle.SINGLE, size: 8, color: 'D4D4D4' };

            return new TableRow({
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: dotColW, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.TOP,
                        margins: { top: 25, bottom: isLast ? 30 : 185, left: 0, right: 0 },
                        borders: NO_BORDERS,
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 0, after: 0 },
                                children: [makeText(isFirst ? '●' : '○', { font: 'Arial', size: isFirst ? 17 : 19, bold: true, color: isFirst ? '181818' : '444444' })]
                            })
                        ]
                    }),
                    new TableCell({
                        width: { size: expContentColW, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.TOP,
                        margins: { top: 0, bottom: isLast ? 30 : 185, left: isRtl ? 0 : 160, right: isRtl ? 160 : 0 },
                        borders: {
                            top: NO_BORDER,
                            bottom: NO_BORDER,
                            left: isRtl ? NO_BORDER : lineBorder,
                            right: isRtl ? lineBorder : NO_BORDER
                        },
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                tabStops: [{ type: isRtl ? TabStopType.LEFT : TabStopType.RIGHT, position: expInnerW }],
                                spacing: { before: 0, after: 35 },
                                children: [
                                    makeText(exp.role, { size: 22, bold: true, color: '111111' }),
                                    makeTabRun(),
                                    makeText(`  ${exp.period}  `, {
                                        size: 16,
                                        bold: true,
                                        color: isFirst ? '111111' : '404040',
                                        fill: isFirst ? 'E6E6E6' : 'F2F2F2'
                                    })
                                ]
                            }),
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                spacing: { before: 0, after: 60 },
                                children: [makeText(exp.company, { size: 19, bold: true, color: '454545' })]
                            }),
                            ...(exp.bullets || []).map(b => makeBulletPara(b, 180))
                        ]
                    })
                ]
            });
        })
    }));

    // 2.4 Projects Card
    docChildren.push(makeSectionHeading(data.ui.projectsTitle, false, true));
    data.projects.forEach(proj => {
        const projInnerW = CONTENT_W - 360;
        docChildren.push(new Table({
            alignment: AlignmentType.CENTER,
            width: { size: CONTENT_W, type: WidthType.DXA },
            layout: TableLayoutType.FIXED,
            columnWidths: [CONTENT_W],
            visuallyRightToLeft: isRtl,
            rows: [
                new TableRow({
                    cantSplit: true,
                    children: [
                        new TableCell({
                            width: { size: CONTENT_W, type: WidthType.DXA },
                            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F7F7F7' },
                            margins: { top: 140, bottom: 140, left: 180, right: 180 },
                            borders: {
                                top: { style: BorderStyle.SINGLE, size: 4, color: 'D8D8D8' },
                                bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D8D8D8' },
                                left: isRtl
                                    ? { style: BorderStyle.SINGLE, size: 4, color: 'D8D8D8' }
                                    : { style: BorderStyle.SINGLE, size: 24, color: '262626' },
                                right: isRtl
                                    ? { style: BorderStyle.SINGLE, size: 24, color: '262626' }
                                    : { style: BorderStyle.SINGLE, size: 4, color: 'D8D8D8' }
                            },
                            children: [
                                new Paragraph({
                                    bidirectional: isRtl,
                                    alignment: baseAlign,
                                    tabStops: [{ type: isRtl ? TabStopType.LEFT : TabStopType.RIGHT, position: projInnerW }],
                                    spacing: { before: 0, after: 60 },
                                    children: [
                                        makeText(proj.title, { size: 22, bold: true, color: '111111' }),
                                        makeTabRun(),
                                        makeText(`  ${proj.organization}  `, { size: 16, bold: true, color: '222222', fill: 'E8E8E8' })
                                    ]
                                }),
                                ...(proj.bullets || []).map(b => makeBulletPara(b, 180))
                            ]
                        })
                    ]
                })
            ]
        }));
    });

    // 2.5 Skills (3 Columns; nested 2-column skill rows keep dots aligned even on long labels)
    docChildren.push(makeSectionHeading(data.ui.skillsTitle, false, true));
    const skillColCount = Math.max(1, data.skillGroups.length);
    const skillColW = Math.floor(CONTENT_W / skillColCount);
    const skillColWidths = data.skillGroups.map((_, i) =>
        i === skillColCount - 1 ? CONTENT_W - skillColW * (skillColCount - 1) : skillColW
    );

    docChildren.push(new Table({
        alignment: AlignmentType.CENTER,
        width: { size: CONTENT_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: skillColWidths,
        visuallyRightToLeft: isRtl,
        rows: [
            new TableRow({
                cantSplit: true,
                children: data.skillGroups.map((g, idx) => {
                    const sortedItems = [...g.items].sort((a, b) => b.level - a.level);
                    const cellInnerW = skillColWidths[idx] - 240;
                    const dotsColW = 1120;
                    const nameColW = cellInnerW - dotsColW;

                    const innerSkillsTable = new Table({
                        width: { size: cellInnerW, type: WidthType.DXA },
                        layout: TableLayoutType.FIXED,
                        columnWidths: [nameColW, dotsColW],
                        visuallyRightToLeft: isRtl,
                        borders: NO_BORDERS,
                        rows: sortedItems.map(s => new TableRow({
                            cantSplit: true,
                            children: [
                                new TableCell({
                                    width: { size: nameColW, type: WidthType.DXA },
                                    verticalAlign: VerticalAlign.CENTER,
                                    margins: { top: 44, bottom: 44, left: 0, right: 40 },
                                    borders: NO_BORDERS,
                                    children: [
                                        new Paragraph({
                                            bidirectional: isRtl,
                                            alignment: baseAlign,
                                            spacing: { before: 0, after: 0, line: 240 },
                                            children: [makeText(s.name, { size: 16, bold: true, color: '222222' })]
                                        })
                                    ]
                                }),
                                new TableCell({
                                    width: { size: dotsColW, type: WidthType.DXA },
                                    verticalAlign: VerticalAlign.CENTER,
                                    margins: { top: 44, bottom: 44, left: 20, right: 0 },
                                    borders: NO_BORDERS,
                                    children: [
                                        new Paragraph({
                                            alignment: oppAlign,
                                            spacing: { before: 0, after: 0 },
                                            children: makeDotRuns(s.level, 15)
                                        })
                                    ]
                                })
                            ]
                        }))
                    });

                    return new TableCell({
                        width: { size: skillColWidths[idx], type: WidthType.DXA },
                        verticalAlign: VerticalAlign.TOP,
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F8F8F8' },
                        margins: { top: 135, bottom: 135, left: 120, right: 120 },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 20, color: '262626' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            left: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' },
                            right: { style: BorderStyle.SINGLE, size: 4, color: 'DDDDDD' }
                        },
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                spacing: { before: 0, after: 85 },
                                children: [makeText(`  ${g.category}  `, { size: 16, bold: true, color: '1A1A1A', fill: 'EAEAEA' })]
                            }),
                            innerSkillsTable,
                            makeZeroSpacer()
                        ]
                    });
                })
            })
        ]
    }));

    docChildren.push(new Paragraph({ spacing: { before: 190, after: 0, line: 40, lineRule: EXACT_LINE }, children: [new TextRun({ text: '', size: 2 })] }));

    // 2.6 References Note Box
    docChildren.push(new Table({
        alignment: AlignmentType.CENTER,
        width: { size: CONTENT_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [CONTENT_W],
        visuallyRightToLeft: isRtl,
        rows: [
            new TableRow({
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: CONTENT_W, type: WidthType.DXA },
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' },
                        margins: { top: 125, bottom: 125, left: 170, right: 170 },
                        borders: {
                            top: { style: BorderStyle.SINGLE, size: 4, color: 'DCDCDC' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DCDCDC' },
                            left: isRtl
                                ? { style: BorderStyle.SINGLE, size: 4, color: 'DCDCDC' }
                                : { style: BorderStyle.SINGLE, size: 24, color: '333333' },
                            right: isRtl
                                ? { style: BorderStyle.SINGLE, size: 24, color: '333333' }
                                : { style: BorderStyle.SINGLE, size: 4, color: 'DCDCDC' }
                        },
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                spacing: { before: 0, after: 0 },
                                children: [makeText(data.ui.references, { size: 18, italics: true, color: '333333' })]
                            })
                        ]
                    })
                ]
            })
        ]
    }));

    // ==================== 3. PAGE-2 SLIM CONTINUATION HEADER & REPEATING FOOTER ====================
    const barInnerW = PAGE_W - BODY_PAD * 2;
    const page2HeaderTable = new Table({
        width: { size: PAGE_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [PAGE_W],
        visuallyRightToLeft: isRtl,
        borders: {
            top: NO_BORDER,
            left: NO_BORDER,
            right: NO_BORDER,
            insideHorizontal: NO_BORDER,
            insideVertical: NO_BORDER,
            bottom: { style: BorderStyle.SINGLE, size: 16, color: '555555' }
        },
        rows: [
            new TableRow({
                height: { value: 520, rule: HeightRule.EXACT },
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: PAGE_W, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.CENTER,
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: '1D1D1D' },
                        margins: { top: 0, bottom: 0, left: BODY_PAD, right: BODY_PAD },
                        borders: NO_BORDERS,
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                tabStops: [{ type: isRtl ? TabStopType.LEFT : TabStopType.RIGHT, position: barInnerW }],
                                spacing: { before: 0, after: 0 },
                                children: [
                                    makeText(data.hero.name, { size: 20, bold: true, color: 'FFFFFF' }),
                                    ...(primaryTitleBadge ? [
                                        makeText('   •   ', { size: 16, color: '888888' }),
                                        makeText(primaryTitleBadge, { size: 16, color: 'D4D4D4' })
                                    ] : []),
                                    makeTabRun(),
                                    makeText('mert.koc.ksa@gmail.com', { size: 15, bold: true, color: 'E5E5E5' })
                                ]
                            })
                        ]
                    })
                ]
            })
        ]
    });

    const makeFooterBarTable = () => new Table({
        width: { size: PAGE_W, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [PAGE_W],
        visuallyRightToLeft: isRtl,
        borders: NO_BORDERS,
        rows: [
            new TableRow({
                height: { value: 460, rule: HeightRule.EXACT },
                cantSplit: true,
                children: [
                    new TableCell({
                        width: { size: PAGE_W, type: WidthType.DXA },
                        verticalAlign: VerticalAlign.CENTER,
                        shading: { type: ShadingType.CLEAR, color: 'auto', fill: '181818' },
                        margins: { top: 0, bottom: 0, left: BODY_PAD, right: BODY_PAD },
                        borders: NO_BORDERS,
                        children: [
                            new Paragraph({
                                bidirectional: isRtl,
                                alignment: baseAlign,
                                tabStops: [{ type: isRtl ? TabStopType.LEFT : TabStopType.RIGHT, position: barInnerW }],
                                spacing: { before: 0, after: 0 },
                                children: [
                                    makeText('●  ', { font: 'Arial', size: 12, color: 'D4D4D4' }),
                                    makeText(`${data.hero.name} — CV`, { size: 16, bold: true, color: 'F5F5F5' }),
                                    makeTabRun(),
                                    makeText('mert.koc.ksa@gmail.com', { size: 16, bold: true, color: 'E5E5E5' })
                                ]
                            })
                        ]
                    })
                ]
            })
        ]
    });

    const doc = new Document({
        creator: data.hero.name,
        title: `${data.hero.name} - CV`,
        sections: [
            {
                properties: {
                    titlePage: true,
                    page: {
                        size: { width: PAGE_W, height: PAGE_H },
                        margin: { top: 0, bottom: 580, left: 0, right: 0, header: 0, footer: 0 }
                    }
                },
                headers: {
                    first: new Header({
                        children: [makeZeroSpacer()]
                    }),
                    default: new Header({
                        children: [
                            page2HeaderTable,
                            new Paragraph({ spacing: { before: 180, after: 0, line: 40, lineRule: EXACT_LINE }, children: [new TextRun({ text: '', size: 2 })] })
                        ]
                    })
                },
                footers: {
                    first: new Footer({
                        children: [makeFooterBarTable(), makeZeroSpacer()]
                    }),
                    default: new Footer({
                        children: [makeFooterBarTable(), makeZeroSpacer()]
                    })
                },
                children: docChildren
            }
        ]
    });

    return Packer.toBlob(doc);
}

// =========================================================
// PUBLIC HANDLER: DOWNLOAD EDITABLE WORD (.docx)
// =========================================================
async function downloadWord() {
    const data = window.cvData[currentLang];
    const btn = document.getElementById('btn-download-word');
    const btnText = document.getElementById('ui-word-btn');
    const btnIcon = document.getElementById('ui-word-icon');
    const generatingMsg = data.ui.generatingWord || 'Word Hazırlanıyor...';
    const readyMsg = data.ui.wordReady || 'Mert_Koc_CV.docx indirildi!';
    const wordLabel = data.ui.wordBtn || 'Word İndir';

    if (btn) btn.disabled = true;
    if (btnIcon) btnIcon.className = 'fa-solid fa-spinner fa-spin';
    if (btnText) btnText.textContent = generatingMsg;

    try {
        if (typeof window.docx === 'undefined' || !window.docx.Document || !window.docx.Packer) {
            const photoSrc = typeof getPdfPhotoSrc === 'function' ? getPdfPhotoSrc() : '';
            downloadFallbackDoc(data, photoSrc);
            showToast(readyMsg.replace('.docx', '.doc'));
            return;
        }

        const photo = await getWordPhotoBytes();
        const blob = await buildMertDocxBlob(data, photo);
        triggerWordBlobDownload(blob, 'Mert_Koc_CV.docx');
        showToast(readyMsg);
    } catch (err) {
        console.error('Word export error:', err);
        const photoSrc = typeof getPdfPhotoSrc === 'function' ? getPdfPhotoSrc() : '';
        downloadFallbackDoc(data, photoSrc);
        showToast(readyMsg.replace('.docx', '.doc'));
    } finally {
        if (btn) btn.disabled = false;
        if (btnIcon) btnIcon.className = 'fa-solid fa-file-word text-sky-400';
        if (btnText) btnText.textContent = wordLabel;
    }
}
