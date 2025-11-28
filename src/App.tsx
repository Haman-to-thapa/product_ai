import { useState } from "react";
import { products } from "./data/products";
import ProductCard from "./components/ProductCard";
import RecommendationInput from "./components/RecommendationInput";

export default function App() {
  const [recommendedIds, setRecommendedIds] = useState<number[]>([]);

  const filteredProducts =
    recommendedIds.length === 0
      ? products
      : products.filter((p) => recommendedIds.includes(p.id));

  const clearRecommendations = () => setRecommendedIds([]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-2">AI Product Recommendation</h1>
      <p className="text-center text-gray-600 mb-8">
        Describe what you're looking for and get AI-powered recommendations
      </p>

      <RecommendationInput onRecommend={setRecommendedIds} />

      {recommendedIds.length > 0 && (
        <div className="text-center mt-4">
          <button
            onClick={clearRecommendations}
            className="text-sm text-gray-600 hover:text-gray-800 underline"
          >
            Show all products
          </button>
          <p className="text-sm text-gray-500 mt-1">
            Showing {filteredProducts.length} recommended products
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
        {filteredProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            isRecommended={recommendedIds.includes(p.id)}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center mt-10">
          <p className="text-gray-500">No products found. Try a different search.</p>
        </div>
      )}
    </div>
  );
}
