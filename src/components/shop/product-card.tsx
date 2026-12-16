"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { Price } from "@/components/ui/price";
import { WishlistButton } from "./wishlist-button";
import { useAddToCart } from "./use-add-to-cart";
import { isInStock, isOnSale } from "@/lib/product-utils";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  index = 0,
  categoryName,
  aspect = "aspect-[4/5]",
  priority = false,
}: {
  product: Product;
  index?: number;
  categoryName?: string;
  aspect?: string;
  priority?: boolean;
}) {
  const addToCart = useAddToCart();
  const inStock = isInStock(product);
  const badge = !inStock ? "Sold out" : product.badge || (isOnSale(product) ? "Sale" : product.isNewArrival ? "New" : null);

  return (
    <motion.article
      className="group relative"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay: (index % 2) * 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link href={`/product/${product.slug}`} className="block" aria-label={product.name}>
        <div className={`relative overflow-hidden rounded-[18px] bg-mist ${aspect}`}>
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            priority={priority}
            label={categoryName}
            className={`absolute inset-0 size-full transition duration-700 ease-out group-hover:scale-[1.04] ${inStock ? "" : "grayscale-[60%] opacity-80"}`}
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt=""
              className="absolute inset-0 size-full opacity-0 transition duration-700 group-hover:opacity-100 max-md:hidden"
            />
          )}
          {badge && (
            <span
              className={`label absolute left-2.5 top-2.5 -skew-x-6 rounded-[4px] px-2 py-1 font-semibold ${
                !inStock ? "bg-ink text-white" : badge === "Sale" ? "bg-cobalt text-white" : "bg-white text-ink"
              }`}
            >
              {badge}
            </span>
          )}
        </div>
      </Link>
      <WishlistButton productId={product.id} productName={product.name} className="absolute right-2.5 top-2.5" />
      <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
        <Link href={`/product/${product.slug}`} className="min-w-0">
          {categoryName && <p className="label mb-1 text-steel">{categoryName}</p>}
          <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug">{product.name}</h3>
          <Price price={product.price} compareAt={product.compareAtPrice} className="mt-1" />
        </Link>
        <motion.button
          type="button"
          whileTap={{ scale: 0.85, rotate: 90 }}
          disabled={!inStock}
          onClick={() => addToCart(product)}
          aria-label={inStock ? `Add ${product.name} to bag` : `${product.name} is sold out`}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-cobalt disabled:bg-line disabled:text-steel"
        >
          <Plus size={18} strokeWidth={2.2} />
        </motion.button>
      </div>
    </motion.article>
  );
}
