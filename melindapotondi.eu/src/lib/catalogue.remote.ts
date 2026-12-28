import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { query } from '$app/server';
import {
	CategoriesQuery,
	CategoryProductsQuery,
	CategoryQuery,
	ProductQuery
} from '#lib/server/catalogue.graphql.ts';
import { shop } from '#lib/server/vendure.ts';

const PREVIEW_SIZE = 6;
/** The most Vendure returns at once */
const PAGE_SIZE = 100;

/** One page of a category's products, as ProductCard shows them. */
async function getProductPage(slug: string, skip: number, take: number) {
	const { search } = await shop(CategoryProductsQuery, { slug, skip, take });
	return {
		total: search.totalItems,
		products: search.items.map(({ productId, productName, slug, productAsset, priceWithTax }) => {
			const [min, max] =
				'value' in priceWithTax
					? [priceWithTax.value, priceWithTax.value]
					: [priceWithTax.min, priceWithTax.max];
			return {
				id: productId,
				name: productName,
				slug,
				image: productAsset?.preview,
				price: min,
				priceVaries: max > min
			};
		})
	};
}

/** The top-level collections with their first few products. Empty collections are left out. */
export const getCategories = query(async () => {
	const { collections } = await shop(CategoriesQuery);

	const categories = await Promise.all(
		collections.items.map(async ({ id, name, slug, featuredAsset }) => {
			const { products } = await getProductPage(slug, 0, PREVIEW_SIZE);
			return {
				id,
				name,
				slug,
				image: featuredAsset?.preview ?? products.find((product) => product.image)?.image,
				products
			};
		})
	);
	return categories.filter((category) => category.products.length > 0);
});

/** A collection with all of its products. */
export const getCategory = query(v.string(), async (slug) => {
	const { collection } = await shop(CategoryQuery, { slug });
	// Only Vendure's internal root collection has no parent
	if (!collection?.parent) error(404, 'Ezt a kategóriát nem találjuk.');

	const { total, products } = await getProductPage(slug, 0, PAGE_SIZE);
	for (let skip = PAGE_SIZE; skip < total; skip += PAGE_SIZE) {
		products.push(...(await getProductPage(slug, skip, PAGE_SIZE)).products);
	}
	return { ...collection, products };
});

export const getProduct = query(v.string(), async (slug) => {
	const { product } = await shop(ProductQuery, { slug });
	if (!product) error(404, 'Ezt a terméket nem találjuk.');

	// Featured image first
	const { featuredAsset, assets, collections, ...rest } = product;
	const others = assets.filter((asset) => asset.id !== featuredAsset?.id);
	return {
		...rest,
		category: collections.at(0),
		images: featuredAsset ? [featuredAsset, ...others] : others
	};
});
