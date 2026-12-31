import { useState, useEffect, useRef, useCallback } from "react";
import { getProducts } from "../services/Customer/productListService";
import { toCardProduct } from "../services/Customer/mappers";

/**
 * Maps UI sort labels to API sort parameters.
 * "Featured" uses relevance, so a search shows the best match first.
 * Without a search text the backend falls back to newest first.
 */
export function mapSortToApi(label) {
  if (!label) return "relevance";
  const str = String(label).toLowerCase();
  if (str.includes("low to high") || str.includes("price_asc")) return "price_asc";
  if (str.includes("high to low") || str.includes("price_desc")) return "price_desc";
  if (str.includes("a to z") || str === "name") return "name";
  if (str.includes("rating")) return "rating";
  if (str.includes("newest")) return "newest";
  return "relevance";
}

/**
 * Fetches and paginates products from GET /search/products
 */
export function useProductList(filters = {}) {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(0); // page starts at 0
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);

  const {
    q = "",
    category = "",
    brand = "",
    movement = "",
    strap = "",
    minPrice,
    maxPrice,
    inStock = false,
    sort = "Featured Chronometry",
    size = 12,
  } = filters;

  // Reset to page 0 whenever any filter, sort, or search text changes
  const filterKey = JSON.stringify([q, category, brand, movement, strap, minPrice, maxPrice, inStock, sort]);
  const prevKeyRef = useRef(filterKey);
  useEffect(() => {
    if (prevKeyRef.current !== filterKey) {
      prevKeyRef.current = filterKey;
      setPage(0);
    }
  }, [filterKey]);

  const fetchProducts = useCallback(
    (targetPage = 0) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);

      getProducts(
        {
          q,
          category,
          brand,
          movement,
          strap,
          minPrice,
          maxPrice,
          inStock: Boolean(inStock),
          sort: mapSortToApi(sort),
          page: targetPage,
          size,
        },
        { signal: controller.signal }
      )
        .then((res) => {
          if (controller.signal.aborted) return;

          const rawItems = res?.items || [];
          setItems(rawItems.map(toCardProduct).filter(Boolean));
          setTotalItems(res?.totalItems || 0);
          setTotalPages(res?.totalPages || 1);
          if (res?.page !== undefined && res.page !== targetPage) {
            setPage(res.page);
          }
        })
        .catch((err) => {
          if (
            controller.signal.aborted ||
            err?.raw?.name === "CanceledError" ||
            err?.raw?.code === "ERR_CANCELED" ||
            err?.message === "canceled"
          ) {
            return;
          }
          setError(err);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    },
    [q, category, brand, movement, strap, minPrice, maxPrice, inStock, sort, size]
  );

  useEffect(() => {
    fetchProducts(page);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchProducts, page]);

  const hasMore = page + 1 < totalPages;

  const loadMore = () => {
    if (hasMore && !loading) {
      setPage((p) => p + 1);
    }
  };

  const handleSetPage = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  return {
    items,
    totalItems,
    totalPages,
    page,
    loading,
    error,
    hasMore,
    loadMore,
    setPage: handleSetPage,
    refetch: () => fetchProducts(page),
  };
}

export default useProductList;