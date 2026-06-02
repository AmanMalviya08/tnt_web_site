import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/placeDetailSlice";
import { useParams } from "react-router-dom";

const Locations = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.placeDetail);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const cities: any[] = data?.cityIds || [];

  // Don't render if no cities
  if (cities.length === 0) {
    return null;
  }

  return (
    <div className="tg-tour-about-inner mb-40">
      <h4 className="tg-tour-about-title mb-20">Destinations Covered</h4>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px",
        }}
      >
        {cities.map((city: any) => (
          <div
            key={city._id}
            style={{
              backgroundColor: "#f9f9f9",
              padding: "15px",
              borderRadius: "8px",
              border: "1px solid #e5e5e5",
              textAlign: "center",
            }}
          >
            <span style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}>
              📍
            </span>
            <h5 style={{ marginBottom: "5px", color: "#333" }}>
              {city.cityName || "Unknown City"}
            </h5>
            {city.cityCode && (
              <small style={{ color: "#999" }}>Code: {city.cityCode}</small>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Locations;
