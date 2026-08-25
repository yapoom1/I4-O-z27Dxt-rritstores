import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";

export async function POST(req: NextRequest) {
  return handleProxy(req);
}

export async function GET(req: NextRequest) {
  return handleProxy(req);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

async function handleProxy(req: NextRequest): Promise<NextResponse> {
  const targetUrl = process.env.NEXT_PUBLIC_GRAPHQL_URL || process.env.VITE_GRAPHQL_ENDPOINT || "http://127.0.0.1:8000/graphql";
  const url = new URL(targetUrl);
  
  // Extract client Host header (e.g. test-store-1901.gubera.com:3000)
  const clientHost = req.headers.get("host") || url.host;

  const method = req.method;
  const bodyText = method === "POST" ? await req.text() : "";

  return new Promise<NextResponse>((resolve) => {
    const headers: Record<string, string> = {
      "Host": clientHost,
    };

    // Forward relevant incoming headers to backend
    req.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      // Skip headers that we override or that are connection-specific
      if (
        lowerKey !== "host" &&
        lowerKey !== "content-length" &&
        lowerKey !== "connection" &&
        lowerKey !== "accept-encoding"
      ) {
        headers[key] = value;
      }
    });

    if (method === "POST" && bodyText) {
      headers["Content-Type"] = req.headers.get("content-type") || "application/json";
      headers["Content-Length"] = String(Buffer.byteLength(bodyText));
    }

    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === "https:" ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: headers,
    };

    const httpModule = url.protocol === "https:" ? https : http;
    const proxyReq = httpModule.request(options, (proxyRes) => {
      let data = "";
      proxyRes.on("data", (chunk) => {
        data += chunk;
      });
      proxyRes.on("end", () => {
        const responseHeaders = new Headers();
        
        // Forward all headers from the backend except cookies or connection headers
        Object.entries(proxyRes.headers).forEach(([key, value]) => {
          if (value !== undefined) {
            if (Array.isArray(value)) {
              value.forEach((v) => responseHeaders.append(key, v));
            } else {
              responseHeaders.set(key, value);
            }
          }
        });

        resolve(
          new NextResponse(data, {
            status: proxyRes.statusCode,
            headers: responseHeaders,
          })
        );
      });
    });

    proxyReq.on("error", (err) => {
      console.error("Proxy request error:", err);
      resolve(
        NextResponse.json(
          {
            errors: [
              {
                message: `Failed to contact backend: ${err.message}`,
              },
            ],
          },
          { status: 502 }
        )
      );
    });

    if (method === "POST" && bodyText) {
      proxyReq.write(bodyText);
    }
    proxyReq.end();
  });
}
