import { useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../hooks/redux';
import { fetchReviews } from '../../../../redux/features/reviewSlice'; 

const Review = () => {
  const dispatch = useAppDispatch();
  const { reviews, pagination, loading, error } = useAppSelector((state) => state.review);
  const { data: packageData } = useAppSelector((state) => state.placeDetail);
  const ratings = packageData?.ratings;
  const params = useParams();
  const packageId = params.id;

  // Fetch reviews for category breakdown
  const fetchReview = useCallback(() => {
    if (packageId) {
      dispatch(fetchReviews({ page: 1, limit: 1000, packageId }));
    }
  }, [dispatch, packageId]);

  useEffect(() => {
    fetchReview();
  }, [fetchReview]);

  // Calculate category averages from fetched reviews
  const reviewCategories = useMemo(() => {
    if (!reviews || reviews.length === 0) {
      return [
        { key: 'location', label: 'Location', value: 0 },
        { key: 'services', label: 'Services', value: 0 },
        { key: 'price', label: 'Price', value: 0 },
      ];
    }

    const totals = reviews.reduce((acc, review) => ({
      location: acc.location + (review.location || 0),
      price: acc.price + (review.price || 0),
      services: acc.services + (review.services || 0),
      count: acc.count + 1
    }), { location: 0, price: 0, services: 0, count: 0 });

    return [
      { key: 'location', label: 'Location', value: totals.count > 0 ? totals.location / totals.count : 0 },
      { key: 'services', label: 'Services', value: totals.count > 0 ? totals.services / totals.count : 0 },
      { key: 'price', label: 'Price', value: totals.count > 0 ? totals.price / totals.count : 0 },
    ];
  }, [reviews]);

  // Use package API's averageRating & totalReviews for the header
  const totalRating = ratings?.averageRating ?? 0;
  const totalReviews = ratings?.totalReviews ?? pagination?.totalItems ?? 0;

  // Memoized calculations
  const calculatePercentage = useCallback((rating: number) => {
    return `${(rating / 5) * 100}%`;
  }, []);

  const formatRating = useCallback((rating: number) => {
    return `${rating.toFixed(1)}/5`;
  }, []);

  if (loading) {
    return (
      <div className="tg-tour-about-review-wrap mb-45">
        <div className="text-center">Loading reviews...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tg-tour-about-review-wrap mb-45">
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="tg-tour-about-review-wrap mb-45">
        <div className="text-center">No reviews found</div>
      </div>
    );
  }

  return (
    <div className="tg-tour-about-review-wrap mb-45">
      <h4 className="tg-tour-about-title mb-15">Customer Reviews</h4>
      <p className="text-capitalize lh-28 mb-20">
        Castle in one day is next to impossible. Designed specifically for travelers with limited time in London, this tour allows you to check off a range of southern England's historical attractions.
      </p>
      <div className="tg-tour-about-review">
        <div className="head-reviews">
          <div className="review-left">
            <div className="review-info-inner">
              <h2>{totalRating.toFixed(1)}</h2>
              <span>Excellent</span>
              <p>Based On {totalReviews} Reviews</p>
            </div>
          </div>
          <div className="review-right">
            <div className="review-progress">
              {reviewCategories.map((category) => (
                <div key={category.key} className="item-review-progress">
                  <div className="text-rv-progress">
                    <p>{category.label}</p>
                  </div>
                  <div className="bar-rv-progress">
                    <div className="progress">
                      <div 
                        className="progress-bar" 
                        style={{ width: calculatePercentage(category.value) }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-avarage">
                    <p>{formatRating(category.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Review;