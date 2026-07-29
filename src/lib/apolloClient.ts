import { ApolloClient, InMemoryCache, HttpLink, from } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";

// Use the configured GraphQL endpoint directly to avoid proxy confusion.
const graphqlEndpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://127.0.0.1:8000/graphql";

const httpLink = new HttpLink({
  uri: graphqlEndpoint,
});

const authAndTenantLink = setContext((_, { headers }) => {
  let token: string | null = null;

  if (typeof window !== "undefined") {
    token = localStorage.getItem("accessToken");
  }

  const customHeaders: Record<string, string> = {};
  
  // Explicitly pass the tenant ID from .env
  if (process.env.NEXT_PUBLIC_TENANT_ID) {
    customHeaders["X-Tenant-ID"] = process.env.NEXT_PUBLIC_TENANT_ID;
  }

  if (typeof window !== "undefined") {
    customHeaders["X-Forwarded-Host"] = window.location.hostname;
    customHeaders["X-Original-Host"] = window.location.hostname;
    customHeaders["X-Tenant-Host"] = window.location.hostname;
  }

  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    },
  };
});

const errorLink = onError(({ graphQLErrors }: any) => {
  if (graphQLErrors) {
    for (const err of graphQLErrors) {
      const msg = err.message || "";

      if (
        msg.includes("Not authenticated") ||
        msg.includes("Signature has expired") ||
        msg.includes("Unauthorized") ||
        msg.includes("tenant")
      ) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.dispatchEvent(new Event("auth-expired"));
        }
      }
    }
  }
});

export const client = new ApolloClient({
  link: from([authAndTenantLink, errorLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "cache-and-network",
    },
  },
});