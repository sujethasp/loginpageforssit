import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';
import {
  PRESENTATION_META,
  PRESENTATION_SLIDES,
  type PresentationSlide,
} from '../shared/presentationData.ts';

const COLORS = {
  navy: '0F172A',
  slateDark: '1E293B',
  slateMuted: '475569',
  slateLight: '64748B',
  border: 'CBD5E1',
  borderLight: 'E2E8F0',
  surface: 'F8FAFC',
  white: 'FFFFFF',
  blue: '1D4ED8',
  blueSoft: 'EFF6FF',
  blueBorder: 'BFDBFE',
  codeBg: '0F172A',
  codeText: 'E2E8F0',
};

const FONT_HEAD = 'Calibri';
const FONT_BODY = 'Calibri';
const FONT_MONO = 'Consolas';

function loadLogoDataUri(): string | null {
  const logoPath = path.resolve(
    process.cwd(),
    'public',
    'assets',
    'aistudio',
    'images_9fbfbdae.png'
  );
  if (!fs.existsSync(logoPath)) {
    return null;
  }
  const base64 = fs.readFileSync(logoPath).toString('base64');
  return `image/png;base64,${base64}`;
}

function addStandardChrome(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide,
  totalSlides: number,
  logoDataUri: string | null
) {
  slide.background = { color: COLORS.white };

  // Subtle top accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.08,
    fill: { color: COLORS.blue },
    line: { type: 'none' },
  });

  // Section kicker + title
  slide.addText(slideData.section, {
    x: 0.7,
    y: 0.34,
    w: 8.5,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 11,
    bold: true,
    color: COLORS.blue,
    margin: 0,
  });

  slide.addText(slideData.title, {
    x: 0.7,
    y: 0.62,
    w: 10.2,
    h: 0.52,
    fontFace: FONT_HEAD,
    fontSize: 25,
    bold: true,
    color: COLORS.navy,
    margin: 0,
  });

  slide.addText(slideData.subtitle, {
    x: 0.7,
    y: 1.15,
    w: 10.6,
    h: 0.34,
    fontFace: FONT_BODY,
    fontSize: 13,
    color: COLORS.slateMuted,
    margin: 0,
  });

  // Top-right small SSIT emblem
  if (logoDataUri) {
    slide.addImage({
      data: logoDataUri,
      x: 12.05,
      y: 0.36,
      w: 0.62,
      h: 0.67,
      sizing: { type: 'contain', w: 0.62, h: 0.67 },
    });
  }

  // Hairline divider beneath header
  slide.addShape(pptx.ShapeType.line, {
    x: 0.7,
    y: 1.58,
    w: 11.93,
    h: 0,
    line: { color: COLORS.borderLight, width: 1 },
  });

  // Footer divider & quiet metadata
  slide.addShape(pptx.ShapeType.line, {
    x: 0.7,
    y: 6.95,
    w: 11.93,
    h: 0,
    line: { color: COLORS.borderLight, width: 1 },
  });

  slide.addText(`${PRESENTATION_META.title}  ·  ${PRESENTATION_META.institution}`, {
    x: 0.7,
    y: 7.03,
    w: 8.5,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 9.5,
    color: COLORS.slateLight,
    margin: 0,
  });

  slide.addText(`Slide ${slideData.id} of ${totalSlides}`, {
    x: 10.4,
    y: 7.03,
    w: 2.23,
    h: 0.28,
    fontFace: FONT_MONO,
    fontSize: 9.5,
    color: COLORS.slateLight,
    align: 'right',
    margin: 0,
  });
}

function renderTitleSlide(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide,
  logoDataUri: string | null
) {
  slide.background = { color: COLORS.navy };

  // Subtle architectural accent band on right
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.12,
    fill: { color: COLORS.blue },
    line: { type: 'none' },
  });

  // White crest badge + institution name
  if (logoDataUri) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85,
      y: 0.8,
      w: 1.05,
      h: 1.12,
      rectRadius: 0.12,
      fill: { color: COLORS.white },
      line: { type: 'none' },
    });
    slide.addImage({
      data: logoDataUri,
      x: 0.96,
      y: 0.88,
      w: 0.83,
      h: 0.96,
      sizing: { type: 'contain', w: 0.83, h: 0.96 },
    });
  }

  slide.addText(PRESENTATION_META.institution, {
    x: logoDataUri ? 2.1 : 0.85,
    y: 1.05,
    w: 9.2,
    h: 0.34,
    fontFace: FONT_BODY,
    fontSize: 13,
    bold: true,
    color: '93C5FD',
    margin: 0,
  });

  slide.addText('Full-Stack Project Architecture & Implementation Walkthrough', {
    x: logoDataUri ? 2.1 : 0.85,
    y: 1.38,
    w: 9.2,
    h: 0.3,
    fontFace: FONT_BODY,
    fontSize: 11.5,
    color: 'CBD5E1',
    margin: 0,
  });

  // Main hero title
  slide.addText(slideData.title, {
    x: 0.85,
    y: 2.32,
    w: 11.6,
    h: 0.95,
    fontFace: FONT_HEAD,
    fontSize: 44,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  slide.addText(slideData.subtitle, {
    x: 0.85,
    y: 3.3,
    w: 10.8,
    h: 0.72,
    fontFace: FONT_BODY,
    fontSize: 17,
    color: 'CBD5E1',
    margin: 0,
  });

  // 3-column summary metrics along the bottom
  const stats = slideData.stats ?? [];
  const cardW = 3.72;
  const gap = 0.24;
  stats.forEach((stat, idx) => {
    const x = 0.85 + idx * (cardW + gap);
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 4.75,
      w: cardW,
      h: 1.72,
      rectRadius: 0.1,
      fill: { color: COLORS.slateDark },
      line: { color: '334155', width: 1 },
    });

    slide.addText(stat.label, {
      x: x + 0.24,
      y: 4.95,
      w: cardW - 0.48,
      h: 0.26,
      fontFace: FONT_BODY,
      fontSize: 10.5,
      bold: true,
      color: '93C5FD',
      margin: 0,
    });

    slide.addText(stat.value, {
      x: x + 0.24,
      y: 5.26,
      w: cardW - 0.48,
      h: 0.4,
      fontFace: FONT_HEAD,
      fontSize: 18,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });

    slide.addText(stat.detail, {
      x: x + 0.24,
      y: 5.72,
      w: cardW - 0.48,
      h: 0.56,
      fontFace: FONT_BODY,
      fontSize: 11,
      color: 'CBD5E1',
      margin: 0,
    });
  });

  slide.addText('Includes Presenter Explanation Script in Speaker Notes on every slide', {
    x: 0.85,
    y: 6.92,
    w: 11.6,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 10,
    color: '94A3B8',
    margin: 0,
  });
}

function renderBulletsAndCardsSlide(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide
) {
  const bullets = slideData.bullets ?? [];
  const cards = slideData.cards ?? [];

  if (bullets.length > 0) {
    const bulletItems = bullets.map((text) => ({
      text,
      options: { bullet: { indent: 16 }, paraSpaceAfter: 8 },
    }));
    slide.addText(bulletItems, {
      x: 0.7,
      y: 1.78,
      w: 11.93,
      h: bullets.length > 2 ? 2.15 : 1.35,
      fontFace: FONT_BODY,
      fontSize: 13.5,
      color: COLORS.slateDark,
      valign: 'top',
      margin: 0,
    });
  }

  const cardTop = bullets.length > 2 ? 4.12 : 3.35;
  const cardH = bullets.length > 2 ? 2.48 : 3.2;
  const cols = cards.length;
  const totalW = 11.93;
  const gap = 0.24;
  const cardW = cols > 0 ? (totalW - gap * (cols - 1)) / cols : totalW;

  cards.forEach((card, idx) => {
    const x = 0.7 + idx * (cardW + gap);
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: cardTop,
      w: cardW,
      h: cardH,
      rectRadius: 0.08,
      fill: { color: COLORS.surface },
      line: { color: COLORS.borderLight, width: 1 },
    });

    slide.addText(card.title, {
      x: x + 0.22,
      y: cardTop + 0.22,
      w: cardW - 0.44,
      h: 0.42,
      fontFace: FONT_HEAD,
      fontSize: 13.5,
      bold: true,
      color: COLORS.navy,
      margin: 0,
    });

    slide.addText(card.body, {
      x: x + 0.22,
      y: cardTop + 0.72,
      w: cardW - 0.44,
      h: cardH - 0.92,
      fontFace: FONT_BODY,
      fontSize: 11.5,
      color: COLORS.slateMuted,
      valign: 'top',
      margin: 0,
    });
  });
}

function renderFlowSlide(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide
) {
  const steps = slideData.flowSteps ?? [];
  const totalW = 11.93;
  const arrowW = 0.34;
  const boxW =
    steps.length > 0 ? (totalW - arrowW * (steps.length - 1)) / steps.length : totalW;
  const boxY = 1.88;
  const boxH = 2.75;

  steps.forEach((step, idx) => {
    const x = 0.7 + idx * (boxW + arrowW);
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: boxY,
      w: boxW,
      h: boxH,
      rectRadius: 0.08,
      fill: { color: idx === 0 ? COLORS.blueSoft : COLORS.surface },
      line: { color: idx === 0 ? COLORS.blueBorder : COLORS.borderLight, width: 1 },
    });

    slide.addText(step.step, {
      x: x + 0.2,
      y: boxY + 0.2,
      w: boxW - 0.4,
      h: 0.26,
      fontFace: FONT_MONO,
      fontSize: 10.5,
      bold: true,
      color: COLORS.blue,
      margin: 0,
    });

    slide.addText(step.title, {
      x: x + 0.2,
      y: boxY + 0.5,
      w: boxW - 0.4,
      h: 0.42,
      fontFace: FONT_HEAD,
      fontSize: 14,
      bold: true,
      color: COLORS.navy,
      margin: 0,
    });

    slide.addText(step.detail, {
      x: x + 0.2,
      y: boxY + 1.0,
      w: boxW - 0.4,
      h: 1.55,
      fontFace: FONT_BODY,
      fontSize: 11.5,
      color: COLORS.slateMuted,
      valign: 'top',
      margin: 0,
    });

    if (idx < steps.length - 1) {
      slide.addText('→', {
        x: x + boxW,
        y: boxY + 1.05,
        w: arrowW,
        h: 0.5,
        fontFace: FONT_HEAD,
        fontSize: 20,
        bold: true,
        color: COLORS.blue,
        align: 'center',
        valign: 'middle',
        margin: 0,
      });
    }
  });

  const bullets = slideData.bullets ?? [];
  if (bullets.length > 0) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7,
      y: 4.92,
      w: 11.93,
      h: 1.72,
      rectRadius: 0.08,
      fill: { color: COLORS.white },
      line: { color: COLORS.borderLight, width: 1 },
    });

    const bulletItems = bullets.map((text) => ({
      text,
      options: { bullet: { indent: 14 }, paraSpaceAfter: 6 },
    }));

    slide.addText(bulletItems, {
      x: 0.94,
      y: 5.1,
      w: 11.45,
      h: 1.38,
      fontFace: FONT_BODY,
      fontSize: 12.2,
      color: COLORS.slateDark,
      valign: 'top',
      margin: 0,
    });
  }
}

function renderTableSlide(slide: PptxGenJS.Slide, slideData: PresentationSlide) {
  const table = slideData.table;
  if (!table) return;

  const rows: PptxGenJS.TableRow[] = [
    table.headers.map((header) => ({
      text: header,
      options: {
        bold: true,
        color: COLORS.white,
        fill: { color: COLORS.navy },
        fontFace: FONT_HEAD,
        fontSize: 11.5,
        valign: 'middle' as const,
        margin: [6, 8, 6, 8] as [number, number, number, number],
      },
    })),
    ...table.rows.map((row, rIdx) =>
      row.map((cell, cIdx) => ({
        text: cell,
        options: {
          color: cIdx === 0 ? COLORS.navy : COLORS.slateDark,
          bold: cIdx === 0,
          fontFace: cIdx <= 1 ? FONT_MONO : FONT_BODY,
          fontSize: cIdx <= 1 ? 10 : 10.8,
          fill: { color: rIdx % 2 === 0 ? COLORS.white : COLORS.surface },
          valign: 'middle' as const,
          margin: [5, 8, 5, 8] as [number, number, number, number],
        },
      }))
    ),
  ];

  const colCount = table.headers.length;
  const colW =
    colCount === 4
      ? [2.65, 2.25, 2.75, 4.28]
      : Array(colCount).fill(11.93 / colCount);

  slide.addTable(rows, {
    x: 0.7,
    y: 1.82,
    w: 11.93,
    colW,
    border: { type: 'solid', color: COLORS.borderLight, pt: 0.75 },
    rowH: table.rows.length > 6 ? 0.54 : 0.68,
  });
}

function renderCodeExplainSlide(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide
) {
  // Left dark code panel
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.7,
    y: 1.82,
    w: 7.25,
    h: 4.82,
    rectRadius: 0.08,
    fill: { color: COLORS.codeBg },
    line: { color: '334155', width: 1 },
  });

  if (slideData.codeTitle) {
    slide.addText(slideData.codeTitle, {
      x: 0.94,
      y: 2.0,
      w: 6.77,
      h: 0.3,
      fontFace: FONT_MONO,
      fontSize: 10.5,
      bold: true,
      color: '93C5FD',
      margin: 0,
    });
  }

  if (slideData.codeSnippet) {
    slide.addText(slideData.codeSnippet, {
      x: 0.94,
      y: 2.38,
      w: 6.77,
      h: 4.05,
      fontFace: FONT_MONO,
      fontSize: 10.2,
      color: COLORS.codeText,
      valign: 'top',
      margin: 0,
    });
  }

  // Right explanation bullets panel
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 8.2,
    y: 1.82,
    w: 4.43,
    h: 4.82,
    rectRadius: 0.08,
    fill: { color: COLORS.surface },
    line: { color: COLORS.borderLight, width: 1 },
  });

  slide.addText('Key Implementation Points', {
    x: 8.44,
    y: 2.04,
    w: 3.95,
    h: 0.34,
    fontFace: FONT_HEAD,
    fontSize: 14,
    bold: true,
    color: COLORS.navy,
    margin: 0,
  });

  const bulletItems = (slideData.bullets ?? []).map((text) => ({
    text,
    options: { bullet: { indent: 14 }, paraSpaceAfter: 10 },
  }));

  slide.addText(bulletItems, {
    x: 8.44,
    y: 2.5,
    w: 3.95,
    h: 3.92,
    fontFace: FONT_BODY,
    fontSize: 12,
    color: COLORS.slateDark,
    valign: 'top',
    margin: 0,
  });
}

function renderTwoColumnSlide(
  slide: PptxGenJS.Slide,
  pptx: PptxGenJS,
  slideData: PresentationSlide
) {
  const columns = [slideData.leftColumn, slideData.rightColumn];
  const colW = 5.82;
  const gap = 0.29;

  columns.forEach((col, idx) => {
    if (!col) return;
    const x = 0.7 + idx * (colW + gap);
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 1.82,
      w: colW,
      h: 4.82,
      rectRadius: 0.08,
      fill: { color: COLORS.surface },
      line: { color: COLORS.borderLight, width: 1 },
    });

    slide.addText(col.heading, {
      x: x + 0.28,
      y: 2.08,
      w: colW - 0.56,
      h: 0.4,
      fontFace: FONT_HEAD,
      fontSize: 16,
      bold: true,
      color: COLORS.navy,
      margin: 0,
    });

    slide.addShape(pptx.ShapeType.line, {
      x: x + 0.28,
      y: 2.55,
      w: colW - 0.56,
      h: 0,
      line: { color: COLORS.borderLight, width: 1 },
    });

    const items = col.points.map((text) => ({
      text,
      options: { bullet: { indent: 14 }, paraSpaceAfter: 10 },
    }));

    slide.addText(items, {
      x: x + 0.28,
      y: 2.74,
      w: colW - 0.56,
      h: 3.68,
      fontFace: FONT_BODY,
      fontSize: 12.5,
      color: COLORS.slateDark,
      valign: 'top',
      margin: 0,
    });
  });
}

export async function buildProjectPresentationPptx(): Promise<Buffer> {
  const PptxCtor =
    (PptxGenJS as unknown as { default?: typeof PptxGenJS }).default ?? PptxGenJS;
  const pptx = new PptxCtor();

  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = PRESENTATION_META.institution;
  pptx.company = PRESENTATION_META.institution;
  pptx.subject = PRESENTATION_META.subtitle;
  pptx.title = PRESENTATION_META.title;

  const logoDataUri = loadLogoDataUri();
  const totalSlides = PRESENTATION_SLIDES.length;

  for (const slideData of PRESENTATION_SLIDES) {
    const slide = pptx.addSlide();
    slide.addNotes(slideData.presenterScript);

    if (slideData.layout === 'title') {
      renderTitleSlide(slide, pptx, slideData, logoDataUri);
      continue;
    }

    addStandardChrome(slide, pptx, slideData, totalSlides, logoDataUri);

    switch (slideData.layout) {
      case 'bullets-cards':
        renderBulletsAndCardsSlide(slide, pptx, slideData);
        break;
      case 'flow':
        renderFlowSlide(slide, pptx, slideData);
        break;
      case 'table':
        renderTableSlide(slide, slideData);
        break;
      case 'code-explain':
        renderCodeExplainSlide(slide, pptx, slideData);
        break;
      case 'two-column':
        renderTwoColumnSlide(slide, pptx, slideData);
        break;
    }
  }

  const output = await pptx.write({ outputType: 'nodebuffer' });
  if (Buffer.isBuffer(output)) {
    return output;
  }
  if (output instanceof Uint8Array) {
    return Buffer.from(output);
  }
  return Buffer.from(output as ArrayBuffer);
}
