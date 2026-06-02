import { useEffect } from "react";
import type { JSX } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import { useParams } from "react-router-dom";
import { fetchPackageById } from "../../../redux/features/groupToursDetail";

interface DataType {
  id: number;
  icon: JSX.Element;
  sub_title: string;
  title: any;
}

const FeatureList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.groupTourDetails);

  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);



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

  // Calculate duration from start and end dates
  const calculateDuration = () => {
    if (!data?.startDate || !data?.endDate) return "N/A";

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} Days`;
  };

  const list_data: DataType[] = [
    {
      id: 1,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.00001 4.19992V8.99992L12.2 10.5999M17 9C17 13.4183 13.4183 17 9 17C4.58172 17 1 13.4183 1 9C1 4.58172 4.58172 1 9 1C13.4183 1 17 4.58172 17 9Z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "Duration",
      title: calculateDuration(),
    },

    {
      id: 5,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.25 1V3.5M12.75 1V3.5M1.5 7.25H16.5M3 2.25H15C15.8284 2.25 16.5 2.92157 16.5 3.75V15C16.5 15.8284 15.8284 16.5 15 16.5H3C2.17157 16.5 1.5 15.8284 1.5 15V3.75C1.5 2.92157 2.17157 2.25 3 2.25Z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "Start Date",
      title: formatDate(data?.startDate),
    },

    {
      id: 6,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.25 1V3.5M12.75 1V3.5M1.5 7.25H16.5M3 2.25H15C15.8284 2.25 16.5 2.92157 16.5 3.75V15C16.5 15.8284 15.8284 16.5 15 16.5H3C2.17157 16.5 1.5 15.8284 1.5 15V3.75C1.5 2.92157 2.17157 2.25 3 2.25Z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "End Date",
      title: formatDate(data?.endDate),
    },

    {
      id: 2,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.7 17.2C1.5 17.2 1.3 17.1 1.2 17C1.1 16.8 1 16.7 1 16.5C1 15.1 1.4 13.7 2.1 12.4C2.8 11.2 3.9 10.1 5.1 9.4C4.6 8.8 4.2 8 4 7.2C3.9 6.4 3.9 5.5 4.1 4.8C4.3 4 4.8 3.2 5.3 2.6C5.9 2 6.6 1.5 7.3 1.3C7.9 1.1 8.5 1 9.1 1C9.3 1 9.6 1 9.8 1C10.6 1.1 11.4 1.4 12.1 1.9C12.8 2.4 13.3 3 13.7 3.7C14.1 4.4 14.3 5.2 14.3 6.1C14.3 7.3 13.9 8.5 13.1 9.4C13.7 9.8 14.3 10.2 14.9 10.7C15.7 11.5 16.2 12.3 16.7 13.3C17.1 14.3 17.3 15.3 17.3 16.4C17.3 16.6 17.2 16.8 17.1 16.9C17 17 16.8 17.1 16.6 17.1C16.5 17.1 16.4 17.1 16.3 17C16.2 17 16.1 16.9 16.1 16.8C16 16.7 16 16.7 15.9 16.6C15.9 16.5 15.8 16.4 15.8 16.3C15.8 15.4 15.6 14.6 15.3 13.8C15 13 14.5 12.3 13.8 11.7C13.2 11.2 12.6 10.7 11.9 10.4C11.1 10.9 10.2 11.2 9.1 11.2C8.1 11.2 7.1 10.9 6.3 10.4C5.2 10.9 4.2 11.7 3.5 12.8C2.8 13.9 2.4 15.1 2.4 16.4C2.4 16.6 2.3 16.8 2.2 16.9C2.1 17.1 1.9 17.2 1.7 17.2ZM9.1 2.5C8.4 2.5 7.7 2.7 7.1 3.1C6.4 3.5 6 4.1 5.7 4.7C5.4 5.4 5.3 6.1 5.5 6.9C5.6 7.6 6 8.3 6.5 8.8C7 9.3 7.7 9.7 8.4 9.8C8.6 9.8 8.9 9.9 9.1 9.9C9.6 9.9 10.1 9.8 10.5 9.6C11.2 9.3 11.7 8.9 12.2 8.2C12.6 7.6 12.8 6.9 12.8 6.2C12.8 5.2 12.4 4.3 11.7 3.6C11 2.8 10.1 2.5 9.1 2.5Z"
              fill="currentColor"
            />
          </svg>
        </>
      ),
      sub_title: "Price per Person",
      title: data?.perPersonCost
        ? `₹${data.perPersonCost.toLocaleString()}`
        : "N/A",
    },

    {
      id: 3,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12.75 6.75C14.1307 6.75 15.25 5.63071 15.25 4.25C15.25 2.86929 14.1307 1.75 12.75 1.75C11.3693 1.75 10.25 2.86929 10.25 4.25C10.25 5.63071 11.3693 6.75 12.75 6.75Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12.75 6.75V15.25M9 15.25H16.5M5.25 4.25C5.25 5.63071 4.13071 6.75 2.75 6.75C1.36929 6.75 0.25 5.63071 0.25 4.25C0.25 2.86929 1.36929 1.75 2.75 1.75C4.13071 1.75 5.25 2.86929 5.25 4.25ZM1.5 15.25H4V8.5L6.5 9.25V10.75L4 10L4.25 15.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "PickUp Point",
      title: Array.isArray(data?.meetingPoint)
        ? data.meetingPoint.length > 0
          ? data.meetingPoint.join(" → ")
          : "N/A"
        : data?.meetingPoint || "N/A",
    },

    {
      id: 4,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 15.75C12.7279 15.75 15.75 12.7279 15.75 9C15.75 5.27208 12.7279 2.25 9 2.25C5.27208 2.25 2.25 5.27208 2.25 9C2.25 12.7279 5.27208 15.75 9 15.75Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 8.25H9.75V6H8.25V8.25H6V9.75H8.25V12H9.75V9.75H12V8.25Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "Available Seats",
      title: `${data?.remainingSeats || 0} / ${data?.totalSeats || 0}`,
    },

    {
      id: 7,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 2.25H15C15.8284 2.25 16.5 2.92157 16.5 3.75V14.25C16.5 15.0784 15.8284 15.75 15 15.75H3C2.17157 15.75 1.5 15.0784 1.5 14.25V3.75C1.5 2.92157 2.17157 2.25 3 2.25Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M1.5 5.25H16.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ),
      sub_title: "Transport Type",
      title: data?.transportType || "N/A",
    },

    {
      id: 8,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 1.5C4.86 1.5 1.5 4.86 1.5 9C1.5 13.14 4.86 16.5 9 16.5C13.14 16.5 16.5 13.14 16.5 9C16.5 4.86 13.14 1.5 9 1.5ZM9 15C5.685 15 3 12.315 3 9C3 5.685 5.685 3 9 3C12.315 3 15 5.685 15 9C15 12.315 12.315 15 9 15Z"
              fill="currentColor"
            />
            <path
              d="M9.75 5.25H8.25V9.75H12V8.25H9.75V5.25Z"
              fill="currentColor"
            />
          </svg>
        </>
      ),
      sub_title: "Guide Name",
      title: data?.guideName || "Not Assigned",
    },

    {
      id: 9,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.25 3H15.75C16.5 3 17.25 3.75 17.25 4.5V13.5C17.25 14.25 16.5 15 15.75 15H2.25C1.5 15 0.75 14.25 0.75 13.5V4.5C0.75 3.75 1.5 3 2.25 3ZM15.75 4.5H2.25V4.5H15.75V4.5ZM15.75 13.5H2.25V6.75H15.75V13.5Z"
              fill="currentColor"
            />
          </svg>
        </>
      ),
      sub_title: "Tour Code",
      title: data?.tourCode || "N/A",
    },

    {
      id: 10,
      icon: (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 1.5C4.86 1.5 1.5 4.86 1.5 9C1.5 13.14 4.86 16.5 9 16.5C13.14 16.5 16.5 13.14 16.5 9C16.5 4.86 13.14 1.5 9 1.5ZM9 15C5.685 15 3 12.315 3 9C3 5.685 5.685 3 9 3C12.315 3 15 5.685 15 9C15 12.315 12.315 15 9 15Z"
              fill="currentColor"
            />
            <path
              d="M12.5 9.75H8.25V5.25H9.75V8.25H12.5V9.75Z"
              fill="currentColor"
            />
          </svg>
        </>
      ),
      sub_title: "City",
      title: typeof data?.cityId === 'object' && data.cityId ? data.cityId.cityName : "N/A",
    },
  ];

  return (
    <ul>
      {list_data.map((item) => (
        <li key={item.id}>
          <span className="icon">{item.icon}</span>
          <div>
            <span className="title">{item.sub_title}</span>
            <span className="duration">{item.title}</span>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default FeatureList;
