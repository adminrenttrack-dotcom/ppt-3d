// High-Resolution 5-Panel Dynamic Canvas Texture Generator for the 3D Zigzag Accordion Chart
// Topic: ANIMALS AND PLANT’S FUNCTION AND ITS IMPORTANCE TO HUMANS
// Panel 1: Title Cover & Chart Overview
// Panel 2: PLANT’S FUNCTION AND ITS IMPORTANCE TO HUMANS
// Panel 3: Caring for Plants
// Panel 4: ANIMALS FUNCTION AND ITS IMPORTANCE TO HUMANS
// Panel 5: Caring for Animals

export interface ChartBullet {
  heading: string;
  body: string;
}

export interface ChartSectionData {
  panelIndex: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  bullets: ChartBullet[];
}

export const MAIN_CHART_TITLE =
  'ANIMALS AND PLANT’S FUNCTION AND ITS IMPORTANCE TO HUMANS';

export const CHART_SECTIONS: ChartSectionData[] = [
  {
    panelIndex: 1,
    shortLabel: "Plant's Function",
    title: 'PLANT’S FUNCTION AND ITS IMPORTANCE TO HUMANS',
    subtitle: 'HOW PLANTS SUSTAIN HUMAN LIFE EVERY DAY',
    accentHex: '#34d399',
    bullets: [
      {
        heading: 'They give us air',
        body: 'Plants clean the air and make the oxygen that we need to breathe every single day.',
      },
      {
        heading: 'They give us food',
        body: 'Delicious fruits, healthy vegetables, rice, corn, and bread all come from plants.',
      },
      {
        heading: 'They make our clothes',
        body: 'Cotton plants give us soft fibers to make our t-shirts, dresses, and blankets.',
      },
      {
        heading: 'They build things',
        body: 'Wood from trees is used to build our homes, school desks, paper, and pencils.',
      },
      {
        heading: 'They protect the soil',
        body: 'Plant roots hold the dirt tightly so it does not wash away when it rains.',
      },
    ],
  },
  {
    panelIndex: 2,
    shortLabel: 'Caring for Plants',
    title: 'Caring for Plants',
    subtitle: 'ESSENTIAL PRACTICES TO KEEP PLANTS HEALTHY & GROWING',
    accentHex: '#2dd4bf',
    bullets: [
      {
        heading: 'Water Properly',
        body: 'Give plants the right amount of water based on their species, making sure to avoid both underwatering and overwatering.',
      },
      {
        heading: 'Provide Sunlight',
        body: 'Place plants where they receive the proper amount of light whether direct sun or shade depending on what the specific plant requires.',
      },
      {
        heading: 'Use Quality Soil & Nutrients',
        body: 'Grow plants in fertile soil and add organic compost or natural fertilizer to supply essential minerals. Loosen the soil regularly so air and water can reach the roots.',
      },
      {
        heading: 'Prune and Weed',
        body: 'Remove dead leaves, trim unhealthy branches, and pull out weeds that steal nutrients and water from the soil.',
      },
      {
        heading: 'Protect from Pests',
        body: 'Use safe, eco-friendly pest control methods to stop harmful insects and diseases. Avoid plucking wild flowers or unnecessarily damaging growing plants.',
      },
    ],
  },
  {
    panelIndex: 3,
    shortLabel: 'Animals Function',
    title: 'ANIMALS FUNCTION AND ITS IMPORTANCE TO HUMANS',
    subtitle: 'HOW ANIMALS HELP, NOURISH & SUPPORT OUR LIVES',
    accentHex: '#fbbf24',
    bullets: [
      {
        heading: 'They give us food',
        body: 'Animals provide us with meat, fish, chicken, eggs, and healthy milk to drink.',
      },
      {
        heading: 'They help us work',
        body: 'Strong animals like carabaos and horses help farmers plow the fields and carry heavy loads.',
      },
      {
        heading: 'They make warm clothes',
        body: 'We get fluffy wool from sheep to make sweaters, and silk from tiny silkworms.',
      },
      {
        heading: 'They are our friends',
        body: 'Pets like dogs and cats give us love, keep us company, and guard our homes.',
      },
      {
        heading: 'They help new plants grow',
        body: 'Bees and butterflies fly from flower to flower, helping trees make yummy fruits.',
      },
    ],
  },
  {
    panelIndex: 4,
    shortLabel: 'Caring for Animals',
    title: 'Caring for Animals',
    subtitle: 'RESPONSIBLE CARE, SHELTER & COMPASSION FOR ANIMALS',
    accentHex: '#fb7185',
    bullets: [
      {
        heading: 'Provide Nutritious Food and Fresh Water',
        body: 'Feed animals species-appropriate diets with proper portions, and ensure they have clean, fresh water available at all times.',
      },
      {
        heading: 'Create a Safe Shelter',
        body: 'Offer a clean, comfortable, and secure living space—such as a proper coop, stable, or indoor refuge that protects them from harsh weather, predators, and dangers.',
      },
      {
        heading: 'Offer Exercise and Enrichment',
        body: 'Give pets and domestic animals physical activity, play, and mental stimulation to keep them happy and healthy.',
      },
      {
        heading: 'Ensure Veterinary Care',
        body: 'Take pets for regular checkups, necessary vaccinations (such as anti-rabies shots), and prompt treatment if they get sick or injured.',
      },
      {
        heading: 'Show Compassion and Respect',
        body: 'Handle animals gently, avoid hurting or mistreating them, and leave wild animals and their natural habitats undisturbed.',
      },
    ],
  },
];

// Helper: Wrap text cleanly onto 2D canvas with precise line metrics
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[n];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
  }
  return curY + lineHeight;
}

// Subtle decorative corner ornaments for school presentation chart look
function drawCornerOrnaments(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  const len = 54;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';

  // Top-left
  ctx.beginPath();
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(x, y + h - len);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + len, y + h);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(x + w - len, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();

  ctx.restore();
}

// ==========================================
// PANEL 1: COVER & OVERVIEW (NO MEMBERS, NO PICTURES)
// ==========================================
export function createPanel1CoverCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 2400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Deep forest-emerald & stage-gold gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 1600, 2400);
  bgGrad.addColorStop(0, '#071d16');
  bgGrad.addColorStop(0.5, '#0f3327');
  bgGrad.addColorStop(1, '#061611');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1600, 2400);

  // Subtle decorative gold double border
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1528, 2328);

  const cardX = 64;
  const cardY = 64;
  const cardW = 1472;
  const cardH = 2272;

  ctx.fillStyle = 'rgba(8, 28, 22, 0.94)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, [36]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawCornerOrnaments(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, '#fbbf24');

  // Top Ribbon Badge
  const badgeW = 640;
  const badgeH = 74;
  const badgeX = (1600 - badgeW) / 2;
  const badgeY = cardY + 86;
  const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY);
  badgeGrad.addColorStop(0, '#d97706');
  badgeGrad.addColorStop(0.5, '#fbbf24');
  badgeGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = badgeGrad;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, [37]);
  ctx.fill();

  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCIENCE PRESENTATION CHART', 800, badgeY + 48);

  // Main Title Card
  const titleBoxY = cardY + 210;
  const titleBoxH = 660;
  ctx.fillStyle = 'rgba(16, 48, 37, 0.92)';
  ctx.beginPath();
  ctx.roundRect(cardX + 64, titleBoxY, cardW - 128, titleBoxH, [32]);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Subtle gold inner glow line
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX + 82, titleBoxY + 18, cardW - 164, titleBoxH - 36, [24]);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 88px "Georgia", serif';
  ctx.fillText('ANIMALS AND', 800, titleBoxY + 160);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 88px "Georgia", serif';
  ctx.fillText('PLANT’S FUNCTION', 800, titleBoxY + 280);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 54px "Segoe UI", sans-serif';
  ctx.fillText('AND ITS IMPORTANCE', 800, titleBoxY + 390);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 86px "Georgia", serif';
  ctx.fillText('TO HUMANS', 800, titleBoxY + 515);

  // Decorative gold horizontal rule inside title box
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(460, titleBoxY + 575);
  ctx.lineTo(1140, titleBoxY + 575);
  ctx.stroke();

  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'italic 32px "Georgia", serif';
  ctx.fillText('Understanding Nature’s Gifts & Our Duty to Care', 800, titleBoxY + 625);

  // Chart Guide / 4-Part Outline Section
  const outlineY = cardY + 930;
  const outlineH = 1245;
  ctx.fillStyle = 'rgba(11, 36, 28, 0.85)';
  ctx.beginPath();
  ctx.roundRect(cardX + 64, outlineY, cardW - 128, outlineH, [30]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 40px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHART OVERVIEW', 800, outlineY + 80);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 180, outlineY + 112);
  ctx.lineTo(cardX + cardW - 180, outlineY + 112);
  ctx.stroke();

  const overviewItems = [
    {
      num: '01',
      title: 'PLANT’S FUNCTION & IMPORTANCE',
      desc: 'Clean air & oxygen, nutritious food, cotton fibers, wood for building, and soil protection.',
      color: '#34d399',
    },
    {
      num: '02',
      title: 'CARING FOR PLANTS',
      desc: 'Proper watering, right sunlight, fertile soil & compost, pruning weeds, and eco-friendly pest care.',
      color: '#2dd4bf',
    },
    {
      num: '03',
      title: 'ANIMALS FUNCTION & IMPORTANCE',
      desc: 'Food & milk, farm work helpers, wool & silk, loyal pets, and pollination for new plants.',
      color: '#fbbf24',
    },
    {
      num: '04',
      title: 'CARING FOR ANIMALS',
      desc: 'Nutritious diet & fresh water, safe shelter, exercise, veterinary care, and gentle compassion.',
      color: '#fb7185',
    },
  ];

  const rowStartY = outlineY + 150;
  const rowH = 235;
  const rowGap = 32;

  overviewItems.forEach((item, idx) => {
    const rY = rowStartY + idx * (rowH + rowGap);

    ctx.fillStyle = 'rgba(6, 22, 17, 0.92)';
    ctx.beginPath();
    ctx.roundRect(cardX + 104, rY, cardW - 208, rowH, [24]);
    ctx.fill();
    ctx.strokeStyle = item.color + '88';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Left color stripe
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(cardX + 104, rY, 16, rowH, [24, 0, 0, 24]);
    ctx.fill();

    // Number pill
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(cardX + 148, rY + 58, 114, 114, [22]);
    ctx.fill();

    ctx.fillStyle = '#071d16';
    ctx.font = 'bold 48px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.num, cardX + 205, rY + 132);

    // Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px "Georgia", serif';
    ctx.fillText(item.title, cardX + 296, rY + 95);

    // Description
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '30px "Segoe UI", sans-serif';
    wrapText(ctx, item.desc, cardX + 296, rY + 150, cardW - 440, 42);
  });

  return canvas;
}

// ==========================================
// SHARED 5-BULLET SECTION PANEL BUILDER
// ==========================================
interface PanelTheme {
  bgStops: [string, string, string];
  cardBg: string;
  headerBg: string;
  itemBg: string;
  borderRgba: string;
  accent: string;
  secondaryAccent: string;
  badgeTextColor: string;
  headerLines: string[];
  headerFontSize: number;
  subtitle: string;
  sectionTag: string;
}

function createBulletSectionCanvas(
  section: ChartSectionData,
  theme: PanelTheme
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 2400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 1600, 2400);
  bgGrad.addColorStop(0, theme.bgStops[0]);
  bgGrad.addColorStop(0.5, theme.bgStops[1]);
  bgGrad.addColorStop(1, theme.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1600, 2400);

  // Outer frame
  ctx.strokeStyle = theme.borderRgba;
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1528, 2328);

  const cardX = 64;
  const cardY = 64;
  const cardW = 1472;
  const cardH = 2272;

  ctx.fillStyle = theme.cardBg;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, [36]);
  ctx.fill();
  ctx.strokeStyle = theme.accent + '88';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header Box
  const headerBoxY = cardY + 42;
  const headerBoxH = theme.headerLines.length > 1 ? 270 : 230;
  ctx.fillStyle = theme.headerBg;
  ctx.beginPath();
  ctx.roundRect(cardX + 52, headerBoxY, cardW - 104, headerBoxH, [26]);
  ctx.fill();
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Top section tag pill
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.roundRect(800 - 190, headerBoxY - 22, 380, 44, [22]);
  ctx.fill();
  ctx.fillStyle = theme.badgeTextColor;
  ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theme.sectionTag, 800, headerBoxY + 9);

  // Header Title
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${theme.headerFontSize}px "Georgia", serif`;
  if (theme.headerLines.length === 1) {
    ctx.fillText(theme.headerLines[0], 800, headerBoxY + 125);
    ctx.fillStyle = theme.secondaryAccent;
    ctx.font = 'bold 27px "Segoe UI", sans-serif';
    ctx.fillText(theme.subtitle, 800, headerBoxY + 185);
  } else {
    ctx.fillText(theme.headerLines[0], 800, headerBoxY + 104);
    ctx.fillStyle = theme.secondaryAccent;
    ctx.font = `bold ${Math.round(theme.headerFontSize * 0.78)}px "Georgia", serif`;
    ctx.fillText(theme.headerLines[1], 800, headerBoxY + 178);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 25px "Segoe UI", sans-serif';
    ctx.fillText(theme.subtitle, 800, headerBoxY + 234);
  }

  // 5 Bullet Cards
  const listStartY = headerBoxY + headerBoxH + 34;
  const availableH = cardY + cardH - 42 - listStartY;
  const gap = 24;
  const itemH = Math.floor((availableH - gap * (section.bullets.length - 1)) / section.bullets.length);

  section.bullets.forEach((bullet, idx) => {
    const rY = listStartY + idx * (itemH + gap);

    ctx.fillStyle = theme.itemBg;
    ctx.beginPath();
    ctx.roundRect(cardX + 52, rY, cardW - 104, itemH, [24]);
    ctx.fill();
    ctx.strokeStyle = theme.accent + '66';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Left accent stripe
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.roundRect(cardX + 52, rY, 16, itemH, [24, 0, 0, 24]);
    ctx.fill();

    // Number Badge
    const badgeSize = 84;
    const badgePosX = cardX + 96;
    const badgePosY = rY + 34;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.roundRect(badgePosX, badgePosY, badgeSize, badgeSize, [20]);
    ctx.fill();

    ctx.fillStyle = theme.badgeTextColor;
    ctx.font = 'bold 44px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${idx + 1}`, badgePosX + badgeSize / 2, badgePosY + 58);

    // Bullet Heading
    const textX = cardX + 210;
    const textMaxW = cardW - 295;
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.secondaryAccent;
    ctx.font = 'bold 40px "Georgia", serif';
    const headingEndY = wrapText(ctx, `• ${bullet.heading}:`, textX, rY + 76, textMaxW, 48);

    // Subtle divider line
    const dividerY = headingEndY - 6;
    ctx.strokeStyle = theme.accent + '35';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(textX, dividerY);
    ctx.lineTo(cardX + cardW - 88, dividerY);
    ctx.stroke();

    // Bullet Body
    ctx.fillStyle = '#f8fafc';
    ctx.font = '34px "Segoe UI", sans-serif';
    wrapText(ctx, bullet.body, textX, dividerY + 46, textMaxW, 46);
  });

  return canvas;
}

// PANEL 2: PLANT'S FUNCTION AND ITS IMPORTANCE TO HUMANS
export function createPanel2PlantsFunctionCanvas(): HTMLCanvasElement {
  return createBulletSectionCanvas(CHART_SECTIONS[0], {
    bgStops: ['#052116', '#0a3825', '#041810'],
    cardBg: 'rgba(6, 29, 20, 0.95)',
    headerBg: 'rgba(11, 52, 35, 0.92)',
    itemBg: 'rgba(10, 44, 30, 0.88)',
    borderRgba: 'rgba(52, 211, 153, 0.45)',
    accent: '#34d399',
    secondaryAccent: '#a7f3d0',
    badgeTextColor: '#042216',
    headerLines: ['PLANT’S FUNCTION', 'AND ITS IMPORTANCE TO HUMANS'],
    headerFontSize: 70,
    subtitle: 'HOW PLANTS SUSTAIN OUR DAILY LIVES',
    sectionTag: 'PART 1 • PLANTS',
  });
}

// PANEL 3: CARING FOR PLANTS
export function createPanel3CaringPlantsCanvas(): HTMLCanvasElement {
  return createBulletSectionCanvas(CHART_SECTIONS[1], {
    bgStops: ['#041f21', '#09383a', '#031618'],
    cardBg: 'rgba(6, 30, 32, 0.95)',
    headerBg: 'rgba(10, 52, 54, 0.92)',
    itemBg: 'rgba(9, 44, 46, 0.88)',
    borderRgba: 'rgba(45, 212, 191, 0.45)',
    accent: '#2dd4bf',
    secondaryAccent: '#99f6e4',
    badgeTextColor: '#042224',
    headerLines: ['CARING FOR PLANTS'],
    headerFontSize: 78,
    subtitle: 'ESSENTIAL PRACTICES FOR HEALTHY PLANT GROWTH',
    sectionTag: 'PART 2 • PLANT CARE',
  });
}

// PANEL 4: ANIMALS FUNCTION AND ITS IMPORTANCE TO HUMANS
export function createPanel4AnimalsFunctionCanvas(): HTMLCanvasElement {
  return createBulletSectionCanvas(CHART_SECTIONS[2], {
    bgStops: ['#261405', '#3d220a', '#1a0d03'],
    cardBg: 'rgba(34, 18, 6, 0.95)',
    headerBg: 'rgba(58, 32, 10, 0.92)',
    itemBg: 'rgba(48, 26, 8, 0.88)',
    borderRgba: 'rgba(251, 191, 36, 0.45)',
    accent: '#fbbf24',
    secondaryAccent: '#fde68a',
    badgeTextColor: '#241304',
    headerLines: ['ANIMALS FUNCTION', 'AND ITS IMPORTANCE TO HUMANS'],
    headerFontSize: 70,
    subtitle: 'HOW ANIMALS HELP, NOURISH & PROTECT HUMANS',
    sectionTag: 'PART 3 • ANIMALS',
  });
}

// PANEL 5: CARING FOR ANIMALS
export function createPanel5CaringAnimalsCanvas(): HTMLCanvasElement {
  return createBulletSectionCanvas(CHART_SECTIONS[3], {
    bgStops: ['#260a12', '#3f121f', '#1a060c'],
    cardBg: 'rgba(36, 10, 18, 0.95)',
    headerBg: 'rgba(58, 17, 29, 0.92)',
    itemBg: 'rgba(48, 14, 24, 0.88)',
    borderRgba: 'rgba(251, 113, 133, 0.45)',
    accent: '#fb7185',
    secondaryAccent: '#fecdd3',
    badgeTextColor: '#260810',
    headerLines: ['CARING FOR ANIMALS'],
    headerFontSize: 78,
    subtitle: 'COMPASSION, SHELTER & RESPONSIBLE ANIMAL CARE',
    sectionTag: 'PART 4 • ANIMAL CARE',
  });
}

// ==========================================
// BACK PANELS (SYMMETRICAL WHEN FLIPPED)
// ==========================================
export function createPanel1BackCanvas(): HTMLCanvasElement {
  return createPanel5CaringAnimalsCanvas();
}

export function createPanel2BackCanvas(): HTMLCanvasElement {
  return createPanel4AnimalsFunctionCanvas();
}

export function createPanel3BackCanvas(): HTMLCanvasElement {
  return createPanel3CaringPlantsCanvas();
}

export function createPanel4BackCanvas(): HTMLCanvasElement {
  return createPanel2PlantsFunctionCanvas();
}

export function createPanel5BackCanvas(): HTMLCanvasElement {
  return createPanel1CoverCanvas();
}
