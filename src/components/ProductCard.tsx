import type { FC } from "react";

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

interface ProductCardProps {
  product: Product;
  isRecommended?: boolean;
}

const ProductCard: FC<ProductCardProps> = ({ product, isRecommended }) => (
  <div
    className={`border p-4 rounded-lg shadow-sm hover:shadow-md transition relative ${isRecommended ? "border-teal-500 border-2" : ""
      }`}
  >
    {isRecommended && (
      <div className="absolute -top-2 -right-2 bg-teal-500 text-white text-xs px-2 py-1 rounded-full">
        AI Recommended
      </div>
    )}
    <h3 className="text-lg font-semibold">{product.name}</h3>
    <p className="text-sm text-gray-600 capitalize">{product.category}</p>
    <p className="text-md font-bold mt-2">${product.price}</p>
  </div>
);

export default ProductCard;
