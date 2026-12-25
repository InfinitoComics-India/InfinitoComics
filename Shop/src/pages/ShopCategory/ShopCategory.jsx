import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ChevronDown, ChevronUp, Heart, ShoppingCart } from "lucide-react";
import { toast } from "react-toastify";
import {
  fetchCategories,
  fetchProductsByCategory,
} from "../../services/productService";
import { isInWishlist, toggleWishlist } from "../../services/wishlistService";
import { addToCart } from "../../redux/cartSlice";

// Sidebar filter definitions. Sort options and generic filter categories are
// kept static because they don't depend on backend data — the actual product
// list, category name, and filter results all come from the API.
const defaultFilterSections = [
  { key: "shopFor", label: "Shop For", options: ["Men", "Women", "Unisex"] },
  { key: "price", label: "Price", options: ["Under ₹500", "₹500 - ₹1000", "₹1000 - ₹2000", "Above ₹2000"] },
  { key: "discounts", label: "Discounts", options: ["10% and above", "25% and above", "50% and above"] },
  { key: "sizes", label: "Sizes", options: ["XS", "S", "M", "L", "XL", "XXL"] },
  { key: "reviews", label: "Reviews", options: ["4★ and above", "3★ and above"] },
];

const PAGE_SIZE = 12;

// Product card image with a graceful fallback when the URL fails (broken
// upload, wrong MIME, missing file on Render).
const ProductImage = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={`${className || ""} flex items-center justify-center text-gray-400 text-sm`}>
        Product Image
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

const CategoryProductCard = ({ product, navigate }) => {
  const dispatch = useDispatch();
  const pid = product.slug || product._id || product.id;
  const [inWish, setInWish] = useState(() => isInWishlist(product._id || product.id));

  useEffect(() => {
    const handleUpdate = () => setInWish(isInWishlist(product._id || product.id));
    window.addEventListener("wishlist_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("wishlist_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [product._id, product.id]);

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    const added = toggleWishlist(product);
    setInWish(added);
    if (added) {
      toast.success("Added to Wishlist!");
    } else {
      toast.info("Removed from Wishlist");
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (product.trackInventory && product.availableStock <= 0) { toast.error("This product is out of stock."); return; }
    if (product.variants?.length) { navigate(`/product/${pid}`); return; }
    const cleanPrice = Number(product.price ?? 0);
    const cleanMrp = Number(product.mrp ?? cleanPrice);
    const effectiveSize = (Array.isArray(product.sizes) && product.sizes[0]) || "Standard";
    const itemSku = String(product.sku || "").trim();
    const itemImage = product.image || "";

    dispatch(
      addToCart({
        productId: product._id || product.id,
        size: effectiveSize,
        sku: itemSku,
        quantity: 1,
        variant: {
          size: effectiveSize,
          price: cleanPrice,
        },
        product: {
          id: product._id || product.id,
          name: product.name || "INFINITO",
          title: product.title || product.name || "INFINITO",
          price: cleanPrice,
          mrp: cleanMrp,
          sku: itemSku,
          image: itemImage,
          description: product.description || "Special Edition INFINITO merchandise.",
          rating: product.rating || 0,
          availableStock: product.availableStock,
          trackInventory: product.trackInventory,
        },
      })
    );
    toast.success(`Added ${product.title || product.name || "item"} to cart!`);
  };

  return (
    <div
      onClick={() => navigate(`/product/${pid}`)}
      className="cursor-pointer group border border-gray-200 rounded-md overflow-hidden hover:shadow-lg transition-shadow bg-white relative flex flex-col justify-between"
    >
      <div className="relative w-full h-[280px] bg-gray-100 flex items-center justify-center overflow-hidden">
        <ProductImage
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Floating Action Buttons: Cart & Wishlist */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.trackInventory && product.availableStock <= 0}
            className="w-8 h-8 rounded-full bg-white/85 hover:bg-white text-gray-700 hover:text-[#DD1215] flex items-center justify-center transition shadow-md cursor-pointer"
            title="Add to Cart"
            aria-label="Add to Cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition shadow-md cursor-pointer ${inWish
                ? "bg-[#DD1215] text-white scale-110"
                : "bg-white/85 hover:bg-white text-gray-700 hover:text-[#DD1215]"
              }`}
            title={inWish ? "Remove from Wishlist" : "Save to Wishlist"}
            aria-label={inWish ? "Remove from Wishlist" : "Save to Wishlist"}
          >
            <Heart className={`w-4 h-4 ${inWish ? "fill-white text-white" : ""}`} />
          </button>
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-widest text-[#DD1215] font-bold">
          {product.name}
        </p>
        <p className="text-sm text-gray-800 mt-1 line-clamp-1">{product.title}</p>
        <p className="text-lg font-bold mt-2">Rs.{product.price}/-</p>
      </div>
    </div>
  );
};

const ShopCategory = () => {
  const navigate = useNavigate();
  const { categoryName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = (searchParams.get("search") || "").trim().toLowerCase();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryLabel, setCategoryLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  const [openSections, setOpenSections] = useState({
    category: true,
    shopFor: false,
    price: false,
    discounts: false,
    sizes: false,
    reviews: false,
  });
  const [selected, setSelected] = useState({});
  const [showSort, setShowSort] = useState(false);
  const [sortBy, setSortBy] = useState("Recommended");
  const [page, setPage] = useState(1);

  // Load products for this category + resolve the category display name.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setCatalogError(false);
      setPage(1);
      try {
        const [prods, cats] = await Promise.all([
          fetchProductsByCategory(categoryName),
          fetchCategories(),
        ]);
        if (cancelled) return;

        setCategories(Array.isArray(cats) ? cats : []);

        const isAll = !categoryName || categoryName.toLowerCase() === "all";
        const cleanName = String(categoryName || "").toLowerCase().trim();
        const normalize = (s) => String(s || "").toLowerCase().replace(/[-\s_]/g, "");
        const normalizedTarget = normalize(cleanName);

        const match = Array.isArray(cats)
          ? cats.find((c) => {
            const cSlug = String(c.slug || "").toLowerCase().trim();
            const cName = String(c.name || "").toLowerCase().trim();
            const cId = String(c._id || c.id || "").toLowerCase().trim();
            return (
              cSlug === cleanName ||
              cName === cleanName ||
              cId === cleanName ||
              normalize(cSlug) === normalizedTarget ||
              normalize(cName) === normalizedTarget
            );
          })
          : null;

        setCategoryLabel(isAll ? "All Products" : (match?.name || categoryName));
        setProducts(Array.isArray(prods) ? prods : []);
        setCategories(Array.isArray(cats) ? cats : []);
      } catch (err) {
        console.error("Failed to load products for category:", err);
        if (!cancelled) {
          setProducts([]);
          setCatalogError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categoryName, catalogAttempt]);

  // Dynamic filter sections with real Category options
  const filterSections = useMemo(() => {
    const fromApi = (categories || []).map((c) => c.name?.trim()).filter(Boolean);
    const fromProds = (products || [])
      .map((p) => (p.category?.name || p.categoryName || (typeof p.category === "string" ? p.category : "") || "")?.trim())
      .filter(Boolean);
    const combined = Array.from(new Set([...fromApi, ...fromProds]));
    const finalOptions = combined;

    const categorySection = {
      key: "category",
      label: "Category",
      options: finalOptions,
    };

    return [categorySection, ...defaultFilterSections];
  }, [categories, products]);

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleOption = (section, option) => {
    setSelected((prev) => {
      const current = prev[section] || [];
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      return { ...prev, [section]: next };
    });
    setPage(1);
  };

  // Apply filters client-side (Category, Sizes, Price, Discounts, Shop For), plus sort choice.
  const visibleProducts = useMemo(() => {
    let list = [...products];
    if (search) list = list.filter(p => [p.title, p.name, p.description, p.sku, p.categoryName, ...(p.variants || []).map(v => v.sku)].some(value => String(value || "").toLowerCase().includes(search)));

    // Filter by Category
    const selectedCats = selected.category || [];
    if (selectedCats.length > 0) {
      list = list.filter((p) => {
        const catStr = String(
          p.categoryName || p.categorySlug || p.category?.name || p.category || ""
        ).toLowerCase();
        return selectedCats.some((c) => catStr.includes(c.toLowerCase()));
      });
    }

    // Filter by Sizes
    const selectedSizes = selected.sizes || [];
    if (selectedSizes.length > 0) {
      list = list.filter((p) => {
        const directSizes = (p.sizes || []).map((s) => String(s).toUpperCase());
        const variantSizes = (p.variants || []).map((v) =>
          String(v.size || v.value || v.name || "").toUpperCase()
        );
        const combinedSizes = [...directSizes, ...variantSizes];
        return selectedSizes.some((s) => combinedSizes.includes(s.toUpperCase()));
      });
    }

    // Filter by Shop For
    const selectedShopFor = selected.shopFor || [];
    if (selectedShopFor.length > 0) {
      list = list.filter((p) => {
        const text = `${p.title || ""} ${p.name || ""} ${p.description || ""} ${p.categoryName || ""
          }`.toLowerCase();
        return selectedShopFor.some((sf) => {
          const target = sf.toLowerCase();
          if (target === "unisex") return text.includes("unisex");
          if (target === "women")
            return text.includes("women") || text.includes("female") || text.includes("girl");
          if (target === "men") return text.includes("men") && !text.includes("women");
          return true;
        });
      });
    }

    // Filter by Discounts
    const selectedDiscounts = selected.discounts || [];
    if (selectedDiscounts.length > 0) {
      list = list.filter((p) => {
        const price = Number(p.price) || 0;
        const mrp = Number(p.mrp) || price;
        const disc = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
        return selectedDiscounts.some((d) => {
          if (d.includes("50%")) return disc >= 50;
          if (d.includes("25%")) return disc >= 25;
          if (d.includes("10%")) return disc >= 10;
          return true;
        });
      });
    }

    // Filter by Price range
    const priceRanges = selected.price || [];
    if (priceRanges.length > 0) {
      list = list.filter((p) => {
        const price = Number(p.price) || 0;
        return priceRanges.some((label) => {
          if (label === "Under ₹500") return price < 500;
          if (label === "₹500 - ₹1000") return price >= 500 && price <= 1000;
          if (label === "₹1000 - ₹2000") return price > 1000 && price <= 2000;
          if (label === "Above ₹2000") return price > 2000;
          return true;
        });
      });
    }

    switch (sortBy) {
      case "Price (Low to High)":
        list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
        break;
      case "Price (High to Low)":
        list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
        break;
      default:
        break;
    }

    return list;
  }, [products, selected, sortBy, search]);

  useEffect(() => { setPage(1); }, [search]);

  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE));
  const pagedProducts = visibleProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="w-full bg-white text-black">
      <div className="max-w-[1200px] mx-auto px-4 md:px-12 py-8">
        <div className="flex gap-6">
          {/* ── Filter sidebar ─────────────────────────────── */}
          <aside className="hidden md:block w-[280px] flex-shrink-0 bg-white border border-gray-200 rounded-md h-fit sticky top-32">
            <div className="px-5 py-4 border-b border-gray-200">
              <h3 className="text-xl font-bold">Filters</h3>
            </div>

            {filterSections.map((section) => (
              <div key={section.key} className="border-b border-gray-200">
                <button
                  onClick={() => toggleSection(section.key)}
                  className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <span className="text-base font-semibold">{section.label}</span>
                  {openSections[section.key] ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
                {openSections[section.key] && (
                  <div className="px-5 pb-4 space-y-2">
                    {section.options.map((opt) => {
                      const isSelected = (selected[section.key] || []).includes(opt);
                      return (
                        <label
                          key={opt}
                          className="flex items-center gap-3 cursor-pointer text-sm text-gray-700 hover:text-black"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleOption(section.key, opt)}
                            className="w-4 h-4 accent-[#DD1215]"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </aside>

          {/* ── Main content ───────────────────────────────── */}
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl md:text-3xl font-bold">{search ? `Search results for “${search}”` : categoryLabel || "All Products"}</h1>
              {search && <button className="text-sm underline" onClick={() => setSearchParams({})}>Clear search</button>}

              <div className="relative">
                <button
                  onClick={() => setShowSort(!showSort)}
                  className="flex items-center gap-3 px-5 py-3 border border-gray-300 rounded-md hover:border-gray-400 transition text-sm"
                >
                  <span className="font-medium">Sort By</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showSort && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-gray-200 rounded-md shadow-lg z-20 py-2">
                    {[
                      "Recommended",
                      "Price (Low to High)",
                      "Price (High to Low)",
                    ].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setSortBy(opt);
                          setShowSort(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-sm text-left"
                      >
                        <input
                          type="checkbox"
                          checked={sortBy === opt}
                          readOnly
                          className="w-4 h-4 accent-[#DD1215]"
                        />
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-[#DD1215]" />
                <p className="mt-4 text-gray-500">Loading products…</p>
              </div>
            ) : catalogError ? (
              <div className="text-center py-16" role="alert">
                <p>Products are temporarily unavailable.</p>
                <button onClick={() => setCatalogAttempt((attempt) => attempt + 1)} className="mt-4 px-6 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50">Try again</button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-500">{search ? "No matching products found." : "No products match your selection."}</p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-4 px-6 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
                >
                  Browse all categories
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {pagedProducts.map((p) => (
                  <CategoryProductCard
                    key={p._id || p.id}
                    product={p}
                    navigate={navigate}
                  />
                ))}
              </div>
            )}

            {/* Pagination — only show when there's more than a page of results */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-12">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-6 py-3 border border-gray-300 rounded-md text-sm font-medium hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  &lt;&lt; Prev
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`w-10 h-10 flex items-center justify-center rounded-md text-sm font-medium transition ${page === n
                          ? "bg-black text-white"
                          : "border border-gray-300 hover:border-gray-400"
                        }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-6 py-3 border border-gray-300 rounded-md text-sm font-medium hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next &gt;&gt;
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ShopCategory;
