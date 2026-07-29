import { gql } from "@apollo/client";

// ── PRODUCTS ─────────────────────────────────────────────────────────────────

export const GET_PRODUCTS = gql`
  query GetProducts($search: String) {
    products(search: $search) {
      id
      title
      subtitle
      description
      descriptionLong
      sku
      price
      effectivePrice
      prices {
        price
        pricingType {
          type
        }
      }
      categories {
        id
        title
        sku
      }
      media {
        mediaUrl
        altText
      }
      reviews {
        id
        ratingPoints
        review
      }
      stock
    }
  }
`;

export const GET_PRODUCT_DETAIL = gql`
  query GetProductDetail($id: UUID!) {
    product(id: $id) {
      id
      title
      subtitle
      description
      descriptionLong
      sku
      price
      effectivePrice
      prices {
        price
        pricingType {
          type
        }
      }
      categories {
        id
        title
        sku
      }
      media {
        mediaUrl
        altText
      }
      attributes {
        id
        attributeValue {
          id
          value
          attribute {
            id
            name
            displayName
          }
        }
      }
      reviews {
        id
        ratingPoints
        review
        status
        createdAt
        user {
          id
          name
        }
      }
      stock
      relatedProducts {
        id
        title
        price
        effectivePrice
        media {
          mediaUrl
          altText
        }
      }
    }
  }
`;

// ── CATEGORIES ────────────────────────────────────────────────────────────────

export const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      title
      sku
      description
      media {
        mediaUrl
      }
    }
  }
`;

// ── AUTHENTICATION ────────────────────────────────────────────────────────────

export const SEND_OTP = gql`
  mutation SendOtp($mobilenumber: String!) {
    sendOtp(mobilenumber: $mobilenumber) {
      success
      message
      otp
    }
  }
`;

export const LOGIN_WITH_OTP = gql`
  mutation LoginWithOtp($mobilenumber: String!, $otp: String!) {
    loginWithOtp(mobilenumber: $mobilenumber, otp: $otp) {
      tokens {
        accessToken
        refreshToken
        tokenType
      }
      user {
        id
        name
        mobilenumber
        email
        role
        status
      }
    }
  }
`;

export const LOGIN_WITH_PASSWORD = gql`
  mutation LoginWithPassword($emailOrMobile: String!, $password: String!) {
    loginWithPassword(emailOrMobile: $emailOrMobile, password: $password) {
      tokens {
        accessToken
        refreshToken
        tokenType
      }
      user {
        id
        name
        mobilenumber
        email
        role
        status
      }
    }
  }
`;

export const REFRESH_TOKEN = gql`
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(refreshToken: $refreshToken) {
      tokens {
        accessToken
        refreshToken
        tokenType
      }
      user {
        id
        name
        mobilenumber
        email
        role
        status
      }
    }
  }
`;

// ── USER PROFILE ──────────────────────────────────────────────────────────────

export const GET_ME = gql`
  query GetMe {
    me {
      id
      name
      mobilenumber
      email
      role
      status
      createdAt
    }
  }
`;

export const UPDATE_ME = gql`
  mutation UpdateMe($input: UpdateUserInput!) {
    updateMe(input: $input) {
      id
      name
      mobilenumber
      email
    }
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: UUID!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      id
      name
      mobilenumber
      email
      role
      status
    }
  }
`;

// ── ADDRESSES ────────────────────────────────────────────────────────────────

export const GET_MY_ADDRESSES = gql`
  query GetMyAddresses {
    myAddresses {
      id
      addressLine1
      addressLine2
      landmark
      pincode
      state
      district
      customerName
      phoneNumber
      isPrimary
      latLong
      thirdPartyAppAddress
    }
  }
`;

export const CREATE_USER_ADDRESS = gql`
  mutation CreateUserAddress($input: CreateUserAddressInput!) {
    createUserAddress(input: $input) {
      id
      addressLine1
      addressLine2
      landmark
      pincode
      state
      district
      customerName
      phoneNumber
      isPrimary
    }
  }
`;

export const UPDATE_USER_ADDRESS = gql`
  mutation UpdateUserAddress($id: UUID!, $input: UpdateUserAddressInput!) {
    updateUserAddress(id: $id, input: $input) {
      id
      addressLine1
      addressLine2
      landmark
      pincode
      state
      district
      customerName
      phoneNumber
      isPrimary
    }
  }
`;

export const DELETE_USER_ADDRESS = gql`
  mutation DeleteUserAddress($id: UUID!) {
    deleteUserAddress(id: $id)
  }
`;

// ── CART ─────────────────────────────────────────────────────────────────────

export const GET_MY_CART = gql`
  query GetMyCart {
    myCart {
      id
      userId
      deliveryFee
      deliveryService
      estimatedDays
      deliveryAddressId
      appliedCoupons {
        id
        code
        discountType
        discountValue
      }
      deliveryAddress {
        id
        addressLine1
        addressLine2
        landmark
        pincode
        state
        district
        customerName
        phoneNumber
      }
      items {
        id
        productId
        quantity
        product {
          id
          title
          subtitle
          sku
          price
          effectivePrice
          prices {
            price
            pricingType {
              type
            }
          }
          categories {
            id
            title
            sku
          }
          media {
            mediaUrl
            altText
          }
          attributes {
            id
            attributeValue {
              id
              value
              attribute {
                id
                name
                displayName
              }
            }
          }
        }
      }
      billSummary {
        itemTotal
        discountApplied
        deliveryFee
        tax
        grandTotal
      }
    }
  }
`;

export const ADD_TO_CART = gql`
  mutation AddToCart($productId: UUID!, $quantity: Int!) {
    addToCart(productId: $productId, quantity: $quantity) {
      id
    }
  }
`;

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($productId: UUID!, $quantity: Int!) {
    updateCartItem(productId: $productId, quantity: $quantity) {
      id
    }
  }
`;

export const REMOVE_FROM_CART = gql`
  mutation RemoveFromCart($productId: UUID!) {
    removeFromCart(productId: $productId) {
      id
    }
  }
`;

export const CLEAR_CART = gql`
  mutation ClearCart {
    clearCart {
      id
    }
  }
`;

// ── COUPONS ───────────────────────────────────────────────────────────────────

export const APPLY_COUPON_TO_CART = gql`
  mutation ApplyCouponToCart($code: String!) {
    applyCouponToCart(code: $code) {
      isValid
      errorMessage
      discountApplied
      newTotal
      originalTotal
    }
  }
`;

export const REMOVE_COUPON_FROM_CART = gql`
  mutation RemoveCouponFromCart($code: String!) {
    removeCouponFromCart(code: $code) {
      isValid
      errorMessage
      discountApplied
      newTotal
      originalTotal
    }
  }
`;

export const CLEAR_COUPONS_FROM_CART = gql`
  mutation ClearCouponsFromCart {
    clearCouponsFromCart {
      isValid
      errorMessage
      discountApplied
      newTotal
      originalTotal
    }
  }
`;

export const GET_COUPONS = gql`
  query GetCoupons {
    coupons {
      id
      code
      description
      discountType
      discountValue
      minOrderValue
      maxDiscountAmount
      startDate
      endDate
      isActive
    }
  }
`;

export const SIMULATE_COUPON = gql`
  query SimulateCoupon($code: String!) {
    simulateCoupon(code: $code) {
      isValid
      errorMessage
      discountApplied
      newTotal
      originalTotal
    }
  }
`;

// ── DELIVERY ──────────────────────────────────────────────────────────────────

export const DELIVERY_QUOTES = gql`
  query DeliveryQuotes($addressId: UUID!) {
    deliveryQuotes(addressId: $addressId) {
      serviceName
      deliveryFee
      estimatedDays
    }
  }
`;

export const SELECT_DELIVERY_OPTION = gql`
  mutation SelectDeliveryOption($addressId: UUID!, $serviceName: String!) {
    selectDeliveryOption(addressId: $addressId, serviceName: $serviceName) {
      id
    }
  }
`;

// ── CHECKOUT ──────────────────────────────────────────────────────────────────

export const CHECKOUT_CART = gql`
  mutation CheckoutCart($paymentMethod: String!) {
    checkoutCart(paymentMethod: $paymentMethod) {
      id
      grandTotal
      paymentStatus
      createdAt
    }
  }
`;

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
// Flow: checkoutCart(paymentMethod: "ONLINE") → get orderId
//       initiateOnlinePayment(orderId) → open Razorpay
//       verifyOnlinePayment(...) → confirm order

export const INITIATE_ONLINE_PAYMENT = gql`
  mutation InitiateOnlinePayment($orderId: UUID!) {
    initiateOnlinePayment(orderId: $orderId) {
      key
      amount
      currency
      name
      orderId
    }
  }
`;

export const VERIFY_ONLINE_PAYMENT = gql`
  mutation VerifyOnlinePayment(
    $razorpayPaymentId: String!
    $razorpayOrderId: String!
    $razorpaySignature: String!
  ) {
    verifyOnlinePayment(
      razorpayPaymentId: $razorpayPaymentId
      razorpayOrderId: $razorpayOrderId
      razorpaySignature: $razorpaySignature
    ) {
      id
      grandTotal
      paymentStatus
      createdAt
    }
  }
`;

// ── ORDERS ────────────────────────────────────────────────────────────────────

export const GET_MY_ORDERS = gql`
  query GetMyOrders {
    myOrders {
      id
      userId
      deliveryAddressId
      deliveryService
      deliveryFee
      estimatedDays
      itemTotal
      discountApplied
      tax
      grandTotal
      orderStatus
      paymentStatus
      appliedCoupons
      createdAt
      items {
        id
        productId
        quantity
        unitPrice
        discountApplied
        subtotal
        product {
          id
          title
          price
          media {
            mediaUrl
            altText
          }
        }
      }
      deliveryAddress {
        id
        addressLine1
        addressLine2
        landmark
        pincode
        state
        district
        customerName
        phoneNumber
      }
      returns {
        id
        reason
        status
        refundStatus
        refundAmount
        createdAt
      }
    }
  }
`;

export const GET_ORDER = gql`
  query GetOrder($id: UUID!) {
    order(id: $id) {
      id
      userId
      deliveryAddressId
      deliveryService
      deliveryFee
      estimatedDays
      itemTotal
      discountApplied
      tax
      grandTotal
      orderStatus
      paymentStatus
      appliedCoupons
      createdAt
      updatedAt
      items {
        id
        productId
        quantity
        unitPrice
        discountApplied
        subtotal
        product {
          id
          title
          price
          effectivePrice
          media {
            mediaUrl
            altText
          }
        }
      }
      deliveryAddress {
        id
        addressLine1
        addressLine2
        landmark
        pincode
        state
        district
        customerName
        phoneNumber
      }
      returns {
        id
        reason
        status
        refundStatus
        refundAmount
        createdAt
        items {
          id
          orderItemId
          quantity
          condition
        }
      }
    }
  }
`;

export const REQUEST_ORDER_RETURN = gql`
  mutation RequestOrderReturn($input: RequestReturnInput!) {
    requestOrderReturn(input: $input) {
      id
      reason
      status
      refundStatus
      refundAmount
      createdAt
    }
  }
`;

// ── REVIEWS ───────────────────────────────────────────────────────────────────

export const GET_PRODUCT_REVIEWS = gql`
  query GetProductReviews($productId: UUID!) {
    productReviews(productId: $productId) {
      id
      userId
      productId
      ratingPoints
      review
      status
      createdAt
      user {
        id
        name
      }
    }
  }
`;

export const GET_ORDER_REVIEWS = gql`
  query GetOrderReviews {
    orderReviews {
      id
      userId
      orderId
      ratingPoints
      review
      status
      createdAt
      user {
        id
        name
      }
    }
  }
`;

export const GET_COMPANY_REVIEWS = gql`
  query GetCompanyReviews {
    companyReviews {
      id
      userId
      tenantId
      ratingPoints
      review
      status
      createdAt
      user {
        id
        name
      }
    }
  }
`;

export const CREATE_PRODUCT_REVIEW = gql`
  mutation CreateProductReview($input: CreateProductReviewInput!) {
    createProductReview(input: $input) {
      id
      ratingPoints
      review
      status
      createdAt
    }
  }
`;

export const CREATE_ORDER_REVIEW = gql`
  mutation CreateOrderReview($input: CreateOrderReviewInput!) {
    createOrderReview(input: $input) {
      id
      ratingPoints
      review
      status
      createdAt
    }
  }
`;

export const CREATE_COMPANY_REVIEW = gql`
  mutation CreateCompanyReview($input: CreateCompanyReviewInput!) {
    createCompanyReview(input: $input) {
      id
      ratingPoints
      review
      status
      createdAt
    }
  }
`;

// ── WALLET & REFERRAL ─────────────────────────────────────────────────────────

export const GET_MY_WALLET = gql`
  query GetMyWallet {
    myWallet {
      id
      userId
      points
      createdAt
      updatedAt
      transactions {
        id
        points
        type
        remarks
        orderId
        createdAt
      }
    }
  }
`;

export const GET_MY_REFERRAL = gql`
  query GetMyReferral {
    myReferral {
      id
      userId
      referralPoints
      referralCode
      createdAt
      updatedAt
    }
  }
`;
