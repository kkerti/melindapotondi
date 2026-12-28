/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type BarionSyncStatus =
  /** The payment did not succeed, or it cannot be accepted for this order. Nothing was changed. */
  | 'FAILED'
  /** Barion has no final result yet. Nothing was changed. */
  | 'PENDING'
  /** The order is paid. */
  | 'SETTLED';

/**
 * Input used to create an Address.
 *
 * The countryCode must correspond to a `code` property of a Country that has been defined in the
 * Vendure server. The `code` property is typically a 2-character ISO code such as "GB", "US", "DE" etc.
 * If an invalid code is passed, the mutation will fail.
 */
export type CreateAddressInput = {
  city?: string | null | undefined;
  company?: string | null | undefined;
  countryCode: string;
  customFields?: unknown;
  defaultBillingAddress?: boolean | null | undefined;
  defaultShippingAddress?: boolean | null | undefined;
  fullName?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  postalCode?: string | null | undefined;
  province?: string | null | undefined;
  streetLine1: string;
  streetLine2?: string | null | undefined;
};

export type CreateCustomerInput = {
  customFields?: unknown;
  emailAddress: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null | undefined;
  title?: string | null | undefined;
};

export type ErrorCode =
  | 'ALREADY_LOGGED_IN_ERROR'
  | 'COUPON_CODE_EXPIRED_ERROR'
  | 'COUPON_CODE_INVALID_ERROR'
  | 'COUPON_CODE_LIMIT_ERROR'
  | 'COUPON_REMOVED_DURING_CHECKOUT_ERROR'
  | 'EMAIL_ADDRESS_CONFLICT_ERROR'
  | 'GUEST_CHECKOUT_ERROR'
  | 'IDENTIFIER_CHANGE_TOKEN_EXPIRED_ERROR'
  | 'IDENTIFIER_CHANGE_TOKEN_INVALID_ERROR'
  | 'INELIGIBLE_PAYMENT_METHOD_ERROR'
  | 'INELIGIBLE_SHIPPING_METHOD_ERROR'
  | 'INSUFFICIENT_STOCK_ERROR'
  | 'INVALID_CREDENTIALS_ERROR'
  | 'MISSING_PASSWORD_ERROR'
  | 'NATIVE_AUTH_STRATEGY_ERROR'
  | 'NEGATIVE_QUANTITY_ERROR'
  | 'NOT_VERIFIED_ERROR'
  | 'NO_ACTIVE_ORDER_ERROR'
  | 'ORDER_INTERCEPTOR_ERROR'
  | 'ORDER_LIMIT_ERROR'
  | 'ORDER_MODIFICATION_ERROR'
  | 'ORDER_PAYMENT_STATE_ERROR'
  | 'ORDER_STATE_TRANSITION_ERROR'
  | 'PASSWORD_ALREADY_SET_ERROR'
  | 'PASSWORD_RESET_TOKEN_EXPIRED_ERROR'
  | 'PASSWORD_RESET_TOKEN_INVALID_ERROR'
  | 'PASSWORD_VALIDATION_ERROR'
  | 'PAYMENT_DECLINED_ERROR'
  | 'PAYMENT_FAILED_ERROR'
  | 'UNKNOWN_ERROR'
  | 'VERIFICATION_TOKEN_EXPIRED_ERROR'
  | 'VERIFICATION_TOKEN_INVALID_ERROR';

export type UpdateOrderCustomFieldsInput = {
  foxpostPlaceId?: string | null | undefined;
  foxpostPointAddress?: string | null | undefined;
  foxpostPointData?: string | null | undefined;
  foxpostPointName?: string | null | undefined;
};

export type CartQueryVariables = Exact<{ [key: string]: never; }>;


export type CartQuery = { activeOrder: { id: string, code: string, state: string, totalQuantity: number, subTotalWithTax: number, lines: Array<{ id: string, quantity: number, unitPriceWithTax: number, linePriceWithTax: number, featuredAsset: { preview: string } | null, productVariant: { id: string, name: string, product: { id: string, slug: string } } }> } | null };

export type AddToCartMutationVariables = Exact<{
  productVariantId: string | number;
  quantity: number;
}>;


export type AddToCartMutation = { addItemToOrder:
    | { __typename: 'InsufficientStockError', errorCode: ErrorCode, message: string, quantityAvailable: number }
    | { __typename: 'NegativeQuantityError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order', id: string }
    | { __typename: 'OrderInterceptorError', errorCode: ErrorCode, message: string }
    | { __typename: 'OrderLimitError', errorCode: ErrorCode, message: string }
    | { __typename: 'OrderModificationError', errorCode: ErrorCode, message: string }
   };

export type AdjustCartLineMutationVariables = Exact<{
  orderLineId: string | number;
  quantity: number;
}>;


export type AdjustCartLineMutation = { adjustOrderLine:
    | { __typename: 'InsufficientStockError', errorCode: ErrorCode, message: string, quantityAvailable: number }
    | { __typename: 'NegativeQuantityError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order', id: string }
    | { __typename: 'OrderInterceptorError', errorCode: ErrorCode, message: string }
    | { __typename: 'OrderLimitError', errorCode: ErrorCode, message: string }
    | { __typename: 'OrderModificationError', errorCode: ErrorCode, message: string }
   };

export type TransitionOrderMutationVariables = Exact<{
  state: string;
}>;


export type TransitionOrderMutation = { transitionOrderToState:
    | { __typename: 'Order', id: string, state: string }
    | { __typename: 'OrderStateTransitionError', errorCode: ErrorCode, message: string, transitionError: string }
   | null };

export type CategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type CategoriesQuery = { collections: { items: Array<{ id: string, name: string, slug: string, featuredAsset: { preview: string } | null }> } };

export type CategoryQueryVariables = Exact<{
  slug: string;
}>;


export type CategoryQuery = { collection: { id: string, name: string, slug: string, description: string, parent: { id: string } | null } | null };

export type CategoryProductsQueryVariables = Exact<{
  slug: string;
  skip: number;
  take: number;
}>;


export type CategoryProductsQuery = { search: { totalItems: number, items: Array<{ productId: string, productName: string, slug: string, productAsset: { preview: string } | null, priceWithTax:
        | { min: number, max: number }
        | { value: number }
       }> } };

export type ProductQueryVariables = Exact<{
  slug: string;
}>;


export type ProductQuery = { product: { id: string, name: string, slug: string, description: string, collections: Array<{ id: string, name: string, slug: string }>, featuredAsset: { id: string, preview: string } | null, assets: Array<{ id: string, preview: string }>, variants: Array<{ id: string, name: string, priceWithTax: number, stockLevel: string, options: Array<{ id: string, name: string }> }> } | null };

export type CheckoutQueryVariables = Exact<{ [key: string]: never; }>;


export type CheckoutQuery = { activeOrder: { id: string, code: string, customer: { firstName: string, lastName: string, emailAddress: string, phoneNumber: string | null } | null, shippingAddress: { fullName: string | null, company: string | null, streetLine1: string | null, streetLine2: string | null, postalCode: string | null, city: string | null, phoneNumber: string | null } | null, billingAddress: { fullName: string | null, company: string | null, streetLine1: string | null, streetLine2: string | null, postalCode: string | null, city: string | null, phoneNumber: string | null } | null, shippingLines: Array<{ shippingMethod: { code: string } }>, customFields: { foxpostPlaceId: string | null, foxpostPointName: string | null, foxpostPointAddress: string | null } | null } | null, eligibleShippingMethods: Array<{ id: string, code: string, name: string, description: string, priceWithTax: number }> };

export type AddressPartsFragment = { fullName: string | null, company: string | null, streetLine1: string | null, streetLine2: string | null, postalCode: string | null, city: string | null, phoneNumber: string | null };

export type PrepareOrderMutationVariables = Exact<{
  customer: CreateCustomerInput;
  shippingAddress: CreateAddressInput;
  billingAddress: CreateAddressInput;
  shippingMethodId: string | number;
  customFields: UpdateOrderCustomFieldsInput;
}>;


export type PrepareOrderMutation = { customer:
    | { __typename: 'AlreadyLoggedInError', errorCode: ErrorCode, message: string }
    | { __typename: 'EmailAddressConflictError', errorCode: ErrorCode, message: string }
    | { __typename: 'GuestCheckoutError', errorCode: ErrorCode, message: string }
    | { __typename: 'NoActiveOrderError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order' }
  , shippingAddress:
    | { __typename: 'NoActiveOrderError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order' }
  , billingAddress:
    | { __typename: 'NoActiveOrderError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order' }
  , shippingMethod:
    | { __typename: 'IneligibleShippingMethodError', errorCode: ErrorCode, message: string }
    | { __typename: 'NoActiveOrderError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order' }
    | { __typename: 'OrderModificationError', errorCode: ErrorCode, message: string }
  , customFields:
    | { __typename: 'NoActiveOrderError', errorCode: ErrorCode, message: string }
    | { __typename: 'Order' }
   };

export type InitiateBarionPaymentMutationVariables = Exact<{ [key: string]: never; }>;


export type InitiateBarionPaymentMutation = { initiateBarionPayment: { success: boolean, paymentId: string | null, gatewayUrl: string | null, errorMessage: string | null } };

export type SyncBarionPaymentMutationVariables = Exact<{
  orderCode: string;
  paymentId: string;
}>;


export type SyncBarionPaymentMutation = { syncBarionPayment: { status: BarionSyncStatus, orderState: string | null, barionStatus: string | null, message: string | null } };

export type PlacedOrderQueryVariables = Exact<{
  code: string;
}>;


export type PlacedOrderQuery = { orderByCode: { id: string, code: string, state: string, subTotalWithTax: number, shippingWithTax: number, totalWithTax: number, customer: { emailAddress: string } | null, lines: Array<{ id: string, quantity: number, linePriceWithTax: number, featuredAsset: { preview: string } | null, productVariant: { id: string, name: string } }>, shippingAddress: { fullName: string | null, company: string | null, streetLine1: string | null, streetLine2: string | null, postalCode: string | null, city: string | null, phoneNumber: string | null } | null, billingAddress: { fullName: string | null, company: string | null, streetLine1: string | null, streetLine2: string | null, postalCode: string | null, city: string | null, phoneNumber: string | null } | null, shippingLines: Array<{ shippingMethod: { code: string, name: string } }>, payments: Array<{ id: string, state: string }> | null, customFields: { foxpostPointName: string | null, foxpostPointAddress: string | null } | null } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const AddressPartsFragmentDoc = new TypedDocumentString(`
    fragment AddressParts on OrderAddress {
  fullName
  company
  streetLine1
  streetLine2
  postalCode
  city
  phoneNumber
}
    `, {"fragmentName":"AddressParts"}) as unknown as TypedDocumentString<AddressPartsFragment, unknown>;
export const CartDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<CartQuery, CartQueryVariables>;
export const AddToCartDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<AddToCartMutation, AddToCartMutationVariables>;
export const AdjustCartLineDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<AdjustCartLineMutation, AdjustCartLineMutationVariables>;
export const TransitionOrderDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<TransitionOrderMutation, TransitionOrderMutationVariables>;
export const CategoriesDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<CategoriesQuery, CategoriesQueryVariables>;
export const CategoryDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<CategoryQuery, CategoryQueryVariables>;
export const CategoryProductsDocument = new TypedDocumentString(`
    query CategoryProducts($slug: String!, $skip: Int!, $take: Int!) {
  search(
    input: { collectionSlug: $slug, groupByProduct: true, skip: $skip, take: $take }
  ) {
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
    `) as unknown as TypedDocumentString<CategoryProductsQuery, CategoryProductsQueryVariables>;
export const ProductDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<ProductQuery, ProductQueryVariables>;
export const CheckoutDocument = new TypedDocumentString(`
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
    fragment AddressParts on OrderAddress {
  fullName
  company
  streetLine1
  streetLine2
  postalCode
  city
  phoneNumber
}`) as unknown as TypedDocumentString<CheckoutQuery, CheckoutQueryVariables>;
export const PrepareOrderDocument = new TypedDocumentString(`
    mutation PrepareOrder($customer: CreateCustomerInput!, $shippingAddress: CreateAddressInput!, $billingAddress: CreateAddressInput!, $shippingMethodId: ID!, $customFields: UpdateOrderCustomFieldsInput!) {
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
    `) as unknown as TypedDocumentString<PrepareOrderMutation, PrepareOrderMutationVariables>;
export const InitiateBarionPaymentDocument = new TypedDocumentString(`
    mutation InitiateBarionPayment {
  initiateBarionPayment {
    success
    paymentId
    gatewayUrl
    errorMessage
  }
}
    `) as unknown as TypedDocumentString<InitiateBarionPaymentMutation, InitiateBarionPaymentMutationVariables>;
export const SyncBarionPaymentDocument = new TypedDocumentString(`
    mutation SyncBarionPayment($orderCode: String!, $paymentId: String!) {
  syncBarionPayment(orderCode: $orderCode, paymentId: $paymentId) {
    status
    orderState
    barionStatus
    message
  }
}
    `) as unknown as TypedDocumentString<SyncBarionPaymentMutation, SyncBarionPaymentMutationVariables>;
export const PlacedOrderDocument = new TypedDocumentString(`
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
    fragment AddressParts on OrderAddress {
  fullName
  company
  streetLine1
  streetLine2
  postalCode
  city
  phoneNumber
}`) as unknown as TypedDocumentString<PlacedOrderQuery, PlacedOrderQueryVariables>;