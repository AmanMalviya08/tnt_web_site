import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/placeDetailSlice";
import { useParams } from "react-router-dom";
import type { ItineraryDay } from "../../../../types/TourPackage";

const Itinerary = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.placeDetail);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const itinerary: ItineraryDay[] = data?.itinerary || [];
  if (itinerary.length === 0) return null;

  return (
    <div style={{ marginBottom: "40px" }}>
      <h4
        style={{
          fontSize: "20px",
          fontWeight: 600,
          marginBottom: "20px",
          color: "#222",
        }}
      >
        Day-wise Itinerary
      </h4>

      <div>
        {itinerary.map((day: ItineraryDay, index: number) => (
          <div
            key={index}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              marginBottom: "16px",
              background: "#ffffff",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "#f7f7f7",
                padding: "14px 16px",
                borderLeft: "4px solid #ff6b35",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#333",
                  marginBottom: day.transportInfo ? "4px" : 0,
                }}
              >
                Day {day.dayNumber} — {day.dayTitle}
              </div>

              {day.transportInfo && (
                <div
                  style={{
                    fontSize: "13px",
                    color: "#666",
                  }}
                >
                  Transport:{" "}
                  {Array.isArray(day.transportInfo)
                    ? day.transportInfo.join(", ")
                    : day.transportInfo}
                </div>
              )}
            </div>

            {/* Body */}
            <div style={{ padding: "16px" }}>
              {day.description && (
                <p
                  style={{
                    fontSize: "14px",
                    color: "#555",
                    lineHeight: "1.7",
                    marginBottom: "12px",
                  }}
                >
                  {day.description}
                </p>
              )}

              <div style={{ display: "flex", gap: 40 }}>
                {day.placeIds && day.placeIds.length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#333",
                        marginBottom: "6px",
                      }}
                    >
                      Places to Visit
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: "18px",
                        fontSize: "13.5px",
                        color: "#666",
                        lineHeight: "1.6",
                      }}
                    >
                      {day.placeIds.map((place: any, i: number) => (
                        <li key={i}>
                          {place?.placeName || place?._id || `Place ${i + 1}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {day.mealsIncluded && day.mealsIncluded.length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#333",
                        marginBottom: "6px",
                      }}
                    >
                      Meals Included
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: "18px",
                        fontSize: "13.5px",
                        color: "#666",
                        lineHeight: "1.6",
                      }}
                    >
                      {day.mealsIncluded.map((meal: any, i: number) => (
                        <li key={i}>{meal}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {day.hotelDetails && (
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#333",
                        marginBottom: "6px",
                      }}
                    >
                      Accommodation
                    </div>
                    <div
                      style={{
                        fontSize: "13.5px",
                        color: "#666",
                        lineHeight: "1.6",
                      }}
                    >
                      {day.hotelDetails}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Itinerary;
