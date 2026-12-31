import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  askProductQuestion,
  getProductQuestions,
} from "../services/Customer/questionService";

const ProductQuestionsContext = createContext(null);

const PAGE_SIZE = 10;

function getAuthToken() {
  try {
    const stored =
      JSON.parse(sessionStorage.getItem("amihive_auth") || "null") ||
      JSON.parse(localStorage.getItem("amihive_auth") || "null");
    return (
      stored?.token ||
      sessionStorage.getItem("token") ||
      localStorage.getItem("token") ||
      null
    );
  } catch {
    return (
      sessionStorage.getItem("token") ||
      localStorage.getItem("token") ||
      null
    );
  }
}

export function ProductQuestionsProvider({ productId, children }) {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLast, setIsLast] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [mySubmittedQuestions, setMySubmittedQuestions] = useState([]);

  const activeProductIdRef = useRef(productId);
  activeProductIdRef.current = productId;

  const fetchQuestions = useCallback(
    (targetProductId, targetPage = 0, append = false) => {
      if (!targetProductId) {
        setQuestions([]);
        setTotalElements(0);
        setIsLast(true);
        return Promise.resolve();
      }

      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
        setError("");
      }

      return getProductQuestions(targetProductId, {
        page: targetPage,
        size: PAGE_SIZE,
      })
        .then((res) => {
          if (activeProductIdRef.current !== targetProductId) return;
          setQuestions((prev) =>
            append ? [...prev, ...res.content] : res.content
          );
          setPage(res.page);
          setTotalElements(res.totalElements);
          setTotalPages(res.totalPages);
          setIsLast(res.last);
        })
        .catch((err) => {
          if (activeProductIdRef.current !== targetProductId) return;
          setError(err?.message || "Unable to load product questions.");
        })
        .finally(() => {
          if (activeProductIdRef.current !== targetProductId) return;
          setIsLoading(false);
          setIsLoadingMore(false);
        });
    },
    []
  );

  useEffect(() => {
    setQuestions([]);
    setPage(0);
    setTotalElements(0);
    setTotalPages(1);
    setIsLast(true);
    setError("");
    setSubmitError("");
    setSubmitSuccess("");
    setMySubmittedQuestions([]);

    if (productId) {
      fetchQuestions(productId, 0, false);
    }
  }, [productId, fetchQuestions]);

  const loadMoreQuestions = useCallback(() => {
    if (!productId || isLast || isLoadingMore || isLoading) return;
    fetchQuestions(productId, page + 1, true);
  }, [productId, isLast, isLoadingMore, isLoading, page, fetchQuestions]);

  const askQuestion = useCallback(
    (rawText) => {
      setSubmitError("");
      setSubmitSuccess("");

      const token = getAuthToken();
      if (!token) {
        navigate("/login");
        return Promise.resolve({ redirected: true });
      }

      const cleaned = String(rawText || "")
        .replace(/\s+/g, " ")
        .trim();

      if (cleaned.length < 5) {
        setSubmitError("Question must be at least 5 characters.");
        return Promise.resolve({ ok: false });
      }

      if (cleaned.length > 500) {
        setSubmitError("Question is too long (maximum 500 characters).");
        return Promise.resolve({ ok: false });
      }

      if (!productId || isSubmitting) {
        return Promise.resolve({ ok: false });
      }

      setIsSubmitting(true);

      return askProductQuestion(productId, cleaned)
        .then((created) => {
          setSubmitSuccess(
            "Your question has been submitted. Your question will appear after we answer it."
          );
          if (created && created.id) {
            setMySubmittedQuestions((prev) => [created, ...prev]);
          }
          return { ok: true, data: created };
        })
        .catch((err) => {
          if (err?.status === 401) {
            navigate("/login");
            return { ok: false, redirected: true };
          }
          setSubmitError(
            err?.message || "Could not submit your question. Please try again."
          );
          return { ok: false, error: err };
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    },
    [productId, isSubmitting, navigate]
  );

  const clearSubmitFeedback = useCallback(() => {
    setSubmitError("");
    setSubmitSuccess("");
  }, []);

  const value = useMemo(
    () => ({
      productId,
      questions,
      page,
      totalElements,
      totalPages,
      isLast,
      isLoading,
      isLoadingMore,
      error,
      isSubmitting,
      submitError,
      submitSuccess,
      mySubmittedQuestions,
      isAuthenticated: Boolean(getAuthToken()),
      fetchQuestions,
      loadMoreQuestions,
      askQuestion,
      clearSubmitFeedback,
    }),
    [
      productId,
      questions,
      page,
      totalElements,
      totalPages,
      isLast,
      isLoading,
      isLoadingMore,
      error,
      isSubmitting,
      submitError,
      submitSuccess,
      mySubmittedQuestions,
      fetchQuestions,
      loadMoreQuestions,
      askQuestion,
      clearSubmitFeedback,
    ]
  );

  return (
    <ProductQuestionsContext.Provider value={value}>
      {children}
    </ProductQuestionsContext.Provider>
  );
}

export function useProductQuestions() {
  const ctx = useContext(ProductQuestionsContext);
  if (!ctx) {
    throw new Error(
      "useProductQuestions must be used within a ProductQuestionsProvider"
    );
  }
  return ctx;
}

export default ProductQuestionsContext;
