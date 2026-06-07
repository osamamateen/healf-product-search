type Props = { hasFilters: boolean };

export default function EmptyState({ hasFilters }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-4xl mb-4">🔍</div>
      <p className="text-gray-700 font-medium mb-1">
        {hasFilters ? "No products matched your filters" : "No products found"}
      </p>
      <p className="text-sm text-gray-500">
        {hasFilters
          ? "Try adjusting your search or filters."
          : "Try a different search term."}
      </p>
    </div>
  );
}
