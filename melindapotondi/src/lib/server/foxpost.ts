const FEED_URL = 'https://cdn.foxpost.hu/foxplus.json';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
const MAX_RESULTS = 20;

export type FoxpostPoint = { id: string; name: string; address: string };

type IndexedPoint = FoxpostPoint & {
	zip: number;
	lat: number;
	lng: number;
	searchText: string;
	/** The whole feed row as JSON */
	data: string;
};

/** The part of a feed row that is used here */
type FeedPoint = {
	place_id: number;
	name: string;
	address: string;
	zip: string;
	geolat: number;
	geolng: number;
};

let cache: { points: Promise<IndexedPoint[]>; expiresAt: number } | undefined;

/** Lower case without accents, so "gyor" finds "Győr" */
function normalize(text: string) {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

async function loadPoints(): Promise<IndexedPoint[]> {
	const response = await fetch(FEED_URL, { signal: AbortSignal.timeout(30_000) });
	if (!response.ok) throw new Error(`Foxpost feed failed: ${response.status}`);
	const feed: FeedPoint[] = await response.json();
	return feed.map((point) => ({
		id: String(point.place_id),
		name: point.name,
		address: point.address,
		zip: Number(point.zip),
		lat: point.geolat,
		lng: point.geolng,
		searchText: normalize(`${point.address} ${point.name}`),
		data: JSON.stringify(point)
	}));
}

/** The whole feed (~7 MB), kept in memory. An old copy is better than none if a reload fails. */
function getPoints() {
	if (!cache || Date.now() > cache.expiresAt) {
		const previous = cache;
		const points = loadPoints().catch((error) => {
			// Without a list the next request tries again, otherwise the old one is used for a while
			cache = previous && { points: previous.points, expiresAt: Date.now() + RETRY_MS };
			if (!previous) throw error;
			console.error('Using the previous Foxpost list:', error);
			return previous.points;
		});
		cache = { points, expiresAt: Date.now() + MAX_AGE_MS };
	}
	return cache.points;
}

function publicPoint({ id, name, address }: IndexedPoint): FoxpostPoint {
	return { id, name, address };
}

/** One point, with its whole feed row as JSON in `data`: that is saved with the order. */
export async function findFoxpostPoint(id: string) {
	const point = (await getPoints()).find((point) => point.id === id);
	return point && { ...publicPoint(point), data: point.data };
}

/** A postal code gives the nearest points, anything else is matched against name and address. */
export async function searchFoxpostPoints(search: string) {
	const points = await getPoints();
	const words = normalize(search).split(/\s+/).filter(Boolean);

	if (words.length === 1 && /^\d{4}$/.test(words[0])) {
		const zip = Number(words[0]);
		const start = points.reduce((best, point) =>
			Math.abs(point.zip - zip) < Math.abs(best.zip - zip) ? point : best
		);
		// Flat-earth distance is fine within Hungary; a degree of longitude is ~0.68 of latitude
		const distance = (point: IndexedPoint) =>
			Math.hypot(point.lat - start.lat, (point.lng - start.lng) * 0.68);
		return points
			.toSorted((a, b) => distance(a) - distance(b))
			.slice(0, MAX_RESULTS)
			.map(publicPoint);
	}

	return points
		.filter((point) => words.every((word) => point.searchText.includes(word)))
		.slice(0, MAX_RESULTS)
		.map(publicPoint);
}
