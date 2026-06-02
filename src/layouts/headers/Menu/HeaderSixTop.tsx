import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import type { AppDispatch, RootState } from "../../../redux/store";
import { useEffect, useState } from "react";
import { fetchCompany } from "../../../redux/features/companySlice";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const HeaderSixTop = ({ userData: propUserData }: any) => {
  const dispatch = useDispatch<AppDispatch>()
  const { data } = useSelector((state: RootState) => state.company)
  const [localUserData, setLocalUserData] = useState<any>(null);

  // Use prop data if available, otherwise use locally fetched data
  const userData = propUserData || localUserData;

  useEffect(() => {
    dispatch(fetchCompany());
  }, [dispatch])

  // Fetch user data independently so it's available on every page
  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      if (!token || !userId) return;

      try {
        const res = await axios.get(`${BASE_URL}users/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setLocalUserData(res.data.data);
      } catch (err) {
        console.error("HeaderSixTop: Error fetching user data:", err);
      }
    };

    // Only fetch if no prop data was provided
    if (!propUserData) {
      fetchUserData();
    }
  }, [propUserData]);

  return (
    <div className="tg-header-top tg-header-top-space tg-primary-bg d-none d-lg-block">
      <div className="container">
        <div className="row">
          <div className="col-lg-4">
            <div className="tg-header-top-info d-flex align-items-center">
              {/* <Link to="https://www.google.com/maps/@41.6758525,-86.2531698,18.17z">
                <i className="mr-5 fa-regular fa-location-dot"></i>
                {data?.address || 'Tower second  floor indrapuri bhopal'}
              </Link>
              <span className="tg-header-dvdr mr-10 ml-10"></span> */}
              <Link to="mailto:info@Tourex.com" style={{ display: 'flex', gap: 4 }}>
                <i className="mr-5 fa-regular fa-envelope mt-2" ></i> {data?.supportEmail || 'yatra@yatra.com'}
              </Link>
              <span className="tg-header-dvdr mr-10 ml-10"></span>
              <Link to="mailto:info@Tourex.com" style={{ display: 'flex', gap: 4 }}>
                <i className="mr-5 fa-regular fa-phone mt-2" ></i> {data?.contactNumber || 'yatra@yatra.com'}
              </Link>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="tg-header-top-info d-flex align-items-center justify-content-end">
              {localStorage.getItem("token") && (
                <span style={{
                  color: 'white',
                  fontWeight: 300,
                  fontSize: '16px',
                }}>
                  Welcome,   <span style={{ fontWeight: 'bold' }}>{userData?.fullName}</span>  {""}   
                  {localStorage.getItem('UserType') === 'Agent' && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: userData?.agents?.isPaid
                          ? "linear-gradient(135deg,#6a11cb,#2575fc)"
                          : "#e5e7eb",
                        color: userData?.agents?.isPaid ? "#fff" : "#555",
                        border: userData?.agents?.isPaid
                          ? "1px solid #000000ff"
                          : "1px solid #000000ff",
                      }}
                    >
                      {userData?.agents?.isPaid ? "⭐ Super Agent" : "Free Agent"}
                    </span>
                  )}
                </span>
              )}
              <span className="tg-header-dvdr mr-10 ml-10"></span>

              {localStorage.getItem('UserType') === 'Agent' && (
                <span style={{
                  color: 'white',
                  fontWeight: 300,
                  fontSize: '16px',

                }}>
                  wallet Balance:₹{userData?.agents?.wallet.toFixed(2) ?? userData?.wallet.toFixed(2) ?? 0}
                </span>
              )}
              {/* <span className="tg-header-dvdr mr-10 ml-10"></span>
              <Link to={`tel:${data?.contactNumber}`}>
                <i className="fa-sharp fa-regular fa-phone"></i>
                {""} {data?.contactNumber || '+1234567890'}
              </Link> */}
              <span className="tg-header-dvdr mr-10 ml-10"></span>

              {localStorage.getItem("token") ? (
                <Link to="/profile">
                  <i className="fa-regular fa-user"></i> Profile
                </Link>
              ) : (
                <Link to="/login">
                  <i className="fa-regular fa-user"></i> Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderSixTop;
