import { useState, useEffect, useMemo } from "react";
import { fetchHomeData } from "../../../redux/features/homeSlice";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";

const Banner = () => {


  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.home);

  useEffect(() => {
    dispatch(fetchHomeData());
  }, [dispatch]);

  // ✅ Extract API data safely
  const apiBannerData = useMemo(() => {
    const apiItem = data?.find((item: any) => item._id === "HERO");
    return Array.isArray(apiItem?.banners) ? apiItem.banners : [];
  }, [data]);



  const customizedData = useMemo(() => {
    return apiBannerData.map((item: any) => ({
      id: item._id,
      title: item.title,
      subtitle: item.subtitle,
      images: item.images

    }));
  }, [apiBannerData]);

  // Get dynamic data from API
  const bannerItem = customizedData[0];
  const sliderImages = bannerItem?.images || [
    "/assets/img/hero/hero-4/hero-4.jpg",
    "/assets/img/hero/hero-2/slider.jpg",
    "/assets/img/hero/hero-3/hero.jpg",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [bgImage, setBgImage] = useState(sliderImages[0]);

  // Automatic slider
  useEffect(() => {
    if (sliderImages.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % sliderImages.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [sliderImages]);

  // Update background image when slide changes
  useEffect(() => {
    const img = new Image();
    img.src = sliderImages[currentIndex];
    img.onload = () => setBgImage(sliderImages[currentIndex]);
    img.onerror = () => setBgImage(sliderImages[0]); // fallback
  }, [currentIndex, sliderImages]);

  return (
    <div
      className="tg-hero-area tg-hero-4-space fix p-relative include-bg"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        transition: "background-image 1s ease-in-out",
        height: "100vh",
        width: "100%",
      }}
    >
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="tg-hero-4-content text-center">
              <h4 className="tg-hero-3-subtitle tg-hero-4-subtitle">
                {bannerItem?.subtitle || ""}
              </h4>
              <h2 className="tg-hero-3-title tg-hero-4-title">
                {bannerItem?.title || ""}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* SVG shapes */}
      <div className="tg-hero-bottom-shape d-none d-lg-block">
        <span>
          <svg
            width="432"
            height="298"
            viewBox="0 0 432 298"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="line-1"
              opacity="0.4"
              d="M39.6062 428.345C4.4143 355.065 -24.2999 203.867 142.379 185.309C350.726 162.111 488.895 393.541 289.171 313.515C129.391 249.494 458.204 85.4772 642.582 11.4713"
              stroke="white"
              strokeWidth="24"
            />
          </svg>
        </span>
      </div>
      <div className="tg-hero-bottom-shape-2 d-none d-lg-block">
        <span>
          <svg
            width="154"
            height="321"
            viewBox="0 0 154 321"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="line-1"
              opacity="0.4"
              d="M144.616 328.905C116.117 300.508 62.5986 230.961 76.5162 179.949C93.9132 116.184 275.231 7.44493 -65.0181 12.8762"
              stroke="white"
              strokeWidth="24"
            />
          </svg>
        </span>
      </div>
    </div>
  );
};

export default Banner;
