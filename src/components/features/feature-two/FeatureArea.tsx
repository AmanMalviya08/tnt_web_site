import { Link, useNavigate } from "react-router-dom";
import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import ReactPaginate from "react-paginate";
import FeatureTop from "./FeatureTop";
import FeatureSidebar from "./FeatureSidebar";
import { addToWishlist } from "../../../redux/features/WishlistWorking";
import {
  fetchPlaces,
  selectPlaces,
  selectPagination,
  selectPlacesLoading,
  selectCardLoading,
  selectPlacesError,
  selectNoResults,
  selectSelectedFilters,
  selectIsListView,
} from "../../../redux/features/placeSlice";
import thumbnailImage from "./../../../../public/assets/img/banner/thumb.jpg";
import toast from "react-hot-toast";

// ─── Filter badge config ───
const FILTER_BADGE_CONFIG: {
  key: "cities" | "countries" | "ratings" | "durations" | "prices";
  label: string;
}[] = [
  { key: "cities", label: "Cities" },
  { key: "countries", label: "Countries" },
  { key: "ratings", label: "Ratings" },
  { key: "durations", label: "Durations" },
  { key: "prices", label: "Prices" },
];

// ─── Card Skeleton (defined outside to avoid re-creation every render) ───
const CardSkeleton = () => (
  <div className="col-xxl-4 col-xl-6 col-lg-6 col-md-6 tg-grid-full">
    <div className="tg-listing-card-item mb-30" style={{ overflow: "hidden" }}>
      <div
        style={{
          height: "200px",
          width: "100%",
          backgroundColor: "#e5e7eb",
          borderRadius: "16px",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
      <div style={{ padding: "16px 8px 8px" }}>
        <div
          style={{
            height: "14px",
            width: "75%",
            backgroundColor: "#e5e7eb",
            borderRadius: "6px",
            marginBottom: "10px",
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
        <div
          style={{
            height: "12px",
            width: "50%",
            backgroundColor: "#e5e7eb",
            borderRadius: "6px",
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  </div>
);

// ─── Full page loading skeleton ───
const PageLoadingSkeleton = () => (
  <div className="tg-listing-grid-area mb-85 mt-40">
    <div className="container">
      <div className="row">
        {/* Sidebar skeleton */}
        <div className="col-xl-3 col-lg-4 order-last order-lg-first">
          <div className="tg-filter-sidebar mb-40" style={{ padding: "20px" }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} style={{ marginBottom: "24px" }}>
                <div
                  style={{
                    height: "16px",
                    width: "60%",
                    backgroundColor: "#e5e7eb",
                    borderRadius: "6px",
                    marginBottom: "12px",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
                {[1, 2, 3].map((j) => (
                  <div
                    key={j}
                    style={{
                      height: "12px",
                      width: `${70 - j * 10}%`,
                      backgroundColor: "#f3f4f6",
                      borderRadius: "4px",
                      marginBottom: "8px",
                      animation: "pulse 1.5s ease-in-out infinite",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        {/* Cards skeleton */}
        <div className="col-xl-9 col-lg-8">
          <div className="tg-listing-item-box-wrap ml-10">
            <div className="row">
              {Array.from({ length: 9 }).map((_, idx) => (
                <CardSkeleton key={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

    <style>{`
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.4; }
      }
    `}</style>
  </div>
);

// ─── Error State Component ───
const ErrorState = ({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) => (
  <div
    className="text-center"
    style={{
      padding: "60px 20px",
      maxWidth: "480px",
      margin: "40px auto",
    }}
  >
    <div
      style={{
        width: "72px",
        height: "72px",
        borderRadius: "50%",
        backgroundColor: "#fef2f2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
      }}
    >
      <i
        className="fa-solid fa-triangle-exclamation"
        style={{ fontSize: "28px", color: "#ef4444" }}
      />
    </div>
    <h4 style={{ marginBottom: "8px", color: "#1f2937" }}>
      Something went wrong
    </h4>
    <p
      style={{
        color: "#6b7280",
        marginBottom: "24px",
        fontSize: "14px",
        lineHeight: "1.5",
      }}
    >
      {error || "We couldn't load the packages. Please check your connection and try again."}
    </p>
    <button
      onClick={onRetry}
      className="tg-btn"
      style={{
        padding: "10px 28px",
        fontSize: "0.9rem",
        cursor: "pointer",
      }}
    >
      <i className="fa-solid fa-rotate-right" style={{ marginRight: "8px" }} />
      Try Again
    </button>
  </div>
);

// ─── No Results State Component ───
const NoResultsState = () => (
  <div
    className="text-center"
    style={{
      padding: "50px 20px",
    }}
  >
    <div
      style={{
        width: "72px",
        height: "72px",
        borderRadius: "50%",
        backgroundColor: "#f0f9ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
      }}
    >
      <i
        className="fa-solid fa-magnifying-glass"
        style={{ fontSize: "28px", color: "#3b82f6" }}
      />
    </div>
    <h4 style={{ marginBottom: "8px", color: "#1f2937" }}>No Packages Found</h4>
    <p style={{ color: "#6b7280", fontSize: "14px" }}>
      Try adjusting your filters or search criteria to find more packages.
    </p>
  </div>
);

// ─── Main Component ───
const FeatureArea = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux State
  const products = useSelector(selectPlaces);
  const pagination = useSelector(selectPagination);
  const loading = useSelector(selectPlacesLoading);
  const cardLoading = useSelector(selectCardLoading);
  const error = useSelector(selectPlacesError);
  const noResults = useSelector(selectNoResults);
  const activeFilters = useSelector(selectSelectedFilters);
  const isListView = useSelector(selectIsListView);

  // Sort products by createdAt (most recent first)
  const sortedProducts = [...(products || [])].sort(
    (a, b) => {
      const getTime = (d?: string) => (d ? new Date(d).getTime() : 0);
      return (
        getTime((b as unknown as Record<string, unknown>).createdAt as string | undefined) -
        getTime((a as unknown as Record<string, unknown>).createdAt as string | undefined)
      );
    }
  );

  // Initial data fetch
  useEffect(() => {
    dispatch(fetchPlaces({ page: 1, filters: {}, isInitial: true }) as unknown as never);
  }, [dispatch]);

  useEffect(() => {
    const savedWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    if (savedWishlist.length > 0) {
      dispatch({ type: "places/mergeWishlist", payload: savedWishlist });
    }
  }, [dispatch]);

  // Handle filter changes from sidebar
  const handleFilterChange = useCallback(
    (filters: Record<string, unknown>) => {
      dispatch(fetchPlaces({ page: 1, filters }) as unknown as never);
    },
    [dispatch]
  );

  // Retry handler
  const handleRetry = useCallback(() => {
    dispatch(fetchPlaces({ page: 1, filters: {}, isInitial: true }) as unknown as never);
  }, [dispatch]);

  const handlePageClick = useCallback(
    ({ selected }: { selected: number }) => {
      const nextPage = selected + 1;
      dispatch(fetchPlaces({ page: nextPage, filters: activeFilters }) as unknown as never);
    },
    [dispatch, activeFilters]
  );

  // Wishlist handler
  const handleAddToWishlist = async (item: { id: string; isWishlist: boolean }) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      toast.error("Please login to add to wishlist");
      return;
    }

    const userId = localStorage.getItem("userId") ?? "";
    try {
      const updatedProducts = products.map((p) =>
        p.id === item.id ? { ...p, isWishlist: !p.isWishlist } : p
      );

      localStorage.setItem(
        "wishlist",
        JSON.stringify(updatedProducts.filter((p) => p.isWishlist))
      );

      dispatch({
        type: "places/updateWishlistLocally",
        payload: updatedProducts,
      });

      await dispatch(addToWishlist({ userId, packageId: item.id }) as unknown as never);

      toast.success("Wishlist updated!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update wishlist";
      toast.error(message);
    }
  };

  // Check if any filter is active
  const hasActiveFilters = FILTER_BADGE_CONFIG.some(
    ({ key }) => activeFilters[key] && activeFilters[key].length > 0
  );

  // Full-page loading state
  if (loading) return <PageLoadingSkeleton />;

  // Error state
  if (error) return <ErrorState error={error} onRetry={handleRetry} />;

  // Render
  return (
    <div className="tg-listing-grid-area mb-85 mt-40">
      <div className="container">
        <div className="row">
          <FeatureSidebar onFilterChange={handleFilterChange} />

          <div className="col-xl-9 col-lg-8">
            <div className="tg-listing-item-box-wrap ml-10">
              {/* Active Filters Display */}
              {hasActiveFilters && (
                <div className="active-filters mb-3 p-3 bg-light rounded">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>Active Filters:</strong>
                      {FILTER_BADGE_CONFIG.map(
                        ({ key, label }) =>
                          activeFilters[key] &&
                          activeFilters[key].length > 0 && (
                            <span key={key} className="badge text-primary ms-2">
                              {label}: {activeFilters[key].length}
                            </span>
                          )
                      )}
                    </div>
                  </div>
                </div>
              )}

              <FeatureTop
                startOffset={
                  (pagination.currentPage - 1) * pagination.pageSize + 1
                }
                endOffset={Math.min(
                  pagination.currentPage * pagination.pageSize,
                  pagination.totalItems
                )}
                totalItems={pagination.totalItems}
              />

              <div className="tg-listing-grid-item">
                {noResults && !loading && <NoResultsState />}

                {/* Results Grid */}
                {!noResults && (
                  <>
                    <div
                      className={`row list-card ${
                        isListView ? "list-card-open" : ""
                      }`}
                    >
                      {cardLoading
                        ? Array.from({ length: 9 }).map((_, idx) => (
                            <CardSkeleton key={idx} />
                          ))
                        : sortedProducts.map((item) => (
                            <div
                              key={item.id}
                              className="col-xxl-4 col-xl-6 col-lg-6 col-md-6 tg-grid-full"
                            >
                              <Link to={`/tour-details/${item.id}`}>
                                <div className="tg-listing-card-item mb-30">
                                  <div className="tg-listing-card-thumb fix mb-15 p-relative">
                                    <img
                                      className="tg-card-border"
                                      src={item.thumb || thumbnailImage}
                                      alt={item.title}
                                      loading="lazy"
                                      style={{
                                        height: "200px",
                                        width: "400px",
                                        objectFit: "cover",
                                      }}
                                      onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = thumbnailImage;
                                      }}
                                    />

                                    {item.tag && (
                                      <span className="tg-listing-item-price-discount shape">
                                        {item.tag}
                                      </span>
                                    )}

                                    {item.offer && (
                                      <span className="tg-listing-item-price-discount offer-btm shape-2">
                                        {item.offer}
                                      </span>
                                    )}

                                    <div className="tg-listing-item-wishlist">
                                      <a
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleAddToWishlist(item);
                                        }}
                                        style={{ cursor: "pointer" }}
                                      >
                                        <svg
                                          width="20"
                                          height="18"
                                          viewBox="0 0 20 18"
                                          fill={item.isWishlist ? "red" : "none"}
                                          style={item.isWishlist ? { color: "red" } : undefined}
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M10.5167 16.3416C10.2334 16.4416 9.76675 16.4416 9.48341 16.3416C7.06675 15.5166 1.66675 12.075 1.66675 6.24165C1.66675 3.66665 3.74175 1.58331 6.30008 1.58331C7.81675 1.58331 9.15841 2.31665 10.0001 3.44998C10.8417 2.31665 12.1917 1.58331 13.7001 1.58331C16.2584 1.58331 18.3334 3.66665 18.3334 6.24165C18.3334 12.075 12.9334 15.5166 10.5167 16.3416Z"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      </a>
                                    </div>
                                  </div>

                                  <div className="tg-listing-main-content">
                                    <div className="tg-listing-card-content">
                                      <h4 className="tg-listing-card-title">
                                        <Link to={`/tour-details/${item.id}`}>
                                          {item.title}
                                        </Link>
                                      </h4>

                                      <div className="tg-listing-card-duration-tour">
                                        <span className="tg-listing-card-duration-map">
                                          <svg
                                            width="13"
                                            height="16"
                                            viewBox="0 0 13 16"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                          >
                                            <path
                                              d="M12.3329 6.7071C12.3329 11.2324 6.55512 15.1111 6.55512 15.1111C6.55512 15.1111 0.777344 11.2324 0.777344 6.7071C0.777344 5.16402 1.38607 3.68414 2.46962 2.59302C3.55316 1.5019 5.02276 0.888916 6.55512 0.888916C8.08748 0.888916 9.55708 1.5019 10.6406 2.59302C11.7242 3.68414 12.3329 5.16402 12.3329 6.7071Z"
                                              stroke="currentColor"
                                              strokeWidth="1.15556"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            />
                                            <path
                                              d="M6.55512 8.64649C7.61878 8.64649 8.48105 7.7782 8.48105 6.7071C8.48105 5.636 7.61878 4.7677 6.55512 4.7677C5.49146 4.7677 4.6292 5.636 4.6292 6.7071C4.6292 7.7782 5.49146 8.64649 6.55512 8.64649Z"
                                              stroke="currentColor"
                                              strokeWidth="1.15556"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            />
                                          </svg>
                                          {item.location}
                                        </span>

                                        <span className="tg-listing-card-duration-time">
                                          <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 16 16"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                          >
                                            <path
                                              d="M8.00175 3.73329V7.99996L10.8462 9.42218M15.1128 8.00003C15.1128 11.9274 11.9291 15.1111 8.00174 15.1111C4.07438 15.1111 0.890625 11.9274 0.890625 8.00003C0.890625 4.07267 4.07438 0.888916 8.00174 0.888916C11.9291 0.888916 15.1128 4.07267 15.1128 8.00003Z"
                                              stroke="currentColor"
                                              strokeWidth="1.06667"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            />
                                          </svg>
                                          {item.duration}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="tg-listing-card-price d-flex justify-content-between">
                                      <div className="tg-listing-card-price-wrap price-bg d-flex align-items-center">
                                        <span
                                          className="tg-listing-card-currency-amount mr-5"
                                          style={{
                                            color: "#000",
                                            fontSize: "12px",
                                          }}
                                        >
                                          <span
                                            className="currency-symbol"
                                            style={{ color: "#000" }}
                                          />
                                          {item.price}
                                        </span>
                                        <span
                                          className="tg-listing-card-activity-person"
                                          style={{ color: "#000" }}
                                        >
                                          /Person
                                        </span>
                                      </div>

                                      <div className="tg-listing-card-review space">
                                        <span className="tg-listing-rating-icon">
                                          <i className="fa-sharp fa-solid fa-star" />
                                        </span>
                                        <span className="tg-listing-rating-percent">
                                          ({item.total_review})
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </div>
                          ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                      <div className="tg-pagenation-wrap text-center mt-50 mb-30">
                        <nav>
                          <ReactPaginate
                            breakLabel="..."
                            nextLabel={<i className="p-btn">Next Page</i>}
                            onPageChange={handlePageClick}
                            pageRangeDisplayed={3}
                            pageCount={pagination.totalPages}
                            previousLabel={
                              <i className="p-btn">Previous Page</i>
                            }
                            renderOnZeroPageCount={null}
                            forcePage={pagination.currentPage - 1}
                          />
                        </nav>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureArea;
