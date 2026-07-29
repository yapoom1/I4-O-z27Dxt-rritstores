export const unstable_instant = {
  prefetch: "static",
  samples: [
    {
      params: { id: "audio" }
    }
  ]
};

import { Suspense } from "react";
import CategoryClient from "./page-client";

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

async function CategoryContent({ params }: CategoryPageProps) {
  const resolvedParams = await params;
  return <CategoryClient params={resolvedParams} />;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={null}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
