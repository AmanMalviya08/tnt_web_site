import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/groupToursDetail";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Itinerary = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.groupTourDetails);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const durationInDays = data?.durationInDays || 0;
  const startDate = data?.startDate;

  // Check scroll state
  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [durationInDays]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 260;
    el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
  };

  const getDayDate = (dayIndex: number) => {
    if (!startDate) return null;
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayIndex);
    return date.toLocaleDateString("en-IN", {
      timeZone: "UTC",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getWeekday = (dayIndex: number) => {
    if (!startDate) return null;
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayIndex);
    return date.toLocaleDateString("en-IN", {
      timeZone: "UTC",
      weekday: "short",
    });
  };

  if (durationInDays === 0) return null;

  return (
    <div style={{ marginBottom: "40px" }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "20px",
      }}>
        <h4 style={{
          fontSize: "20px",
          fontWeight: 600,
          color: "#222",
          margin: 0,
        }}>
          Tour Schedule
        </h4>

        {/* Scroll Arrows */}
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              border: "1px solid #ddd",
              background: canScrollLeft ? "#fff" : "#f5f5f5",
              cursor: canScrollLeft ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: canScrollLeft ? 1 : 0.4,
              transition: "all 0.2s",
            }}
          >
            <ChevronLeft size={18} color="#333" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              border: "1px solid #ddd",
              background: canScrollRight ? "#fff" : "#f5f5f5",
              cursor: canScrollRight ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: canScrollRight ? 1 : 0.4,
              transition: "all 0.2s",
            }}
          >
            <ChevronRight size={18} color="#333" />
          </button>
        </div>
      </div>

      {/* Timeline Container */}
      <div style={{ position: "relative" }}>
        {/* Scrollable area */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          style={{
            display: "flex",
            overflowX: "auto",
            gap: "0",
            paddingBottom: "12px",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {Array.from({ length: durationInDays }).map((_, index) => {
            const isFirst = index === 0;
            const isLast = index === durationInDays - 1;

            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  minWidth: "160px",
                  position: "relative",
                  flexShrink: 0,
                }}
              >
                {/* Connector line */}
                {!isFirst && (
                  <div style={{
                    position: "absolute",
                    top: "22px",
                    right: "50%",
                    width: "100%",
                    height: "2px",
                    background: "linear-gradient(90deg, #ff6b35, #ff6b35)",
                    zIndex: 0,
                  }} />
                )}

                {/* Day circle */}
                <div style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: isFirst
                    ? "linear-gradient(135deg, #ff6b35, #ff8f65)"
                    : isLast
                    ? "linear-gradient(135deg, #28a745, #5cbf2a)"
                    : "#fff",
                  border: isFirst || isLast ? "none" : "2px solid #ff6b35",
                  color: isFirst || isLast ? "#fff" : "#ff6b35",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "15px",
                  zIndex: 1,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  position: "relative",
                }}>
                  {index + 1}
                </div>

                {/* Card below */}
                <div style={{
                  marginTop: "12px",
                  background: "#fff",
                  border: "1px solid #e8e8e8",
                  borderRadius: "10px",
                  padding: "14px 16px",
                  textAlign: "center",
                  width: "145px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                  transition: "box-shadow 0.2s, transform 0.2s",
                  cursor: "default",
                }}>
                  <p style={{
                    margin: 0,
                    fontSize: "13.5px",
                    fontWeight: 600,
                    color: "#333",
                    marginBottom: "4px",
                  }}>
                    Day {index + 1}
                  </p>

                  {getDayDate(index) && (
                    <p style={{
                      margin: 0,
                      fontSize: "12.5px",
                      color: "#888",
                      marginBottom: "2px",
                    }}>
                      {getDayDate(index)}
                    </p>
                  )}

                  {getWeekday(index) && (
                    <span style={{
                      display: "inline-block",
                      fontSize: "11px",
                      fontWeight: 500,
                      color: isFirst ? "#ff6b35" : isLast ? "#28a745" : "#666",
                      background: isFirst
                        ? "rgba(255,107,53,0.1)"
                        : isLast
                        ? "rgba(40,167,69,0.1)"
                        : "rgba(0,0,0,0.04)",
                      padding: "2px 10px",
                      borderRadius: "20px",
                      marginTop: "4px",
                    }}>
                      {isFirst ? "Start" : isLast ? "End" : getWeekday(index)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tour Places/Destinations Section */}
      {data?.tourPlaces && data.tourPlaces.length > 0 && (
        <div style={{ marginTop: "40px" }}>
          <h4 style={{
            fontSize: "20px",
            fontWeight: 600,
            color: "#222",
            margin: 0,
            marginBottom: "20px",
          }}>
            Tour places / Attractions
          </h4>
          
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
          }}>
            {data.tourPlaces.map((place: any, index: number) => (
              <div
                key={index}
                style={{
                  background: "#fff",
                  border: "1px solid #e8e8e8",
                  borderRadius: "10px",
                  padding: "16px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.04)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #ff6b35, #ff8f65)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: "14px",
                  flexShrink: 0,
                }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{
                    margin: 0,
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#333",
                    wordBreak: "break-word",
                  }}>
                    {place?.placeName || `Place ${index + 1}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default Itinerary;