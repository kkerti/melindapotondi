import { graphql } from './gql';

export const CategoriesQuery = graphql(`
	query Categories {
		collections(options: { topLevelOnly: true, sort: { position: ASC } }) {
			items {
				id
				name
				slug
				featuredAsset {
					preview
				}
			}
		}
	}
`);

export const CategoryQuery = graphql(`
	query Category($slug: String!) {
		collection(slug: $slug) {
			id
			name
			slug
			description
			parent {
				id
			}
		}
	}
`);

/** Search is the only query that pages through products; a collection itself lists variants. */
export const CategoryProductsQuery = graphql(`
	query CategoryProducts($slug: String!, $skip: Int!, $take: Int!) {
		search(input: { collectionSlug: $slug, groupByProduct: true, skip: $skip, take: $take }) {
			totalItems
			items {
				productId
				productName
				slug
				productAsset {
					preview
				}
				priceWithTax {
					... on PriceRange {
						min
						max
					}
					... on SinglePrice {
						value
					}
				}
			}
		}
	}
`);

export const ProductQuery = graphql(`
	query Product($slug: String!) {
		product(slug: $slug) {
			id
			name
			slug
			description
			collections {
				id
				name
				slug
			}
			featuredAsset {
				id
				preview
			}
			assets {
				id
				preview
			}
			variants {
				id
				name
				priceWithTax
				stockLevel
				options {
					id
					name
				}
			}
		}
	}
`);
