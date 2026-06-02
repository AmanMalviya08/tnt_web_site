import React, { useEffect, useState } from "react";
import HeaderSix from "../layouts/headers/HeaderSix";
import FooterSix from "../layouts/footers/FooterSix";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import SEO from "../components/SEO";


const BASE_URL = import.meta.env.VITE_BASE_URL;

interface UserPreferences {
  preferredTransport: string[];
  preferredDestinations: string[];
  language?: string;
}

interface AgentRating {
  average: number;
  totalReviews: number;
}

interface AgentDocument {
  name: string;
  url: string;
}

interface AgentData {
  _id: string;
  firstName: string;
  lastName: string;
  userId: string;
  email: string;
  phone: string;
  alternatePhone: string;
  profileImage: string;
  experienceYears: number;
  specialties: string[];
  preferredLanguages: string[];
  certifications: string[];
  bio: string;
  status: string;
  availabilityStatus: string;
  totalBookingsHandled: number;
  assignedBookingIds: string[];
  assignedTourIds: string[];
  isDisabled: boolean;
  verificationStatus: string;
  wallet: number;
  documents: AgentDocument[];
  bankDetails?: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    accountHolderName: string;
  };
  upiId?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  fullName: string;
  id: string;
  rating: AgentRating;
  notes?: string;
  createdBy?: string;
  updatedBy?: string;
  isPaid?: boolean;
}

interface WalletTransaction {
  _id: string;
  userId: string;
  amount: number;
  type: "Credit" | "Debit";
  category: string;
  status: "Completed" | "Pending" | "Rejected";
  description: string;
  bookingId?: string;
  transactionId?: string;
  paymentTransactionId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface WalletData {
  success: boolean;
  walletBalance: number;
  transactions: WalletTransaction[];
}

interface User {
  phoneOtp: { attempts: number };
  preferences: UserPreferences;
  _id: string;
  firstName: string;
  phone: string;
  role: string;
  status: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isDisabled: boolean;
  createdAt: string;
  updatedAt: string;
  email?: string;
  lastName?: string;
  fullName: string;
  id: string;
  avatarUrl?: string;
  bio?: string;
  createdBy?: string;
  updatedBy?: string;
  agents?: AgentData;
}

// Update form data interface
interface UpdateUserData {
  firstName: string;
  lastName?: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
  preferences: UserPreferences;
  createdBy?: string;
  updatedBy?: string;
}

// Agent update data interface - matching backend payload
interface UpdateAgentData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  alternatePhone: string;
  profileImage: string;
  experienceYears: number;
  specialties: string[];
  preferredLanguages: string[];
  certifications: string[];
  bio: string;
  availabilityStatus: string;
  bankDetails?: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    accountHolderName: string;
  };
  upiId?: string;
  // Note: The following fields are not included as they are likely
  // auto-managed by the backend or not meant to be updated via profile
  // status: string;
  // rating: AgentRating;
  // totalBookingsHandled: number;
  // assignedBookingIds: string[];
  // assignedTourIds: string[];
  // documents: AgentDocument[];
  // notes: string;
  // isDisabled: boolean;
}

// Extract WalletView to prevent React from constantly unmounting it on state changes
const WalletView = ({
  walletData,
  loading,
  agentId,
  userData,
  onRefreshWallet,
}: {
  walletData: WalletData | null;
  loading: boolean;
  agentId?: string;
  userData: User | null;
  onRefreshWallet: () => void;
}) => {
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawalMethod, setWithdrawalMethod] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [requestAmount, setRequestAmount] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const createdBy = userData?.agents?.createdBy;
  const userId = localStorage.getItem("userId");

  const handleRaiseRequest = async () => {
    if (!requestAmount || parseFloat(requestAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!agentId) {
      toast.error("Agent ID not found. Please try again later.");
      return;
    }

    try {
      setIsSubmittingRequest(true);
      const res = await axios.post(
        `${BASE_URL}wallet/distributor/transfer`,
        {
          agentId: agentId,
          amount: parseFloat(requestAmount)
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (res.data.success) {
        toast.success("Credit request raised successfully!");
        setRequestAmount("");
        onRefreshWallet(); // Immediately fetch new transaction list
      } else {
        toast.error(res.data.message || "Failed to raise request");
      }
    } catch (error: any) {
      console.error("Error raising credit request:", error);
      toast.error(error.response?.data?.message || "Failed to raise credit request");
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleWithdrawal = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (walletData && parseFloat(withdrawAmount) > walletData.walletBalance) {
      toast.error("Insufficient balance");
      return;
    }

    if (!withdrawalMethod) {
      toast.error("Please select a withdrawal method");
      return;
    }

    try {
      setIsWithdrawing(true);
      const res = await axios.post(
        `${BASE_URL}wallet/withdraw`,
        { amount: parseFloat(withdrawAmount), withdrawalMethod: withdrawalMethod },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (res.data.success) {
        toast.success("Withdrawal request submitted successfully!");
        setWithdrawAmount("");
        setWithdrawalMethod("");
        onRefreshWallet(); // Fetch new balance/transactions immediately
      } else {
        toast.error(res.data.message || "Withdrawal request failed");
      }
    } catch (error: any) {
      console.error("Error processing withdrawal:", error);
      toast.error(error.response?.data?.message || "Failed to process withdrawal");
    } finally {
      setIsWithdrawing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { class: string }> = {
      Completed: { class: "success" },
      Pending: { class: "warning" },
      Rejected: { class: "danger" },
    };

    const config = statusConfig[status] || { class: "secondary" };
    return <span className={`badge bg-${config.class}`}>{status}</span>;
  };

  const getTypeBadge = (type: string) => {
    return (
      <span className={`badge bg-${type === "Credit" ? "success" : "danger"}`}>
        {type}
      </span>
    );
  };

  return (
    <div className="tg-blog-sidebar-box">
      <h4 className="tg-blog-sidebar-title mb-30">My Wallet</h4>

      {loading ? (
        <div className="text-center">
          <div className="spinner-border"></div>
          <p className="mt-2">Loading wallet data...</p>
        </div>
      ) : !walletData ? (
        <div className="alert alert-warning">
          Failed to load wallet data. Please try again later.
        </div>
      ) : (
        <>
          {/* Wallet Balance Card */}
          <div className="card mb-4" style={{
            background: "linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)",
            border: "none",
            borderRadius: "12px"
          }}>
            <div className="card-body text-center py-4">
              <h6 className="text-white mb-2" style={{ opacity: 0.9 }}>
                Available Balance
              </h6>
              <h2 className="text-white mb-0" style={{
                fontSize: "2.5rem",
                fontWeight: "bold"
              }}>
                ₹{walletData.walletBalance.toFixed(2)}
              </h2>
            </div>
          </div>
          <div style={{ marginBottom: "20px", border: "1px solid #dee2e6", borderRadius: "8px" }}>
            <div style={{ padding: "20px" }}>

              <h5 style={{ marginBottom: "15px", fontWeight: "600", display: "flex", alignItems: "center" }}>
                <i className="fas fa-money-bill-wave" style={{ marginRight: "8px" }}></i>
                Request Withdrawal
              </h5>

              <div style={{ display: "flex", flexWrap: "wrap", rowGap: "15px" }}>

                {/* Left Section */}
                <div style={{ flex: "1 1 65%", paddingRight: "15px", minWidth: "250px" }}>

                  {/* Amount */}
                  <div style={{ marginBottom: "15px" }}>

                    <label style={{ marginBottom: "5px", display: "block", fontSize: "14px" }}>
                      Amount to Withdraw (₹)
                    </label>

                    <input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="Enter amount"
                      min="1"
                      max={walletData?.walletBalance || 0}
                      disabled={isWithdrawing}
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #ced4da",
                        borderRadius: "6px",
                        fontSize: "14px"
                      }}
                    />

                    <small style={{ color: "#6c757d", marginTop: "5px", display: "block" }}>
                      Available: ₹{walletData?.walletBalance.toFixed(2)}
                    </small>

                  </div>

                  {/* Method */}
                  <div>

                    <label style={{ marginBottom: "5px", display: "block", fontSize: "14px" }}>
                      Withdrawal Method
                    </label>

                    <select
                      value={withdrawalMethod}
                      onChange={(e) => setWithdrawalMethod(e.target.value)}
                      disabled={isWithdrawing}
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #ced4da",
                        borderRadius: "6px",
                        fontSize: "14px",
                        background: "#fff"
                      }}
                    >
                      <option value="">Select Method</option>
                      <option value="Bank">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                    </select>

                  </div>

                </div>

                {/* Right Section */}
                <div style={{
                  flex: "1 1 35%",
                  display: "flex",
                  alignItems: "flex-end",
                  minWidth: "200px"
                }}>

                  <button
                    onClick={handleWithdrawal}
                    disabled={isWithdrawing || !withdrawAmount || !withdrawalMethod}
                    style={{
                      width: "100%",
                      padding: "12px",
                      background: "#0d6efd",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      cursor: (isWithdrawing || !withdrawAmount || !withdrawalMethod) ? "not-allowed" : "pointer",
                      opacity: (isWithdrawing || !withdrawAmount || !withdrawalMethod) ? 0.7 : 1,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center"
                    }}
                  >

                    {isWithdrawing ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm"
                          style={{ marginRight: "8px" }}
                        ></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane" style={{ marginRight: "8px" }}></i>
                        Submit Request
                      </>
                    )}

                  </button>

                </div>

              </div>

            </div>
          </div>
          {createdBy && createdBy !== userId && (
            <div>
              <div style={{ marginBottom: "20px", border: "1px solid #dee2e6", borderRadius: "8px" }}>
                <div style={{ padding: "20px" }}>

                  <h5 style={{ marginBottom: "15px", fontWeight: "600", display: "flex", alignItems: "center" }}>
                    <i className="fas fa-hand-holding-usd" style={{ marginRight: "8px" }}></i>
                    Raise Credit Request
                  </h5>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "15px" }}>
                    <div style={{ flex: "1 1 65%", minWidth: "250px" }}>
                      <label style={{ marginBottom: "5px", display: "block", fontSize: "14px" }}>
                        Requested Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={requestAmount}
                        onChange={(e) => setRequestAmount(e.target.value)}
                        placeholder="Enter amount to request"
                        min="1"
                        disabled={isSubmittingRequest}
                        style={{
                          width: "100%",
                          padding: "10px",
                          border: "1px solid #ced4da",
                          borderRadius: "6px",
                          fontSize: "14px"
                        }}
                      />
                    </div>

                    <div style={{ flex: "1 1 calc(35% - 15px)", minWidth: "200px" }}>
                      <button
                        onClick={handleRaiseRequest}
                        disabled={isSubmittingRequest || !requestAmount}
                        style={{
                          width: "100%",
                          padding: "12px",
                          background: "#198754",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          cursor: (isSubmittingRequest || !requestAmount) ? "not-allowed" : "pointer",
                          opacity: (isSubmittingRequest || !requestAmount) ? 0.7 : 1,
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center"
                        }}
                      >
                        {isSubmittingRequest ? (
                          <>
                            <span className="spinner-border spinner-border-sm" style={{ marginRight: "8px" }}></span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-plus-circle" style={{ marginRight: "8px" }}></i>
                            Raise Request
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          {/* Transactions Section */}
          <h5 className="mb-3">Transaction History</h5>

          {walletData.transactions.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-receipt" style={{ fontSize: "60px", color: "#adb5bd" }}></i>
              <p className="text-muted mb-0 mt-3">No transactions yet.</p>
            </div>
          ) : (
            <div className="table-responsive-lg" style={{ width: "100%", overflowY: 'auto', height: '20rem' }}>
              <table className="table table-bordered table-striped table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {walletData.transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td>
                        <small>
                          {new Date(transaction.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </small>
                      </td>
                      <td>
                        <div>{transaction.description}</div>
                        {transaction.transactionId && (
                          <small className="text-muted">
                            ID: {transaction.transactionId}
                          </small>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {transaction.category}
                        </span>
                      </td>
                      <td>{getTypeBadge(transaction.type)}</td>
                      <td className="text-end">
                        <strong
                          style={{
                            color: transaction.type === "Credit" ? "#28a745" : "#dc3545",
                          }}
                        >
                          {transaction.type === "Credit" ? "+" : "-"}₹
                          {transaction.amount.toFixed(2)}
                        </strong>
                      </td>
                      <td className="text-center">
                        {getStatusBadge(transaction.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <style>{`
        .table-responsive-lg {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          max-width: 100%;
        }
        
        @media (max-width: 992px) {
          table {
            min-width: 900px;
          }
        }
        
        .badge {
          padding: 0.4em 0.8em;
          font-size: 0.85em;
        }

        .card {
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
};

const UserProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const role = localStorage.getItem("UserType");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
    fetchBookings();
    if (role === "Agent") {
      fetchWalletData();
    }
  }, [userData?.role]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const id = localStorage.getItem("userId");
      if (!id) {
        throw new Error("User ID not found ");
      }
      const res = await axios.get(`${BASE_URL}users/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setUserData(res.data.data);
    } catch (err) {
      console.error("Error fetching user data:", err);
      setError("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setBookingLoading(true);
      const id = localStorage.getItem("userId");
      if (!id) throw new Error("User ID not found");

      const res = await axios.get(`${BASE_URL}bookings/user`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        params: { userId: id },
      });

      setBookings(res.data.data || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      toast.error("Failed to load bookings");
    } finally {
      setBookingLoading(false);
    }
  };

  const fetchWalletData = async () => {
    try {
      setWalletLoading(true);
      const res = await axios.get(`${BASE_URL}wallet/my-wallet`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setWalletData(res.data);
    } catch (err) {
      console.error("Error fetching wallet data:", err);
      toast.error("Failed to load wallet data");
    } finally {
      setWalletLoading(false);
    }
  };

  const handleLogOut = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("hasCountedBefore");
    localStorage.removeItem("UserType");
    navigate("/login");
  };

  const handleUpdateUser = async (
    updateData: UpdateUserData | UpdateAgentData,
  ) => {
    try {
      const id = localStorage.getItem("userId");
      if (!id) {
        throw new Error("User ID not found");
      }

      let res;
      if (role === "Agent") {
        // Update agent profile using the agents endpoint
        const agentId = userData?.agents?._id;
        if (!agentId) throw new Error("Agent ID not found");

        res = await axios.put(`${BASE_URL}agents/${agentId}`, updateData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      } else {
        // Update regular user profile
        res = await axios.put(`${BASE_URL}users/${id}`, updateData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      }

      // Refresh user data after successful update
      await fetchUserData();
      toast.success("Profile updated successfully!");
      return res.data;
    } catch (error: any) {
      console.error("Error updating user:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to update profile";
      toast.error(errorMessage);
      throw error;
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="tg-blog-sidebar-box">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading profile data...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="tg-blog-sidebar-box">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      );
    }

    if (!userData) {
      return (
        <div className="tg-blog-sidebar-box">
          <div className="alert alert-warning" role="alert">
            No user data found.
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case "dashboard":
        return <DashboardView user={userData} />;
      case "edit-profile":
        return <EditProfileView user={userData} onUpdate={handleUpdateUser} />;
      case "my-bookings":
        return <MyBookingsView bookings={bookings} loading={bookingLoading} />;
      case "my-wallet":
        return <WalletView walletData={walletData} loading={walletLoading} agentId={userData?.agents?._id} userData={userData} onRefreshWallet={fetchWalletData} />;
      default:
        return <DashboardView user={userData} />;
    }
  };

  // Get user's first initial for fallback
  const getUserInitial = () => {
    if (role === "Agent" && userData?.agents) {
      return userData.agents.firstName?.[0]?.toUpperCase() || "A";
    }
    return userData?.firstName?.[0]?.toUpperCase() || "U";
  };

  // Get user's full name or fallback
  const getUserFullName = () => {
    if (role === "Agent" && userData?.agents) {
      return `${userData.agents.fullName}`;
    }
    return userData?.fullName || "User";
  };

  // Get user's email or fallback
  const getUserEmail = () => {
    if (role === "Agent" && userData?.agents) {
      return userData.agents.email || "Loading...";
    }
    return userData?.email || "Loading...";
  };

  // Get avatar URL - prefer agent profile image if available
  const getAvatarUrl = () => {
    if (userData?.role === "Agent" && userData.agents?.profileImage) {
      return userData.agents.profileImage;
    }
    return userData?.avatarUrl;
  };

  const [imageError, setImageError] = useState(false);

  const EditProfileView = ({
    user,
    onUpdate,
  }: {
    user: User;
    onUpdate: (data: UpdateUserData | UpdateAgentData) => void;
  }) => {
    const isAgent = role === "Agent";
    const agentData = user.agents;

    // Common form state
    const [formData, setFormData] = useState({
      firstName: user.firstName,
      lastName: user.lastName || "",
      email: user.email || "",
      avatarUrl: user.avatarUrl || "",
      bio: user.bio || "",
      preferences: {
        preferredTransport: user.preferences.preferredTransport.join(", "),
        preferredDestinations:
          user.preferences.preferredDestinations.join(", "),
        language: user.preferences.language || "",
      },
    });

    // Agent specific form state
    const [agentFormData, setAgentFormData] = useState({
      firstName: agentData?.firstName || "",
      lastName: agentData?.lastName || "",
      email: agentData?.email || "",
      phone: agentData?.phone || "",
      alternatePhone: agentData?.alternatePhone || "",
      profileImage: agentData?.profileImage || "",
      experienceYears: agentData?.experienceYears || 0,
      specialties: agentData?.specialties.join(", ") || "",
      preferredLanguages: agentData?.preferredLanguages.join(", ") || "",
      certifications: agentData?.certifications.join(", ") || "",
      bio: agentData?.bio || "",
      availabilityStatus: agentData?.availabilityStatus || "Available",
      bankDetails: {
        accountNumber: agentData?.bankDetails?.accountNumber || "",
        bankName: agentData?.bankDetails?.bankName || "",
        ifscCode: agentData?.bankDetails?.ifscCode || "",
        accountHolderName: agentData?.bankDetails?.accountHolderName || ""
      },
      upiId: agentData?.upiId || ""
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{
      type: "success" | "error";
      text: string;
    } | null>(null);

    // Image preview states
    const [imagePreview, setImagePreview] = useState<string>(
      isAgent ? (agentData?.profileImage || "") : (user.avatarUrl || "")
    );
    const [_imageFile, setImageFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Handle image file selection and upload to cloud
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast.error('Please select a valid image file');
          return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          toast.error('Image size should be less than 5MB');
          return;
        }

        setImageFile(file);

        // Create local preview URL immediately for better UX
        const localPreviewUrl = URL.createObjectURL(file);
        setImagePreview(localPreviewUrl);

        // Upload to cloud
        try {
          setIsUploading(true);
          const formData = new FormData();
          formData.append('file', file);

          toast.loading('Uploading image...', { id: 'image-upload' });

          const response = await axios.post(`${BASE_URL}uploads/single`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });

          if (response.data.success) {
            const cloudImageUrl = response.data.data.location;

            // Update preview with cloud URL
            setImagePreview(cloudImageUrl);

            // Update form data with the cloud URL
            if (isAgent) {
              setAgentFormData(prev => ({ ...prev, profileImage: cloudImageUrl }));
            } else {
              setFormData(prev => ({ ...prev, avatarUrl: cloudImageUrl }));
            }

            toast.success('Image uploaded successfully!', { id: 'image-upload' });
          } else {
            throw new Error('Upload failed');
          }
        } catch (error: any) {
          console.error('Error uploading image:', error);
          toast.error('Failed to upload image. Please try again.', { id: 'image-upload' });

          // Reset on error
          setImagePreview('');
          setImageFile(null);
        } finally {
          setIsUploading(false);
        }
      }
    };

    // Handle image URL input
    const handleImageUrlChange = (url: string) => {
      setImagePreview(url);
      setImageFile(null);

      if (isAgent) {
        setAgentFormData(prev => ({ ...prev, profileImage: url }));
      } else {
        setFormData(prev => ({ ...prev, avatarUrl: url }));
      }
    };

    // Remove image
    const handleRemoveImage = () => {
      setImagePreview("");
      setImageFile(null);

      if (isAgent) {
        setAgentFormData(prev => ({ ...prev, profileImage: "" }));
      } else {
        setFormData(prev => ({ ...prev, avatarUrl: "" }));
      }
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      setMessage(null);

      try {
        if (isAgent) {
          const updateData: UpdateAgentData = {
            firstName: agentFormData.firstName,
            lastName: agentFormData.lastName,
            email: agentFormData.email,
            phone: agentFormData.phone,
            alternatePhone: agentFormData.alternatePhone,
            profileImage: agentFormData.profileImage,
            experienceYears: agentFormData.experienceYears,
            specialties: agentFormData.specialties
              .split(",")
              .map((item) => item.trim())
              .filter((item) => item),
            preferredLanguages: agentFormData.preferredLanguages
              .split(",")
              .map((item) => item.trim())
              .filter((item) => item),
            certifications: agentFormData.certifications
              .split(",")
              .map((item) => item.trim())
              .filter((item) => item),
            bio: agentFormData.bio,
            availabilityStatus: agentFormData.availabilityStatus,
            bankDetails: agentFormData.bankDetails,
            upiId: agentFormData.upiId
          };
          await onUpdate(updateData);
        } else {
          // Update regular user data
          const updateData: UpdateUserData = {
            firstName: formData.firstName,
            lastName: formData.lastName || undefined,
            email: formData.email || undefined,
            avatarUrl: formData.avatarUrl || undefined,
            bio: formData.bio || undefined,
            preferences: {
              preferredTransport: formData.preferences.preferredTransport
                .split(",")
                .map((item) => item.trim())
                .filter((item) => item),
              preferredDestinations: formData.preferences.preferredDestinations
                .split(",")
                .map((item) => item.trim())
                .filter((item) => item),
              language: formData.preferences.language || undefined,
            },
            createdBy: user.createdBy,
            updatedBy: user.updatedBy,
          };
          await onUpdate(updateData);
        }
        setMessage({ type: "success", text: "Profile updated successfully!" });
      } catch (error) {
        setMessage({
          type: "error",
          text: "Failed to update profile. Please try again.",
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    const handleChange = (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const { name, value } = e.target;

      if (isAgent && name.startsWith("agent.")) {
        const agentField = name.split(".")[1];

        // Handle nested bank details
        if (agentField === "bankDetails") {
          const bankField = name.split(".")[2];
          setAgentFormData((prev) => ({
            ...prev,
            bankDetails: {
              ...prev.bankDetails,
              [bankField]: value
            }
          }));
        } else {
          setAgentFormData((prev) => ({
            ...prev,
            [agentField]:
              name === "agent.experienceYears" ? parseInt(value) || 0 : value,
          }));
        }
      } else if (name.startsWith("preferences.")) {
        const prefField = name.split(".")[1];
        setFormData((prev) => ({
          ...prev,
          preferences: {
            ...prev.preferences,
            [prefField]: value,
          },
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    };

    return (
      <div className="tg-blog-sidebar-box">
        <h4 className="tg-blog-sidebar-title mb-30">
          {isAgent ? "Edit Agent Profile" : "Edit Profile"}
        </h4>
        {message && (
          <div
            className={`alert alert-${message.type === "success" ? "success" : "danger"
              } mb-3`}
          >
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="row">
            {isAgent ? (
              // Agent Edit Form
              <>
                {/* Profile Image Upload Section */}
                <div className="col-12 mb-30">
                  <div className="tg-checkout-form-input">
                    <label className="mb-3">Profile Image</label>

                    {/* Image Preview */}
                    <div className="text-center mb-3">
                      {imagePreview ? (
                        <div className="position-relative d-inline-block">
                          <img
                            src={imagePreview}
                            alt="Profile Preview"
                            className="rounded-circle border"
                            style={{
                              width: "150px",
                              height: "150px",
                              objectFit: "cover",
                              border: "4px solid #e9ecef",
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://via.placeholder.com/150?text=No+Image";
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="btn btn-danger btn-sm position-absolute"
                            style={{
                              top: "0",
                              right: "0",
                              borderRadius: "50%",
                              width: "30px",
                              height: "30px",
                              padding: "0",
                            }}
                            title="Remove image"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <div
                          className="rounded-circle border d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "150px",
                            height: "150px",
                            border: "4px solid #e9ecef",
                            backgroundColor: "#f8f9fa",
                            color: "#6c757d",
                          }}
                        >
                          <i className="fas fa-user" style={{ fontSize: "60px" }}></i>
                        </div>
                      )}
                    </div>

                    {/* Upload Button */}
                    <div className="d-flex gap-2 mb-3 justify-content-center flex-wrap">
                      <label
                        className={`btn btn-primary btn-sm ${isUploading ? 'disabled' : ''}`}
                        style={{ cursor: isUploading ? 'not-allowed' : 'pointer' }}
                      >
                        {isUploading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-upload me-2"></i>
                            Upload Image
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          style={{ display: "none" }}
                          disabled={isUploading}
                        />
                      </label>
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="btn btn-outline-danger btn-sm"
                        >
                          <i className="fas fa-trash me-2"></i>
                          Remove
                        </button>
                      )}
                    </div>

                    {/* URL Input Option */}
                    <div className="mt-3">
                      <label className="form-label small text-muted">Or enter image URL:</label>
                      <input
                        className="input"
                        type="url"
                        value={agentFormData.profileImage}
                        onChange={(e) => handleImageUrlChange(e.target.value)}
                        placeholder="https://example.com/profile.jpg"
                      />
                      <small className="text-muted d-block mt-1">
                        Accepted formats: JPG, PNG, GIF (Max 5MB)
                      </small>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>First Name *</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.firstName"
                      value={agentFormData.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Last Name *</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.lastName"
                      value={agentFormData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Email Address *</label>
                    <input
                      className="input"
                      type="email"
                      name="agent.email"
                      value={agentFormData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Phone *</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.phone"
                      value={agentFormData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Alternate Phone</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.alternatePhone"
                      value={agentFormData.alternatePhone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Experience Years *</label>
                    <input
                      className="input"
                      type="number"
                      name="agent.experienceYears"
                      value={agentFormData.experienceYears}
                      onChange={handleChange}
                      required
                      min="0"
                      max="50"
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Availability Status</label>
                    <select
                      className="input"
                      name="agent.availabilityStatus"
                      value={agentFormData.availabilityStatus}
                      onChange={handleChange}
                    >
                      <option value="Available">Available</option>
                      <option value="Busy">Busy</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>
                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Specialties (comma separated)</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.specialties"
                      value={agentFormData.specialties}
                      onChange={handleChange}
                      placeholder="Enter Specialties"
                    />
                  </div>
                </div>
                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Preferred Languages </label>
                    <input
                      className="input"
                      type="text"
                      name="agent.preferredLanguages"
                      value={agentFormData.preferredLanguages}
                      onChange={handleChange}
                      placeholder="Enter Your Preffered Languages "
                    />
                  </div>
                </div>
                {/* <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Certifications (comma separated)</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.certifications"
                      value={agentFormData.certifications}
                      onChange={handleChange}
                      placeholder="Enter Certifications You have done"
                    />
                  </div>
                </div> */}
                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Bio</label>
                    <textarea
                      className="input"
                      name="agent.bio"
                      value={agentFormData.bio}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Tell us about your experience as a travel agent, your expertise, and what makes you unique..."
                    />
                  </div>
                </div>

                {/* Bank Details Section */}
                <div className="col-12 mb-20">
                  <h5 className="mb-3">Bank Details & Payment Information</h5>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Account Number</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.bankDetails.accountNumber"
                      value={agentFormData.bankDetails.accountNumber}
                      onChange={handleChange}
                      placeholder="Enter Account Number"
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Bank Name</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.bankDetails.bankName"
                      value={agentFormData.bankDetails.bankName}
                      onChange={handleChange}
                      placeholder="Enter Bank Name"
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>IFSC Code</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.bankDetails.ifscCode"
                      value={agentFormData.bankDetails.ifscCode}
                      onChange={handleChange}
                      placeholder="Enter IFSC Code"
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Account Holder Name</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.bankDetails.accountHolderName"
                      value={agentFormData.bankDetails.accountHolderName}
                      onChange={handleChange}
                      placeholder="Enter Account Holder Name"
                    />
                  </div>
                </div>
                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>UPI ID</label>
                    <input
                      className="input"
                      type="text"
                      name="agent.upiId"
                      value={agentFormData.upiId}
                      onChange={handleChange}
                      placeholder="Enter UPI ID (e.g., yourname@paytm)"
                    />
                  </div>
                </div>
              </>
            ) : (
              // Regular User Edit Form
              <>
                <div className="col-12 mb-30">
                  <div className="tg-checkout-form-input">
                    <label className="mb-3">Profile Image</label>

                    {/* Image Preview */}
                    <div className="text-center mb-3">
                      {imagePreview ? (
                        <div className="position-relative d-inline-block">
                          <img
                            src={imagePreview}
                            alt="Profile Preview"
                            className="rounded-circle border"
                            style={{
                              width: "150px",
                              height: "150px",
                              objectFit: "cover",
                              border: "4px solid #e9ecef",
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://via.placeholder.com/150?text=No+Image";
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="btn btn-danger btn-sm position-absolute"
                            style={{
                              top: "0",
                              right: "0",
                              borderRadius: "50%",
                              width: "30px",
                              height: "30px",
                              padding: "0",
                            }}
                            title="Remove image"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <div
                          className="rounded-circle border d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "150px",
                            height: "150px",
                            border: "4px solid #e9ecef",
                            backgroundColor: "#f8f9fa",
                            color: "#6c757d",
                          }}
                        >
                          <i className="fas fa-user" style={{ fontSize: "60px" }}></i>
                        </div>
                      )}
                    </div>

                    {/* Upload Button */}
                    <div className="d-flex gap-2 mb-3 justify-content-center flex-wrap">
                      <label
                        className={`btn btn-primary btn-sm ${isUploading ? 'disabled' : ''}`}
                        style={{ cursor: isUploading ? 'not-allowed' : 'pointer' }}
                      >
                        {isUploading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-upload me-2"></i>
                            Upload Image
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          style={{ display: "none" }}
                          disabled={isUploading}
                        />
                      </label>
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="btn btn-outline-danger btn-sm"
                        >
                          <i className="fas fa-trash me-2"></i>
                          Remove
                        </button>
                      )}
                    </div>

                    {/* URL Input Option */}
                    <div className="mt-3">
                      <label className="form-label small text-muted">Or enter image URL:</label>
                      <input
                        className="input"
                        type="url"
                        value={formData.avatarUrl}
                        onChange={(e) => handleImageUrlChange(e.target.value)}
                        placeholder="https://example.com/avatar.jpg"
                      />
                      <small className="text-muted d-block mt-1">
                        Accepted formats: JPG, PNG, GIF (Max 5MB)
                      </small>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mb-20">


                  <div className="tg-checkout-form-input">
                    <label>First Name *</label>
                    <input
                      className="input"
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Last Name</label>
                    <input
                      className="input"
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Email Address</label>
                    <input
                      className="input"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                {/* Profile Image Upload Section */}

                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Bio</label>
                    <textarea
                      className="input"
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Preferred Transport (comma separated)</label>
                    <input
                      className="input"
                      type="text"
                      name="preferences.preferredTransport"
                      value={formData.preferences.preferredTransport}
                      onChange={handleChange}
                      placeholder="Flight, Cab, Train"
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Preferred Language</label>
                    <input
                      className="input"
                      type="text"
                      name="preferences.language"
                      value={formData.preferences.language}
                      onChange={handleChange}
                      placeholder="English"
                    />
                  </div>
                </div>
                <div className="col-12 mb-20">
                  <div className="tg-checkout-form-input">
                    <label>Preferred Destinations</label>
                    <input
                      className="input"
                      type="text"
                      name="preferences.preferredDestinations"
                      value={formData.preferences.preferredDestinations}
                      onChange={handleChange}
                      placeholder="Bali, Goa, Manali"
                    />
                  </div>
                </div>
              </>
            )}
            <div className="col-12 mt-20">
              <button type="submit" className="tg-btn" disabled={isSubmitting}>
                <span>{isSubmitting ? "Updating..." : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  const DashboardView = ({ user }: { user: User }) => {
    const [isAgent, setIsAGent] = useState(false);
    const [isPaying, setIsPaying] = useState(false);

    useEffect(() => {
      if (role === "Agent") {
        setIsAGent(true);
      } else {
        setIsAGent(false);
      }
    }, [role]);
    const agentData = user.agents;


    // ── Razorpay helper ──────────────────────────────────────────
    const loadRazorpayScript = (): Promise<boolean> =>
      new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.body.appendChild(s);
      });

    const handleBecomePaidAgent = async () => {
      const agentUserId = localStorage.getItem("userId");
      const token = localStorage.getItem("token");
      if (!agentUserId) { toast.error("User ID not found. Please log in again."); return; }

      try {
        setIsPaying(true);
        const orderRes = await axios.post(
          `${BASE_URL}checkout/agent-pay/${agentUserId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const responseData = orderRes?.data;
        const razorpayKeyId: string = responseData?.razorpayKeyId;
        const { id: orderId, amount, currency } = responseData?.razorpayOrder;

        const loaded = await loadRazorpayScript();
        if (!loaded) { toast.error("Failed to load payment gateway."); setIsPaying(false); return; }

        const options = {
          key: razorpayKeyId,
          amount,
          currency: currency ?? "INR",
          name: "Zhunjharo Travels",
          description: "Super Agent Subscription",
          order_id: orderId,
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verifyRes = await axios.post(
                `${BASE_URL}checkout/agent-pay/verify`,
                {
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                },
                { headers: { Authorization: `Bearer ${token}` } }
              );
              if (verifyRes?.data?.success) {
                toast.success("Payment successful! You are now a Super Agent 🎉");
                fetchUserData(); // Refresh so isPaid badge updates instantly
              } else {
                toast.error(verifyRes?.data?.message ?? "Payment verification failed.");
              }
            } catch (e: any) {
              toast.error(e?.response?.data?.message ?? "Payment verification failed.");
            } finally {
              setIsPaying(false);
            }
          },
          modal: { ondismiss: () => setIsPaying(false) },
          theme: { color: "#560ce3" },
        };
        new window.Razorpay(options).open();
      } catch (err: any) {
        toast.error(err?.response?.data?.message ?? "Failed to initiate payment.");
        setIsPaying(false);
      }
    };
    // ────────────────────────────────────────────────────────────

    return (
      <div className="tg-blog-sidebar-box">
        <h4 className="tg-blog-sidebar-title mb-30">
          {isAgent ? "Agent Dashboard" : "Account Overview"}
        </h4>
        <div className="tg-checkout-form-wrapper">
          <div className="row">
            {/* Common User Fields */}
            <div className="col-md-6 mb-20 " style={{ display: 'flex', gap: 4 }}>
              <strong>Full Name:</strong>
              <p>{getUserFullName()}</p>
            </div>
            <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
              <strong>Phone:</strong>
              <p>
                {user.phone}
                {user.isPhoneVerified ? (
                  <span className="ms-2 badge bg-success">Verified</span>
                ) : (
                  <span className="ms-2 badge bg-warning text-dark">
                    Not Verified
                  </span>
                )}
              </p>
            </div>
            <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
              <strong>Member Since:</strong>
              <p>
                {new Date(user.createdAt).toLocaleDateString("en-Gb", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                })}
              </p>
            </div>
            {/* {isAgent && (
 <div className="col-md-6 mb-20">
              <strong>Profile Status:</strong>
              <p>
                <span
                  className={`badge ${user.status === "Pending" ? "bg-info" : "bg-light text-dark"
                    }`}
                >
                  {user.status}
                </span>
              </p>
            </div>
            )} */}

            <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
              <strong>Role:</strong>
              <p>{user.role}</p>
            </div>

            {/* Agent Specific Fields */}
            {isAgent && agentData && (
              <>
                {/* ── Paid status badge row ── */}
                <div className="col-md-6 mb-20" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong>Agent Status:</strong>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "2px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700,
                    background: agentData.isPaid ? "linear-gradient(135deg,#6a11cb,#2575fc)" : "#e5e7eb",
                    color: agentData.isPaid ? "#fff" : "#555",
                    border: "1px solid #00000022",
                  }}>
                    {agentData.isPaid ? "⭐ Super Agent" : "Free Agent"}
                  </span>
                </div>

                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Agent Email:</strong>
                  <p>{agentData.email}</p>
                </div>
                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Experience:</strong>
                  <p>{agentData.experienceYears} years</p>
                </div>

                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Availability:</strong>
                  <p>
                    <span
                      className={`badge ${agentData.availabilityStatus === "Available"
                        ? "bg-success"
                        : "bg-warning"
                        }`}
                    >
                      {agentData.availabilityStatus}
                    </span>
                  </p>
                </div>
                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Verification Status:</strong>
                  <p>
                    <span
                      className={`badge ${agentData.verificationStatus === "Verified"
                        ? "bg-success"
                        : "bg-warning"
                        }`}
                    >
                      {agentData.verificationStatus}
                    </span>
                  </p>
                </div>
                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Total Bookings Handled:</strong>
                  <p>{agentData.totalBookingsHandled}</p>
                </div>
                <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Rating:</strong>
                  <p>
                    {agentData.rating.average > 0
                      ? `${agentData.rating.average}/5 (${agentData.rating.totalReviews} reviews)`
                      : "0"}
                  </p>
                </div>
                {agentData.specialties.length > 0 && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Specialties:</strong>
                    <p>{agentData.specialties.join(", ")}</p>
                  </div>
                )}
                {agentData.preferredLanguages.length > 0 && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Preferred Languages:</strong>
                    <p>{agentData.preferredLanguages.join(", ")}</p>
                  </div>
                )}
                {agentData.certifications.length > 0 && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Certifications:</strong> <br />
                    {/* <p>{agentData.certifications.join(", ")}</p> */}
                    <img
                      src={agentData.certifications[0] || ""}
                      alt="certification"
                      height={100}
                      width={150}
                      style={{
                        borderRadius: "8px",
                      }}
                    />
                  </div>
                )}
                {agentData.bio && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Bio:</strong>
                    <p>{agentData.bio}</p>
                  </div>
                )}

                {/* Bank Details Display */}
                {agentData.bankDetails && (
                  <>
                    <div className="col-12 mb-10 mt-20">
                      <h5>Bank Details & Payment Information</h5>
                    </div>
                    {agentData.bankDetails.accountNumber && (
                      <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                        <strong>Account Number:</strong>
                        <p>{agentData.bankDetails.accountNumber}</p>
                      </div>
                    )}
                    {agentData.bankDetails.bankName && (
                      <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                        <strong>Bank Name:</strong>
                        <p>{agentData.bankDetails.bankName}</p>
                      </div>
                    )}
                    {agentData.bankDetails.ifscCode && (
                      <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                        <strong>IFSC Code:</strong>
                        <p>{agentData.bankDetails.ifscCode}</p>
                      </div>
                    )}
                    {agentData.bankDetails.accountHolderName && (
                      <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                        <strong>Account Holder Name:</strong>
                        <p>{agentData.bankDetails.accountHolderName}</p>
                      </div>
                    )}
                  </>
                )}
                {agentData.upiId && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>UPI ID:</strong>
                    <p>{agentData.upiId}</p>
                  </div>
                )}
                {/* ── Upgrade banner for unpaid agents ── */}
                {!agentData.isPaid && (
                  <div className="col-12 mb-24" style={{ marginBottom: 24 }}>
                    <div style={{
                      background: "linear-gradient(135deg,#7b2ff7 0%,#560ce3 55%,#881ff7 100%)",
                      borderRadius: 18,
                      padding: "22px 26px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 16,
                      boxShadow: "0 6px 28px rgba(86,12,227,0.28)",
                    }}>
                      <div style={{ color: "#fff" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 22 }}>⭐</span>
                          <strong style={{ fontSize: "1.05rem", letterSpacing: "0.01em" }}>
                            Upgrade to Super Agent
                          </strong>
                        </div>
                        <p style={{ margin: 0, fontSize: "0.82rem", opacity: 0.85 }}>
                          Unlock exclusive benefits, higher commissions &amp; priority support.
                        </p>
                      </div>
                      <button
                        onClick={handleBecomePaidAgent}
                        disabled={isPaying}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "11px 22px",
                          borderRadius: 12,
                          border: "none",
                          background: isPaying ? "rgba(255,255,255,0.25)" : "#fff",
                          color: isPaying ? "#fff" : "#560ce3",
                          fontWeight: 700,
                          fontSize: "0.88rem",
                          cursor: isPaying ? "not-allowed" : "pointer",
                          boxShadow: "0 3px 12px rgba(0,0,0,0.15)",
                          transition: "all 0.2s",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isPaying ? (
                          <>
                            <span style={{
                              display: "inline-block", width: 14, height: 14,
                              border: "2px solid rgba(255,255,255,0.4)",
                              borderTopColor: "#fff", borderRadius: "50%",
                              animation: "spin 0.75s linear infinite",
                            }} />
                            Processing…
                          </>
                        ) : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                            Become Super Agent
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Regular User Fields */}
            {!isAgent && (
              <>
                {user.email && (
                  <div className="col-md-6 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Email:</strong>
                    <p>{user.email}</p>
                  </div>
                )}
                {user.bio && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Bio:</strong>
                    <p>{user.bio}</p>
                  </div>
                )}
                <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Preferred Transport:</strong>
                  <p>
                    {user.preferences.preferredTransport.join(", ") ||
                      "None specified"}
                  </p>
                </div>
                <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                  <strong>Preferred Destinations:</strong>
                  <p>
                    {user.preferences.preferredDestinations.join(", ") ||
                      "None specified"}
                  </p>
                </div>
                {user.preferences.language && (
                  <div className="col-12 mb-20" style={{ display: 'flex', gap: 4 }}>
                    <strong>Preferred Language:</strong>
                    <p>{user.preferences.language}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const MyBookingsView = ({
    bookings,
    loading,
  }: {
    bookings: any[];
    loading: boolean;
  }) => {
    return (
      <div className="tg-blog-sidebar-box">
        <h4 className="tg-blog-sidebar-title mb-30">My Bookings</h4>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border"></div>
            <p className="mt-2">Loading bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-5">
            <svg
              width="80"
              height="80"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 7H21"
                stroke="#adb5bd"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <rect
                x="3"
                y="5"
                width="18"
                height="16"
                rx="2"
                stroke="#adb5bd"
                strokeWidth="1.5"
              />
              <path
                d="M7 3V7M17 3V7"
                stroke="#adb5bd"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <p className="text-muted mb-0 mt-3">You have no bookings yet.</p>
          </div>
        ) : (
          <div
            className="table-responsive-lg"
            style={{
              width: "200rem",
            }}
          >
            <table
              className="table table-bordered table-striped table-hover"
              style={{
                width: "65rem",
              }}
            >
              <thead className="">
                <tr>
                  <th>No.</th>
                  <th>Booking ID</th>
                  <th>Package/Tour</th>
                  <th>Dates</th>
                  <th>Number of Travelers</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: any, i: number) => {
                  const getBookingName = () => {
                    if (
                      b.bookingType === "Package Tour" &&
                      b.selectedPackageId
                    ) {
                      return b.selectedPackageId.packageName;
                    } else if (
                      b.bookingType === "Group Tour" &&
                      b.selectedTourId
                    ) {
                      return b.selectedTourId.tourName;
                    }
                    return "N/A";
                  };

                  const getBookedSeats = () => {
                    if (
                      b.bookingType === "Group Tour" &&
                      b.selectedSeats?.length > 0
                    ) {
                      return (
                        <div className="d-flex flex-wrap gap-1">
                          {b.selectedSeats.map((seat: string) => (
                            <span key={seat} className="badge bg-primary">
                              {seat}
                            </span>
                          ))}
                        </div>
                      );
                    }
                    return <span className="text-muted">-</span>;
                  };

                  const getStatusBadge = (status: string) => {
                    const statusConfig: Record<
                      string,
                      { class: string; icon: string }
                    > = {
                      Confirmed: { class: "success", icon: "✓" },
                      Pending: { class: "warning", icon: "⏳" },
                      Cancelled: { class: "danger", icon: "✗" },
                      Completed: { class: "info", icon: "✓" },
                    };

                    const config = statusConfig[status] || {
                      class: "secondary",
                      icon: "",
                    };

                    return (
                      <span
                        className={`badge bg-${config.class} d-flex align-items-center gap-1`}
                      >
                        {/* {config.icon && <span>{config.icon}</span>} */}
                        <span>{status}</span>
                      </span>
                    );
                  };

                  return (
                    <tr key={b._id}>
                      <td className="text-center">{i + 1}</td>
                      <td>
                        <small className="text-muted ">{b.bookingId}</small>
                      </td>
                      <td>
                        <div>
                          <div className="">{getBookingName()}</div>
                          <small className="text-muted">{b.bookingType}</small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div>
                            {new Date(b.travelStartDate).toLocaleDateString()}
                          </div>
                          <small className="text-muted">to</small>
                          <div>
                            {new Date(b.travelEndDate).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="">
                        <span className="badge bg-dark">
                          {b.numberOfTravelers}
                        </span>
                      </td>
                      <td>{getBookedSeats()}</td>
                      <td className="text-end">₹{b.finalAmount.toFixed(2)}</td>
                      <td className="text-center">
                        {getStatusBadge(b.bookingStatus)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <style>{`
        .table-responsive-lg {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          max-width: 100%;
        }
        
        @media (max-width: 992px) {
          table {
            min-width: 1200px;
          }
        }
        
        .badge {
          padding: 0.4em 0.8em;
          font-size: 0.85em;
        }
      `}</style>
      </div>
    );
  };

  return (
    <>
      <SEO pageTitle={"User Profile"} />

      <HeaderSix userData={userData} />
      <main>
        <section className="tg-blog-area pt-20 pb-120">
          <div className="container">
            <div className="row">
              {/* --- Sidebar --- */}
              <div className="col-lg-4">
                <aside className="tg-blog-sidebar me-lg-4">
                  <div className="tg-blog-sidebar-box text-center mb-40">
                    <div className="position-relative d-inline-block">
                      {getAvatarUrl() && !imageError ? (
                        <img
                          src={getAvatarUrl()}
                          alt={getUserFullName()}
                          className="rounded-circle mb-3 border"
                          width="120"
                          height="120"
                          style={{
                            objectFit: "cover",
                            border: "4px solid #e9ecef",
                          }}
                          onError={() => setImageError(true)}
                        />
                      ) : (
                        <div
                          className="rounded-circle mb-3 border d-flex align-items-center justify-content-center"
                          style={{
                            width: "120px",
                            height: "120px",
                            border: "4px solid #e9ecef",
                            backgroundColor: "#0d6efd",
                            color: "white",
                            fontSize: "48px",
                            fontWeight: "bold",
                          }}
                        >
                          {getUserInitial()}
                        </div>
                      )}
                    </div>
                    <h4 className="tg-blog-sidebar-title">
                      {getUserFullName()}
                    </h4>
                    <p className="mb-30">{getUserEmail()}</p>
                    {userData?.bio && (
                      <p className="text-muted mb-30">{userData.bio}</p>
                    )}

                    <div className="tg-blog-categories-list text-start">
                      <ul className="list-unstyled">
                        <li>
                          <button
                            className="profile-nav-link"
                            onClick={() => setActiveTab("dashboard")}
                          >
                            <i className="fas fa-th-large me-3"></i> Dashboard
                          </button>
                        </li>
                        <li>
                          <button
                            className="profile-nav-link"
                            onClick={() => setActiveTab("edit-profile")}
                          >
                            <i className="fas fa-user-edit me-3"></i> Edit
                            Profile
                          </button>
                        </li>
                        {/* Only show My Bookings tab for non-Agent users */}
                        <li>
                          <button
                            className="profile-nav-link"
                            onClick={() => setActiveTab("my-bookings")}
                          >
                            <i className="fas fa-receipt me-3"></i> My Bookings
                          </button>
                        </li>
                        {/* Only show My Wallet tab for Agent users */}
                        {role === "Agent" && (
                          <li>
                            <button
                              className="profile-nav-link"
                              onClick={() => setActiveTab("my-wallet")}
                            >
                              <i className="fas fa-wallet me-3"></i> My Wallet
                            </button>
                          </li>
                        )}
                        <li className="mt-20">
                          <button
                            onClick={handleLogOut}
                            className="profile-nav-link text-danger"
                          >
                            <i className="fas fa-sign-out-alt me-3"></i> Logout
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                </aside>
              </div>

              <div className="col-lg-8">{renderContent()}</div>
            </div>
          </div>
        </section>
      </main>
      <FooterSix />
    </>
  );
};

export default UserProfilePage;
