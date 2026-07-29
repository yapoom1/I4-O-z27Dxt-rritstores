export const unstable_instant = {
  prefetch: "static",
  samples: [
    {
      params: { id: "soundpulse-headphones" }
    }
  ]
};

import { Suspense } from "react";
import ProductClient from "./page-client";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

async function ProductContent({ params }: ProductPageProps) {
  const resolvedParams = await params;
  return <ProductClient params={resolvedParams} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductContent params={params} />
    </Suspense>
  );
}
