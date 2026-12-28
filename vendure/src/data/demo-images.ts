import sharp from 'sharp';

/** Draws the placeholder product photos, so that no image files need to be committed. */

export type VesselShape = 'mug' | 'plate' | 'bowl' | 'vase';

const SIZE = 1200;
const CLAY = '#c9a88a';
const BACKGROUNDS = [
    ['#f7ebe1', '#ecd5c3'],
    ['#f3eee3', '#dfd6c1'],
    ['#f6e4e0', '#e8c8c0'],
    ['#e9eee6', '#ccd8c8'],
];

/** Each vessel is drawn around x=0, standing on y=0. The bottom edge is left as bare clay. */
function vessel(shape: VesselShape, glaze: string): string {
    switch (shape) {
        case 'mug':
            return body('M-150 -330 L-140 -40 Q-138 0 -98 0 L98 0 Q138 0 140 -40 L150 -330 Z', 150, -330, 34, glaze,
                `<path d="M140 -270 C270 -290 270 -80 134 -90" fill="none" stroke="${glaze}" stroke-width="34" stroke-linecap="round"/>`);
        case 'bowl':
            return body('M-260 -230 C-250 -70 -150 0 -90 0 L90 0 C150 0 250 -70 260 -230 Z', 260, -230, 56, glaze);
        case 'vase':
            return body('M-70 -560 C-60 -440 -190 -380 -190 -210 C-190 -80 -120 0 -90 0 L90 0 C120 0 190 -80 190 -210 C190 -380 60 -440 70 -560 Z', 70, -560, 18, glaze);
        case 'plate':
            // Seen from above.
            return `<g transform="translate(0 -290)">
                <circle r="290" fill="${CLAY}"/><circle r="280" fill="${glaze}"/>
                <circle r="190" fill="#000" opacity="0.08"/><circle r="182" fill="${glaze}"/>
                <path d="M-235 -80 A250 250 0 0 1 -80 -235" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0.4"/>
                ${speckles(-170, -170, 340, 340)}</g>`;
    }
}

function body(path: string, rimX: number, rimY: number, rimRadius: number, glaze: string, handle = ''): string {
    const id = `clip${path.length}${glaze.slice(1)}`;
    return `${handle}<clipPath id="${id}"><path d="${path}"/></clipPath>
        <g clip-path="url(#${id})">
            <rect x="-300" y="-600" width="600" height="600" fill="${CLAY}"/>
            <path d="M-300 -600 H300 V-52 Q150 -28 0 -50 T-300 -46 Z" fill="${glaze}"/>
            <rect x="-300" y="-600" width="600" height="600" fill="url(#shade)"/>
            ${speckles(-240, rimY + 50, 480, -rimY - 110)}
        </g>
        <ellipse cy="${rimY}" rx="${rimX}" ry="${rimRadius}" fill="${glaze}"/>
        <ellipse cy="${rimY + 3}" rx="${rimX - 13}" ry="${rimRadius * 0.75}" fill="#3b2a20" opacity="0.4"/>`;
}

function speckles(x: number, y: number, width: number, height: number): string {
    return Array.from({ length: 40 }, (_, i) => {
        const cx = x + ((i * 0.7549) % 1) * width;
        const cy = y + ((i * 0.5698) % 1) * height;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${2 + (i % 3)}" fill="#4a3528" opacity="0.3"/>`;
    }).join('');
}

function place(shape: VesselShape, glaze: string, x: number, y: number, scale: number): string {
    const shadow = shape === 'plate'
        ? '<circle cx="14" cy="-272" r="292" fill="#5a4030" opacity="0.18"/>'
        : '<ellipse cy="2" rx="230" ry="26" fill="#5a4030" opacity="0.2"/>';
    return `<g transform="translate(${x} ${y}) scale(${scale})">${shadow}${vessel(shape, glaze)}</g>`;
}

/**
 * @param view 0: whole piece, 1: close-up, 2: a pair, 3: a row of three
 */
export async function drawProductImage(shape: VesselShape, glaze: string, view: number): Promise<Buffer> {
    const [light, dark] = BACKGROUNDS[view % BACKGROUNDS.length];
    const views = [
        () => place(shape, glaze, 600, 950, 1.35),
        () => place(shape, glaze, 520, 1330, 2.2),
        () => place(shape, glaze, 760, 850, 0.95) + place(shape, glaze, 420, 1000, 0.95),
        () => [230, 600, 970].map(x => place(shape, glaze, x, 800, 0.6)).join(''),
    ];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">
        <defs>
            <linearGradient id="bg" x2="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
            <linearGradient id="shade">
                <stop stop-color="#fff" stop-opacity="0.1"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.25"/>
                <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/>
            </linearGradient>
        </defs>
        <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
        ${shape === 'plate' ? '' : `<rect y="760" width="${SIZE}" height="440" fill="#fff" opacity="0.25"/>`}
        ${views[view]()}
    </svg>`;
    return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer();
}
