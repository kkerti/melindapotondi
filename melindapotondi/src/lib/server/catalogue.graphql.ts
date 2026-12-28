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
				productVariants(options: { take: 100 }) {
					items {
						id
						priceWithTax
						product {
							id
							name
							slug
							featuredAsset {
								preview
							}
						}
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
