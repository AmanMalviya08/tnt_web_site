import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/groupToursDetail";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const MeetingPoint = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.groupTourDetails);

  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const meetingPoints = Array.isArray(data?.meetingPoint) ? data.meetingPoint : (data?.meetingPoint ? [data.meetingPoint] : []);
  const dropPoints = Array.isArray(data?.dropPoint) ? data.dropPoint : (data?.dropPoint ? [data.dropPoint] : []);
  const pickupTime = data?.pickupTime;

  return (
    <div className="tg-tour-about-inner mb-40">
      <h4 className="tg-tour-about-title mb-20">Meeting Point & Pickup Details</h4>
      
      <div className="row">
        {/* Pickup Information */}
        <div className="col-md-6 mb-30">
          <div className="meeting-point-box p-20" style={{ background: "#f8f9fa", borderRadius: "8px" }}>
            <h5 className="mb-15">
              <i className="fa fa-map-marker" style={{ marginRight: "10px", color: "#3498db" }}></i>
              Pickup Points
            </h5>
            <ul style={{ listStyle: "none", paddingLeft: 0 }}>
              {meetingPoints.length > 0 && meetingPoints[0] ? (
                meetingPoints.filter((point) => point).map((point: string, index: number) => (
                  <li key={index} className="mb-10">
                    <span style={{ display: "flex", alignItems: "flex-start" }}>
                      <i className="fa fa-pin" style={{ marginRight: "10px", marginTop: "3px", color: "#27ae60" }}></i>
                      <span>{point}</span>
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-muted">No pickup points specified</li>
              )}
            </ul>
            
            {pickupTime && (
              <div className="mt-15 pt-15" style={{ borderTop: "1px solid #ddd" }}>
                <p className="mb-0">
                  <i className="fa fa-clock" style={{ marginRight: "8px", color: "#e67e22" }}></i>
                  <strong>Pickup Time:</strong> {pickupTime}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Drop Information */}
        <div className="col-md-6 mb-30">
          <div className="meeting-point-box p-20" style={{ background: "#f8f9fa", borderRadius: "8px" }}>
            <h5 className="mb-15">
              <i className="fa fa-map-signs" style={{ marginRight: "10px", color: "#e74c3c" }}></i>
              Drop Points
            </h5>
            <ul style={{ listStyle: "none", paddingLeft: 0 }}>
              {dropPoints.length > 0 && dropPoints[0] ? (
                dropPoints.filter((point) => point).map((point: string, index: number) => (
                  <li key={index} className="mb-10">
                    <span style={{ display: "flex", alignItems: "flex-start" }}>
                      <i className="fa fa-flag" style={{ marginRight: "10px", marginTop: "3px", color: "#c0392b" }}></i>
                      <span>{point}</span>
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-muted">No drop points specified</li>
              )}
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};

export default MeetingPoint;
