import gql from 'graphql-tag';

export const shopApiExtensions = gql`
    type BarionPaymentResult {
        success: Boolean!
        paymentId: String
        gatewayUrl: String
        errorMessage: String
    }

    enum BarionSyncStatus {
        "The order is paid."
        SETTLED
        "Barion has no final result yet. Nothing was changed."
        PENDING
        "The payment did not succeed, or it cannot be accepted for this order. Nothing was changed."
        FAILED
    }

    type BarionSyncResult {
        status: BarionSyncStatus!
        orderCode: String!
        orderState: String
        "Barion's own status of the payment, e.g. Prepared or InProgress. Null if Barion gave no answer."
        barionStatus: String
        "An explanation which can be shown to the customer, if there is something to explain."
        message: String
    }

    extend type Mutation {
        """
        Starts a Barion payment for the active order and returns the gateway URL to redirect the
        customer to. The order stays the active order, in the ArrangingPayment state.
        """
        initiateBarionPayment: BarionPaymentResult!
        """
        Asks Barion for the result of a payment, and settles the order if it succeeded.
        Safe to call repeatedly.
        """
        syncBarionPayment(orderCode: String!, paymentId: String!): BarionSyncResult!
    }
`;
