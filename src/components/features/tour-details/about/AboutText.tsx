import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/groupToursDetail";
import { useEffect } from 'react';
import { useParams } from "react-router-dom";

const AboutText = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.groupTourDetails);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  // Format description with line breaks
  const formatDescription = (desc?: string) => {
    if (!desc) return null;
    return desc.split('\n').map((line, index) => (
      <p key={index} className="text-capitalize lh-28 mb-15">
        {line}
      </p>
    ));
  };

  // Get city information
  const cityInfo = data?.cityId;

  return (
    <>
      {/* Tour Description */}
      {data?.description && (
        <div className="tg-tour-about-inner mb-25">
          <h4 className="tg-tour-about-title mb-15">About This Tour</h4>
          <div>
            {formatDescription(data.description)}
          </div>
        </div>
      )}
      
      {/* Meta Description if no description */}
      {!data?.description && data?.metaDescription && (
        <div className="tg-tour-about-inner mb-25">
          <h4 className="tg-tour-about-title mb-15">About This Tour</h4>
          <p className="text-capitalize lh-28">
            {data.metaDescription}
          </p>
        </div>
      )}

      {/* City Information */}
      {cityInfo && typeof cityInfo === 'object' && (
        <div className="tg-tour-about-inner mb-40">
          <h4 className="tg-tour-about-title mb-15">Destination - {cityInfo.cityName}</h4>
          {(cityInfo.detailDescription || cityInfo.shortDescription) && (
            <p className="text-capitalize lh-28 mb-15">
              {cityInfo.detailDescription || cityInfo.shortDescription}
            </p>
          )}
          
          {cityInfo.bestTimeToVisit && (
            <div className="mb-15">
              <span className="fw-bold">Best Time to Visit: </span>
              <span>{cityInfo.bestTimeToVisit}</span>
            </div>
          )}
          
          {cityInfo.popularFor && cityInfo.popularFor.length > 0 && (
            <div className="mb-15">
              <span className="fw-bold">Popular For: </span>
              <span>{cityInfo.popularFor.join(", ")}</span>
            </div>
          )}

          {cityInfo.nearestAirport && (
            <div className="mb-15">
              <span className="fw-bold">Nearest Airport: </span>
              <span>{cityInfo.nearestAirport}</span>
            </div>
          )}

          {cityInfo.nearestRailwayStation && (
            <div className="mb-15">
              <span className="fw-bold">Nearest Railway Station: </span>
              <span>{cityInfo.nearestRailwayStation}</span>
            </div>
          )}
        </div>
      )}
      
      {/* Popular Attractions */}
      {typeof cityInfo === 'object' && cityInfo?.popularFor && cityInfo.popularFor.length > 0 && (
        <div className="tg-tour-about-inner mb-40">
          <h4 className="tg-tour-about-title mb-20">Popular Attractions</h4>
          <div className="tg-tour-about-list">
            <ul>
              {cityInfo.popularFor.map((item: string, index: number) => (
                <li key={index}>
                  <span className="icon mr-10">
                    <i className="fa-sharp fa-solid fa-check fa-fw"></i>
                  </span>
                  <span className="text">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default AboutText;