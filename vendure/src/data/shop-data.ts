import { VesselShape } from './demo-images';

/** The demo shop's content. All prices are gross, in whole forints. */

export const collections = [
    { slug: 'bogrek', name: 'Bögrék', description: 'Kézzel korongozott bögrék a reggeli kávéhoz és az esti teához.' },
    { slug: 'tanyerok', name: 'Tányérok', description: 'Lapos- és desszertes tányérok hétköznapokra és ünnepekre.' },
    { slug: 'talak', name: 'Tálak', description: 'Tálak leveshez, salátához és közös étkezésekhez.' },
    { slug: 'vazak', name: 'Vázák', description: 'Vázák egyetlen szálnak vagy egész csokornak.' },
] as const;

export const shippingMethods = [
    {
        code: 'foxpost',
        name: 'Foxpost csomagautomata',
        description: 'Átvétel a választott Foxpost automatánál.',
        price: 1290,
    },
    {
        code: 'home-delivery',
        name: 'Házhozszállítás futárral',
        description: 'Kiszállítás futárral a megadott címre.',
        price: 2490,
    },
];

interface VariantData {
    sku: string;
    price: number;
    stock: number;
    /** The option value, e.g. "Zsályazöld". Required when the product has an `optionGroup`. */
    option?: string;
    /** Set when the variants differ in colour; the variant then gets its own image. */
    glaze?: string;
}

interface ProductData {
    collection: (typeof collections)[number]['slug'];
    slug: string;
    name: string;
    description: string;
    shape: VesselShape;
    glaze: string;
    imageCount: 2 | 3 | 4;
    optionGroup?: string;
    variants: VariantData[];
}

export const products: ProductData[] = [
    {
        collection: 'bogrek',
        slug: 'reggeli-bogre',
        name: 'Reggeli bögre',
        description: 'Kézzel korongozott, 3 dl-es kőagyag bögre, amely kényelmesen simul a tenyérbe. Mosogatógépben is mosható.',
        shape: 'mug',
        glaze: '#8fa68e',
        imageCount: 4,
        optionGroup: 'Szín',
        variants: [
            { sku: 'BOGRE-REGGELI-ZOLD', price: 8900, stock: 12, option: 'Zsályazöld', glaze: '#8fa68e' },
            { sku: 'BOGRE-REGGELI-KEK', price: 8900, stock: 8, option: 'Ködkék', glaze: '#8fabc0' },
            { sku: 'BOGRE-REGGELI-KREM', price: 8900, stock: 15, option: 'Krémfehér', glaze: '#eadfca' },
        ],
    },
    {
        collection: 'bogrek',
        slug: 'nagy-teas-bogre',
        name: 'Nagy teás bögre',
        description: 'Öblös, fél literes bögre hosszú téli estékre. Meleg terrakotta máz, natúr agyagperemmel.',
        shape: 'mug',
        glaze: '#c4836a',
        imageCount: 3,
        variants: [{ sku: 'BOGRE-TEAS', price: 10900, stock: 9 }],
    },
    {
        collection: 'bogrek',
        slug: 'eszpresszo-csesze',
        name: 'Eszpresszó csésze',
        description: 'Apró, vastag falú csésze, amely sokáig melegen tartja az eszpresszót.',
        shape: 'mug',
        glaze: '#6f7f8c',
        imageCount: 2,
        variants: [{ sku: 'BOGRE-ESZPRESSZO', price: 5900, stock: 20 }],
    },
    {
        collection: 'tanyerok',
        slug: 'lapostanyer',
        name: 'Lapostányér',
        description: '27 cm átmérőjű lapostányér selyemfényű krémszínű mázzal, finom szeplőkkel.',
        shape: 'plate',
        glaze: '#eadfca',
        imageCount: 3,
        variants: [{ sku: 'TANYER-LAPOS', price: 12900, stock: 16 }],
    },
    {
        collection: 'tanyerok',
        slug: 'desszertes-tanyer',
        name: 'Desszertes tányér',
        description: '19 cm-es tányér süteményhez, pirítóshoz vagy kistányérnak.',
        shape: 'plate',
        glaze: '#dba9a0',
        imageCount: 4,
        optionGroup: 'Szín',
        variants: [
            { sku: 'TANYER-DESSZERT-ROZSA', price: 8500, stock: 10, option: 'Púderrózsaszín', glaze: '#dba9a0' },
            { sku: 'TANYER-DESSZERT-ZOLD', price: 8500, stock: 7, option: 'Zsályazöld', glaze: '#8fa68e' },
        ],
    },
    {
        collection: 'tanyerok',
        slug: 'kinalotanyer',
        name: 'Kínálótányér',
        description: '33 cm-es, sekély kínálótányér sajtoknak, gyümölcsnek vagy ünnepi süteményeknek.',
        shape: 'plate',
        glaze: '#8fabc0',
        imageCount: 2,
        variants: [{ sku: 'TANYER-KINALO', price: 18900, stock: 5 }],
    },
    {
        collection: 'talak',
        slug: 'muzlistal',
        name: 'Müzlistál',
        description: 'Mély, 6 dl-es tálka müzlihez, leveshez vagy egytálételekhez.',
        shape: 'bowl',
        glaze: '#d9b382',
        imageCount: 3,
        variants: [{ sku: 'TAL-MUZLI', price: 9500, stock: 14 }],
    },
    {
        collection: 'talak',
        slug: 'salatastal',
        name: 'Salátástál',
        description: 'Széles, öblös tál közös étkezésekhez. Két méretben készül.',
        shape: 'bowl',
        glaze: '#8fa68e',
        imageCount: 4,
        optionGroup: 'Méret',
        variants: [
            { sku: 'TAL-SALATA-KOZEPES', price: 16900, stock: 6, option: 'Közepes (22 cm)' },
            { sku: 'TAL-SALATA-NAGY', price: 22900, stock: 4, option: 'Nagy (28 cm)' },
        ],
    },
    {
        collection: 'talak',
        slug: 'martogatos-talka',
        name: 'Mártogatós tálka',
        description: 'Kis tálka szószoknak, olívának vagy sónak.',
        shape: 'bowl',
        glaze: '#c4836a',
        imageCount: 2,
        variants: [{ sku: 'TAL-MARTOGATOS', price: 4500, stock: 25 }],
    },
    {
        collection: 'vazak',
        slug: 'hasas-vaza',
        name: 'Hasas váza',
        description: 'Karcsú nyakú, gömbölyded váza mezei csokroknak. Belül mázas, vízálló.',
        shape: 'vase',
        glaze: '#8fabc0',
        imageCount: 4,
        variants: [{ sku: 'VAZA-HASAS', price: 19900, stock: 6 }],
    },
    {
        collection: 'vazak',
        slug: 'egyszalas-vaza',
        name: 'Egyszálas váza',
        description: 'Apró váza egyetlen virágszálnak, ablakpárkányra vagy íróasztalra.',
        shape: 'vase',
        glaze: '#dba9a0',
        imageCount: 3,
        variants: [{ sku: 'VAZA-EGYSZALAS', price: 7900, stock: 11 }],
    },
    {
        collection: 'vazak',
        slug: 'padlovaza',
        name: 'Padlóváza',
        description: 'Magas, matt mázas váza száraz ágaknak és pampafűnek. Minden darab egyedi.',
        shape: 'vase',
        glaze: '#eadfca',
        imageCount: 2,
        variants: [{ sku: 'VAZA-PADLO', price: 34900, stock: 3 }],
    },
];
