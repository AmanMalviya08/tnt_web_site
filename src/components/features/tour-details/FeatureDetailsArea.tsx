import { useEffect, useState } from "react";
import {  useParams } from "react-router-dom";
import FeatureList from "./FeatureList";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import { fetchPackageById } from "../../../redux/features/groupToursDetail";
// import { addToWishlist } from "../../../redux/features/WishlistWorking";
// import toast from "react-hot-toast";

const FeatureDetailsArea = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.groupTourDetails);
  // const navigate = useNavigate();

  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);


  const [_isWishlisted, setIsWishlisted] = useState(false);

  // Update wishlist status when data changes
  useEffect(() => {
    if (data?._id) {
      const savedWishlist = JSON.parse(
        localStorage.getItem("wishlist") || "[]",
      );
      setIsWishlisted(savedWishlist.some((item: any) => item._id === data._id));
    }
  }, [data]);

  // Calculate duration in days and nights
  const calculateDuration = () => {
    if (!data?.startDate || !data?.endDate) return "0D / 0N";

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays}D / ${diffDays - 1}N`;
  };

  // Format date for display
const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";

  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

  // const renderStars = (rating: number) => {
  //   const fullStars = Math.floor(rating);
  //   const hasHalfStar = rating - fullStars >= 0.5;
  //   const stars = [];

  //   for (let i = 1; i <= 5; i++) {
  //     if (i <= fullStars) {
  //       stars.push(
  //         <span key={i}>
  //           <i className="fa-sharp fa-solid fa-star text-warning"></i>
  //         </span>,
  //       );
  //     } else if (i === fullStars + 1 && hasHalfStar) {
  //       stars.push(
  //         <span key={i}>
  //           <i className="fa-sharp fa-solid fa-star-half-stroke text-warning"></i>
  //         </span>,
  //       );
  //     } else {
  //       stars.push(
  //         <span key={i}>
  //           <i className="fa-sharp fa-regular fa-star text-muted"></i>
  //         </span>,
  //       );
  //     }
  //   }

  //   return stars;
  // };

  // const handleAddToWishlist = async () => {
  //   const token = localStorage.getItem("token");
  //   if (!token) {
  //     navigate("/login");
  //     toast.error("Please login to add to wishlist");
  //     return;
  //   }

  //   if (!data?._id) return;

  //   const userId = localStorage.getItem("userId") ?? "";
  //   try {
  //     const savedWishlist = JSON.parse(
  //       localStorage.getItem("wishlist") || "[]",
  //     );
  //     const isCurrentlyWishlisted = savedWishlist.some(
  //       (item: any) => item._id === data._id,
  //     );

  //     let updatedWishlist;
  //     if (isCurrentlyWishlisted) {
  //       updatedWishlist = savedWishlist.filter(
  //         (item: any) => item._id !== data._id,
  //       );
  //       setIsWishlisted(false);
  //     } else {
  //       // Add to wishlist
  //       updatedWishlist = [...savedWishlist, { ...data, isWishlist: true }];
  //       setIsWishlisted(true);
  //     }

  //     localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

  //     // Update Redux store
  //     dispatch({
  //       type: "places/updateWishlistLocally",
  //       payload: updatedWishlist,
  //     });

  //     // Update backend
  //     await dispatch(addToWishlist({ userId, packageId: data._id }) as any);

  //     // toast.success(isCurrentlyWishlisted ? "Removed from wishlist!" : "Added to wishlist!");
  //   } catch (err: any) {
  //     toast.error(err.message || "Failed to update wishlist");
  //     // Revert UI state on error
  //     setIsWishlisted(!isWishlisted);
  //   }
  // };

  // Extract video ID from videoLink for VideoPopup
  // const getVideoId = (url: string) => {
  //   if (!url) return "eEzD-Y97ges";
  //   const match = url.match(
  //     /(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
  //   );
  //   return match ? match[1] : "eEzD-Y97ges";
  // };

  
const availableSeats = (data?.totalSeats || 0) - (data?.bookedSeats || 0)
  return (
    <>
      <div className="tg-tour-details-area pt-35 pb-25">
        <div className="container">
          <div className="row align-items-end mb-35">
            <div className="col-xl-9 col-lg-8">
              <div className="tg-tour-details-video-title-wrap">
                <h2 className="tg-tour-details-video-title mb-15">
                  {data?.tourName || "Tour Details"}
                </h2>
                <div className="tg-tour-details-video-location d-flex flex-wrap">
                  <span className="mr-25">Duration: {calculateDuration()}</span>
                  <span className="mr-25">
                    <i className="fa fa-calendar-check" style={{ marginRight: "5px" }}></i>
                    Start: {formatDate(data?.startDate)}
                  </span>
                  <span className="mr-25">
                    <i className="fa fa-calendar-times" style={{ marginRight: "5px" }}></i>
                    End: {formatDate(data?.endDate)}
                  </span>
                  <span className="mr-25">
                    Seats Available: {availableSeats|| "0"}
                  </span>
                </div>
              </div>
            </div>
            {/* <div className="col-xl-3 col-lg-4">
              <div className="tg-tour-details-video-share text-end">
                <Link
                  to="#"
                  className="ml-25"
                  onClick={(e) => {
                    e.preventDefault();
                    handleAddToWishlist();
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {isWishlisted ? (
                    <svg
                      width="20"
                      height="18"
                      viewBox="0 0 20 18"
                      fill="red"
                      style={{ color: "red" }}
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
                  ) : (
                    <svg
                      width="20"
                      height="18"
                      viewBox="0 0 20 18"
                      fill="none"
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
                  )}
                </Link>
              </div>
            </div> */}
          </div>

          <div className="row gx-15 mb-25">
            <div className="col-lg-7">
              <div className="tg-tour-details-video-thumb mb-15">
                {data?.coverImage ? (
                  <img
                    className="w-100"
                    src={data.coverImage}
                    alt={data?.tourName || "Tour Image"}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      (e.currentTarget.nextElementSibling as HTMLElement)?.style && ((e.currentTarget.parentElement!.querySelector('.no-img-placeholder') as HTMLElement).style.display = 'flex');
                    }}
                  />
                ) : null}
                {!data?.coverImage && (
                  <div
                    className="no-img-placeholder"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      gap: "10px",
                      width: "100%",
                      minHeight: "350px",
                      background: "#f0f0f5",
                      borderRadius: "10px",
                      border: "2px dashed #ccc",
                      color: "#888",
                      fontSize: "15px",
                      fontWeight: 500,
                    }}
                  >
                    <i className="fa fa-image" style={{ fontSize: "40px", color: "#bbb" }}></i>
                    No image uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="row gx-15">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={idx === 0 ? "col-12" : "col-lg-6 col-md-6"}
                  >
                    <div className="tg-tour-details-video-thumb mb-15">
                      {data?.galleryImages?.[idx] ? (
                        <img
                          className="w-100"
                          src={data.galleryImages[idx]}
                          alt={`Gallery Image ${idx + 1}`}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            (e.currentTarget.parentElement!.querySelector('.no-img-placeholder') as HTMLElement).style.display = 'flex';
                          }}
                        />
                      ) : null}
                      {!data?.galleryImages?.[idx] && (
                        <div
                          className="no-img-placeholder"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            gap: "8px",
                            width: "100%",
                            minHeight: idx === 0 ? "200px" : "150px",
                            background: "#f0f0f5",
                            borderRadius: "10px",
                            border: "2px dashed #ccc",
                            color: "#888",
                            fontSize: "13px",
                            fontWeight: 500,
                          }}
                        >
                          <i className="fa fa-image" style={{ fontSize: "28px", color: "#bbb" }}></i>
                          No image uploaded
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="tg-tour-details-feature-list-wrap">
            <div className="row align-items-center">
              <div className="col-lg-8">
                <div className="tg-tour-details-video-feature-list">
                  <FeatureList />
                </div>
              </div>
              <div className="col-lg-4">
                <div className="tg-tour-details-video-feature-price mb-15">
                  <p>
                    From{" "}
                    <span>₹{data?.perPersonCost?.toLocaleString() || "0"}</span>{" "}
                    / Person
                  </p>

                  <p className="text-sm mt-1">
                    <b> Transport:</b> {data?.transportType || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <VideoPopup
        isVideoOpen={isVideoOpen}
        setIsVideoOpen={setIsVideoOpen}
        videoId={getVideoId(data?.videoLink || "")}
      /> */}
    </>
  );
};

export default FeatureDetailsArea;
