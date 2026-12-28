import { graphql } from './gql';

export const CheckoutQuery = graphql(`
	query Checkout {
		activeOrder {
			id
			code
			customer {
				firstName
				lastName
				emailAddress
				phoneNumber
			}
			shippingAddress {
				...AddressParts
			}
			billingAddress {
				...AddressParts
			}
			shippingLines {
				shippingMethod {
					code
				}
			}
			customFields {
				foxpostPlaceId
				foxpostPointName
				foxpostPointAddress
			}
		}
		eligibleShippingMethods {
			id
			code
			name
			description
			priceWithTax
		}
	}
`);

export const AddressParts = graphql(`
	fragment AddressParts on OrderAddress {
		fullName
		company
		streetLine1
		streetLine2
		postalCode
		city
		phoneNumber
	}
`);

/** Vendure runs these in order. A failed step does not stop the rest, so check every result. */
export const PrepareOrderMutation = graphql(`
	mutation PrepareOrder(
		$customer: CreateCustomerInput!
		$shippingAddress: CreateAddressInput!
		$billingAddress: CreateAddressInput!
		$shippingMethodId: ID!
		$customFields: UpdateOrderCustomFieldsInput!
	) {
		customer: setCustomerForOrder(input: $customer) {
			__typename
			... on ErrorResult {
				errorCode
				message
			}
		}
		shippingAddress: setOrderShippingAddress(input: $shippingAddress) {
			__typename
			... on ErrorResult {
				errorCode
				message
			}
		}
		billingAddress: setOrderBillingAddress(input: $billingAddress) {
			__typename
			... on ErrorResult {
				errorCode
				message
			}
		}
		shippingMethod: setOrderShippingMethod(shippingMethodId: [$shippingMethodId]) {
			__typename
			... on ErrorResult {
				errorCode
				message
			}
		}
		customFields: setOrderCustomFields(input: { customFields: $customFields }) {
			__typename
			... on ErrorResult {
				errorCode
				message
			}
		}
	}
`);

export const InitiateBarionPaymentMutation = graphql(`
	mutation InitiateBarionPayment {
		initiateBarionPayment {
			success
			paymentId
			gatewayUrl
			errorMessage
		}
	}
`);

export const SyncBarionPaymentMutation = graphql(`
	mutation SyncBarionPayment($orderCode: String!, $paymentId: String!) {
		syncBarionPayment(orderCode: $orderCode, paymentId: $paymentId) {
			status
			orderState
			barionStatus
			message
		}
	}
`);

export const PlacedOrderQuery = graphql(`
	query PlacedOrder($code: String!) {
		orderByCode(code: $code) {
			id
			code
			state
			customer {
				emailAddress
			}
			lines {
				id
				quantity
				linePriceWithTax
				featuredAsset {
					preview
				}
				productVariant {
					id
					name
				}
			}
			subTotalWithTax
			shippingWithTax
			totalWithTax
			shippingAddress {
				...AddressParts
			}
			billingAddress {
				...AddressParts
			}
			shippingLines {
				shippingMethod {
					code
					name
				}
			}
			payments {
				id
				state
			}
			customFields {
				foxpostPointName
				foxpostPointAddress
			}
		}
	}
`);
