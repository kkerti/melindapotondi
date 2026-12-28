import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { query } from '$app/server';
import { CategoriesQuery, ProductQuery } from '#lib/server/catalogue.graphql.ts';
import { shop } from '#lib/server/vendure.ts';

/** The top-level collections with their products. Empty collections are left out. */
export const getCategories = query(async () => {
	const { collections } = await shop(CategoriesQuery);

	return collections.items
		.map(({ id, name, slug, featuredAsset, productVariants }) => {
			const variantsByProduct = Map.groupBy(productVariants.items, (variant) => variant.product.id);
			const products = [...variantsByProduct.values()].map((variants) => {
				const { product } = variants[0];
				const prices = variants.map((variant) => variant.priceWithTax);
				const price = Math.min(...prices);
				return {
					id: product.id,
					name: product.name,
					slug: product.slug,
					image: product.featuredAsset?.preview,
					price,
					priceVaries: Math.max(...prices) > price
				};
			});
			return {
				id,
				name,
				slug,
				image: featuredAsset?.preview ?? products.find((product) => product.image)?.image,
				products
			};
		})
		.filter((category) => category.products.length > 0);
});

export const getProduct = query(v.string(), async (slug) => {
	const { product } = await shop(ProductQuery, { slug });
	if (!product) error(404, 'Ezt a terméket nem találjuk.');

	// Featured image first
	const { featuredAsset, assets, ...rest } = product;
	const others = assets.filter((asset) => asset.id !== featuredAsset?.id);
	return { ...rest, images: featuredAsset ? [featuredAsset, ...others] : others };
});
