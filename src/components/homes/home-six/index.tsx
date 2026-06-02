import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import React, { useEffect, useState, Suspense } from "react";
import { fetchHomeData } from "../../../redux/features/homeSlice";

// Synchronous critical-path components (Above the fold)
import HeaderSix from "../../../layouts/headers/HeaderSix";
import FooterSix from "../../../layouts/footers/FooterSix";
import Banner from "./Banner";

// Lazy-loaded components (Below the fold)
const Ads = React.lazy(() => import("./Ads"));
const Listing = React.lazy(() => import("./Listing"));
const Choose = React.lazy(() => import("./Choose"));
const Cta = React.lazy(() => import("./CtaTwo"));
const Location = React.lazy(() => import("./Location"));
const CtaTwo = React.lazy(() => import("./CtaThree"));
const Counter = React.lazy(() => import("./Counter"));
const Testimonial = React.lazy(() => import("../home-seven/Testimonial"));
const Blog = React.lazy(() => import("./Blog"));

const HomeSix = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const { error } = useSelector((state: RootState) => state.home);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await dispatch(fetchHomeData()).unwrap();
      setErrorMessage(null);
    } catch (err: any) {
      console.error("Error loading home data:", err);
      setErrorMessage("Unable to fetch home data. Showing fallback content.");
    } finally {
      setLoading(false);
    }
  };

  const fullPageLoader = (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f7f7f7",
        color: "#333",
        textAlign: "center",
      }}
    >
      <div
        className="spinner-border text-primary"
        role="status"
        style={{ width: "50px", height: "50px" }}
      ></div>
      <h3 style={{ marginTop: "20px" }}>Loading your travel experience...</h3>
      <p style={{ fontSize: "14px", color: "#777" }}>
        Please wait while we prepare amazing destinations for you.
      </p>
    </div>
  );

  if (loading) {
    return fullPageLoader;
  }

  return (
    <>
      <HeaderSix />

      {(error || errorMessage) && (
        <div
          style={{
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeeba",
            color: "#856404",
            textAlign: "center",
            padding: "10px 15px",
            fontSize: "14px",
          }}
        >
          {errorMessage || "Some sections are showing fallback content due to network issues."}
        </div>
      )}
      <main>
        <Banner />

        <Suspense fallback={fullPageLoader}>
          <Ads />
          <Listing />
          <Choose />
          <Cta />
          <Location />
          <CtaTwo />
          <Counter />
          <Testimonial />
          <Blog />
        </Suspense>
      </main>

      <FooterSix />
    </>
  );
};

export default HomeSix;
