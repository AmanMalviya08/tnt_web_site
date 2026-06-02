import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import { fetchAbout } from "../../../redux/features/aboutSlice";

const FALLBACK = {
  badge: "Explore the world with us",
  heading: "The perfect vacation come true with our Travel Agency",
  description:
    "When an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries but also the leap into electronic typesetting remaining essentially unchanged.",
};

const ThumbImage = ({ src, className }: { src?: string; className?: string }) =>
  src ? (
    <img className={className} src={src} alt="thumb" />
  ) : (
    <div className={className} />
  );

const AboutArea = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.about);

  useEffect(() => {
    dispatch(fetchAbout());
  }, [dispatch]);

  const content = data?.mainContent;

  return (
    <div className="tg-about-area p-relative z-index-1 pt-140 pb-105">
      <img
        className="tg-about-details-shape p-absolute d-none d-lg-block"
        src="/assets/img/about/details/shape.png"
        alt="shape"
      />
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-6">
            <div className="tg-about-details-left p-relative mb-15">
              <img
                className="tg-about-details-map p-absolute"
                src="/assets/img/about/details/shape-2.png"
                alt="map"
              />
              <div className="row">
                <div className="col-lg-6 col-md-6 col-sm-6">
                  <div className="tg-about-details-thumb p-relative z-index-9">
                    <ThumbImage
                      className="main-thumb tg-round-15 w-100 mb-20"
                      src={content?.images[0]?.url}
                    />
                    <ThumbImage
                      className="main-thumb tg-round-15 w-100 mb-20"
                      src={content?.images[2]?.url}
                    />
                  </div>
                </div>
                <div className="col-lg-6 col-md-6 col-sm-6">
                  <div className="tg-about-details-thumb-2 p-relative">
                    <div className="tg-chose-3-rounded p-relative mb-30">
                      <img
                        className="rotate-infinite-2"
                        src="/assets/img/chose/chose-3/circle-text.png"
                        alt=""
                      />
                      <img
                        className="tg-chose-3-star"
                        src="/assets/img/chose/chose-3/star.png"
                        alt=""
                      />
                    </div>
                    <ThumbImage
                      className="w-100 tg-round-15"
                      src={content?.images[1]?.url}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="tg-chose-content mb-35 ml-60">
              <div className="tg-chose-section-title mb-30">
                <h5
                  className="tg-section-subtitle mb-15 wow fadeInUp"
                  data-wow-delay=".3s"
                  data-wow-duration=".1s"
                >
                  {content?.badge?.text ?? FALLBACK.badge}
                </h5>
                <h2
                  className="mb-15 text-capitalize wow fadeInUp"
                  data-wow-delay=".4s"
                  data-wow-duration=".9s"
                >
                  {content?.heading ?? FALLBACK.heading}
                </h2>
                <p
                  className="text-capitalize wow fadeInUp mb-35"
                  data-wow-delay=".5s"
                  data-wow-duration=".9s"
                >
                  {content?.description ?? FALLBACK.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutArea;