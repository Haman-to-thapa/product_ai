import { useState } from "react";
import { products } from "../data/products";

interface Props {
  onRecommend: (ids: number[]) => void;
}

export default function RecommendationInput({ onRecommend }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  const getRecommendations = async () => {
    if (!query.trim()) return;

    setLoading(true);

    try {
      const req = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            {
              role: "system",
              content: `You are a product recommendation engine. Analyze the user query against these products and return ONLY product IDs that match.

PRODUCTS:
${products.map(p => `ID: ${p.id}, Name: ${p.name}, Price: $${p.price}, Category: ${p.category}`).join('\n')}

RULES:
1. Return ONLY a JSON array of numbers like: [1, 2, 3]
2. No explanations, no text, just the array
3. If no products match, return empty array: []
4. Consider price filters (e.g., "under $500" means price <= 500)
5. Consider categories and keywords`
            },
            {
              role: "user",
              content: `Query: "${query}"`
            },
          ],
          temperature: 0.1,
          max_tokens: 50,
          response_format: { type: "json_object" }
        }),
      });

      if (!req.ok) {
        throw new Error(`API error: ${req.status}`);
      }

      const res = await req.json();
      console.log("API Response:", res);

      const content = res.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error("No content in response");
      }

      let recommendedIds: number[] = [];

      try {

        const parsed = JSON.parse(content);

        if (Array.isArray(parsed)) {
          recommendedIds = parsed;
        } else if (parsed.products) {
          recommendedIds = parsed.products;
        } else if (parsed.recommendedIds) {
          recommendedIds = parsed.recommendedIds;
        } else if (parsed.ids) {
          recommendedIds = parsed.ids;
        } else {

          const arrays = Object.values(parsed).filter(val => Array.isArray(val));
          if (arrays.length > 0) {
            recommendedIds = arrays[0] as number[];
          }
        }
      } catch (parseError) {
        console.log("JSON parse failed, trying text extraction");


        const text = content;
        const numbers = text.match(/\d+/g);
        if (numbers) {
          recommendedIds = numbers.map(Number).filter((id: number) =>
            id >= 1 && id <= products.length
          );

        }
      }

      // Final fallback: Manual filtering based on query
      if (recommendedIds.length === 0) {
        console.log("Using manual filtering fallback");
        recommendedIds = manualFilterProducts(query);
      }

      console.log("Final recommended IDs:", recommendedIds);
      onRecommend(recommendedIds);

    } catch (error) {
      console.error("Error getting recommendations:", error);

      const fallbackIds = manualFilterProducts(query);
      onRecommend(fallbackIds);
    } finally {
      setLoading(false);
    }
  };


  const manualFilterProducts = (userQuery: string): number[] => {
    const query = userQuery.toLowerCase();

    return products
      .filter(product => {
        // Price filtering
        const priceMatch = query.match(/(under|less than|below|\$)\s*(\d+)/);
        if (priceMatch) {
          const maxPrice = parseInt(priceMatch[2]);
          if (product.price > maxPrice) return false;
        }

        // Category filtering
        if (query.includes('phone') && !query.includes('laptop')) {
          if (product.category !== 'phone') return false;
        }
        if (query.includes('laptop') && !query.includes('phone')) {
          if (product.category !== 'laptop') return false;
        }

        // Brand filtering
        if (query.includes('apple') || query.includes('iphone')) {
          if (!product.name.toLowerCase().includes('iphone')) return false;
        }
        if (query.includes('samsung')) {
          if (!product.name.toLowerCase().includes('samsung')) return false;
        }
        if (query.includes('oneplus')) {
          if (!product.name.toLowerCase().includes('oneplus')) return false;
        }
        if (query.includes('macbook') || query.includes('mac')) {
          if (!product.name.toLowerCase().includes('macbook')) return false;
        }
        if (query.includes('hp')) {
          if (!product.name.toLowerCase().includes('hp')) return false;
        }

        if (query.includes('budget') || query.includes('cheap')) {
          if (product.price > 500) return false;
        }

        return true;
      })
      .map(product => product.id);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      getRecommendations();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mt-6 flex gap-3">
      <input
        className="flex-1 border px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
        placeholder="I want a phone under $500"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={loading}
      />

      <button
        onClick={getRecommendations}
        disabled={loading || !query.trim()}
        className="bg-teal-600 text-white px-5 py-2 rounded-md hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Thinking..." : "Ask AI"}
      </button>
    </div>
  );
}