import { Suspense } from "react";
import SearchPage from "@/components/SearchPage";

// useSearchParams() inside SearchPage requires a Suspense boundary.
export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <SearchPage />
    </Suspense>
  );
}
