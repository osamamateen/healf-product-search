import type { ApiProduct } from "@/types/api";
import { CURRENCY_SYMBOL } from "@/lib/constants";

export default function ProductCard({ product }: { product: ApiProduct }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex-1">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
          {product.vendor}
        </p>
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
          {product.title}
        </h3>
        {product.description && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
            {product.description}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        <span className="font-bold text-gray-900">
          {product.price > 0 ? `${CURRENCY_SYMBOL}${product.price.toFixed(2)}` : "—"}
        </span>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            product.available
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {product.available ? "In stock" : "Out of stock"}
        </span>
      </div>
    </div>
  );
}
