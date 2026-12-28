const huf = new Intl.NumberFormat('hu-HU', {
	style: 'currency',
	currency: 'HUF',
	maximumFractionDigits: 0,
	useGrouping: 'always'
});

/** Vendure money (minor units) as text: 890000 -> "8 900 Ft" */
export function formatPrice(value: number) {
	return huf.format(value / 100);
}
