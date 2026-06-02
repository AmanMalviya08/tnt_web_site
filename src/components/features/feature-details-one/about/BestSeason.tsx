import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/placeDetailSlice";
import { useParams } from "react-router-dom";

const BestSeason = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.placeDetail);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const bestSeason = data?.bestSeason || "";

  // Don't render if no best season
  if (!bestSeason) {
    return null;
  }

  return (
    <div className="tg-tour-about-inner mb-40">
      <div
        style={{
          backgroundColor: "#fff9e6",
          border: "1px solid #f0e6d2",
          padding: "20px",
          borderRadius: "8px",
          display: "flex",
          alignItems: "flex-start",
          gap: "15px",
        }}
      >
        <span style={{ fontSize: "28px" }}>🌤️</span>
        <div>
          <h4 style={{ marginBottom: "8px", color: "#333", fontSize: "16px" }}>
            Best Time to Visit
          </h4>
          <p style={{ marginBottom: "0", color: "#666", lineHeight: "1.6" }}>
            {bestSeason}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BestSeason;
