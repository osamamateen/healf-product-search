import { LOADING_SKELETON_COUNT } from "@/lib/constants";

export default function LoadingState() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: LOADING_SKELETON_COUNT }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse"
        >
          <div className="h-3 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-1" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
          <div className="h-3 bg-gray-100 rounded w-full mb-1" />
          <div className="h-3 bg-gray-100 rounded w-5/6" />
          <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-100">
            <div className="h-5 bg-gray-200 rounded w-16" />
            <div className="h-5 bg-gray-100 rounded-full w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
