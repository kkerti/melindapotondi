import { graphql } from './gql';

export const CartQuery = graphql(`
	query Cart {
		activeOrder {
			id
			code
			state
			totalQuantity
			subTotalWithTax
			lines {
				id
				quantity
				unitPriceWithTax
				linePriceWithTax
				featuredAsset {
					preview
				}
				productVariant {
					id
					name
					product {
						id
						slug
					}
				}
			}
		}
	}
`);

export const AddToCartMutation = graphql(`
	mutation AddToCart($productVariantId: ID!, $quantity: Int!) {
		addItemToOrder(productVariantId: $productVariantId, quantity: $quantity) {
			__typename
			... on Order {
				id
			}
			... on ErrorResult {
				errorCode
				message
			}
			... on InsufficientStockError {
				quantityAvailable
			}
		}
	}
`);

export const AdjustCartLineMutation = graphql(`
	mutation AdjustCartLine($orderLineId: ID!, $quantity: Int!) {
		adjustOrderLine(orderLineId: $orderLineId, quantity: $quantity) {
			__typename
			... on Order {
				id
			}
			... on ErrorResult {
				errorCode
				message
			}
			... on InsufficientStockError {
				quantityAvailable
			}
		}
	}
`);

export const TransitionOrderMutation = graphql(`
	mutation TransitionOrder($state: String!) {
		transitionOrderToState(state: $state) {
			__typename
			... on Order {
				id
				state
			}
			... on OrderStateTransitionError {
				errorCode
				message
				transitionError
			}
		}
	}
`);
