import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const RegisterFormAgent = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    alternatePhone: "",
    profileImage: "",
    experienceYears: "",
    specialties: "",
    preferredLanguages: "",
    certifications: "",
    bio: "",
    documents: [] as { name: string; url: string }[],
    bankDetails: {
      accountNumber: "",
      bankName: "",
      ifscCode: "",
      accountHolderName: ""
    },
    upiId: "",
  });

  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [certificationPreview, setCertificationPreview] = useState("");

  const [aadhar, setAadhar] = useState<{
    file: File | null;
    url: string;
    preview: string;
  }>({
    file: null,
    url: "",
    preview: "",
  });

  const [loading, setLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  useEffect(() => {
    const phone = localStorage.getItem("phone");
    if (phone) {
      setFormData(prev => ({ ...prev, phone }));
    }
  }, []);

  const uploadFile = async (file: File): Promise<string> => {
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);

      const res = await axios.post(
        `${BASE_URL}uploads/single`,
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const url =
        res.data?.data?.location ||
        res.data?.data?.url ||
        (typeof res.data === "string" ? res.data : null);

      if (!url) throw new Error("Invalid upload response");

      return url;
    } catch (error) {
      toast.error("File upload failed");
      throw error;
    }
  };

  const handleProfileImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadFile(file);
      setFormData(prev => ({ ...prev, profileImage: url }));
      setProfileImagePreview(URL.createObjectURL(file));
    } catch { }
  };

  const handleCertificationChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadFile(file);
      setFormData(prev => ({ ...prev, certifications: url }));
      setCertificationPreview(URL.createObjectURL(file));
    } catch { }
  };

  const handleAadharChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadFile(file);

      setAadhar({
        file,
        url,
        preview: URL.createObjectURL(file),
      });

      // Backend-compatible payload
      setFormData(prev => ({
        ...prev,
        documents: [{ name: "Aadhar", url }],
      }));
    } catch { }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBankDetailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      bankDetails: {
        ...prev.bankDetails,
        [name]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        specialties: formData.specialties
          .split(",")
          .map(s => s.trim()),
        preferredLanguages: formData.preferredLanguages
          .split(",")
          .map(l => l.trim()),
        status: "Active",
        availabilityStatus: "Available",
        userId: localStorage.getItem("userId"),
      };

      await axios.post(`${BASE_URL}agents`, payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      toast.success("Agent registered successfully!");
      setConfirmDialogOpen(true);
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* PERSONAL DETAILS */}
        <div style={{ borderRadius: "8px", padding: "20px", backgroundColor: "#f9f9f9" }}>
          <h4 style={{ marginBottom: "20px", fontWeight: "600", fontSize: "18px" }}>Personal Information</h4>

          <div className="row">
            <div className="col-lg-6 mb-20">
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="input w-100"
                placeholder="First Name"
                required
              />
            </div>

            <div className="col-lg-6 mb-20">
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="input w-100"
                placeholder="Last Name"
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12 mb-20">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input w-100"
                placeholder="Email Address"
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6 mb-20">
              <input
                value={formData.phone}
                disabled
                className="input w-100 bg-light"
                placeholder="Phone Number"
              />
            </div>

            <div className="col-lg-6 mb-20">
              <input
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                className="input w-100"
                placeholder="Years of Experience"
              />
            </div>

            {/* <div className="col-lg-6 mb-20">
              <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input
                  type="checkbox"
                  name="isPaid"
                  onChange={(e) => setFormData(prev => ({ ...prev, isPaid: e.target.checked }))}
                  checked={formData.isPaid} 
                />
                Is Paid
              </label>
            </div> */}
          </div>
        </div>

        {/* PROFESSIONAL DETAILS */}
        <div style={{ borderRadius: "8px", padding: "20px", backgroundColor: "#f9f9f9" }}>
          <h4 style={{ marginBottom: "20px", fontWeight: "600", fontSize: "18px" }}>Professional Details</h4>

          <div className="row">
            <div className="col-lg-6 mb-20">
              <input
                name="specialties"
                value={formData.specialties}
                onChange={handleChange}
                className="input w-100"
                placeholder="Specialties (comma separated)"
              />
            </div>

            <div className="col-lg-6 mb-20">
              <input
                name="preferredLanguages"
                value={formData.preferredLanguages}
                onChange={handleChange}
                className="input w-100"
                placeholder="Languages (comma separated)"
              />
            </div>
          </div>

          <input
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            className="input w-100"
            placeholder="Short professional bio"
          />
        </div>

        {/* BANK DETAILS */}
        <div style={{ borderRadius: "8px", padding: "20px", backgroundColor: "#f9f9f9" }}>
          <h4 style={{ marginBottom: "20px", fontWeight: "600", fontSize: "18px" }}>Bank Details & Payment Information</h4>

          <div className="row">
            <div className="col-lg-6 mb-20">
              <input
                name="accountNumber"
                required
                value={formData.bankDetails.accountNumber}
                onChange={handleBankDetailsChange}
                className="input w-100"
                placeholder="Account Number"
              />
            </div>

            <div className="col-lg-6 mb-20">
              <input
                name="bankName"
                value={formData.bankDetails.bankName}
                required
                onChange={handleBankDetailsChange}
                className="input w-100"
                placeholder="Bank Name"
              />
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6 mb-20">
              <input
                name="ifscCode"
                required
                value={formData.bankDetails.ifscCode}
                onChange={handleBankDetailsChange}
                className="input w-100"
                placeholder="IFSC Code"
              />
            </div>

            <div className="col-lg-6 mb-20">
              <input
                name="accountHolderName"
                required
                value={formData.bankDetails.accountHolderName}
                onChange={handleBankDetailsChange}
                className="input w-100"
                placeholder="Account Holder Name"
              />
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12 mb-20">
              <input
                name="upiId"
                required
                value={formData.upiId}
                onChange={handleChange}
                className="input w-100"
                placeholder="UPI ID (e.g., yourname@paytm)"
              />
            </div>
          </div>
        </div>

        {/* DOCUMENT UPLOADS */}
        <div style={{ borderRadius: "8px", padding: "20px", backgroundColor: "#f9f9f9" }}>
          <h4 style={{ marginBottom: "20px", fontWeight: "600", fontSize: "18px" }}>Documents & Verification</h4>

          {/* Profile Image */}
          <div className="mb-20">
            <label style={{ display: "block", marginBottom: "10px", fontWeight: "500" }}>Profile Image</label>
            <input type="file" accept="image/*" onChange={handleProfileImageChange} required />

            {profileImagePreview && (
              <img
                src={profileImagePreview}
                className="mt-10 rounded border"
                width={120}
              />
            )}
          </div>

          {/* Certification */}
          <div className="mb-20">
            <label style={{ display: "block", marginBottom: "10px", fontWeight: "500" }}>Certification</label>
            <input type="file" accept="image/*" onChange={handleCertificationChange} required />

            {certificationPreview && (
              <img
                src={certificationPreview}
                className="mt-10 rounded border"
                width={120}
              />
            )}
          </div>

          {/* Aadhar */}
          <div className="mb-20">
            <label style={{ display: "block", marginBottom: "10px", fontWeight: "500" }}>Aadhar Document</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleAadharChange}
              required
            />

            {aadhar.preview && (
              <div className="mt-10">
                {aadhar.file?.type.startsWith("image/") ? (
                  <img src={aadhar.preview} className="rounded border" width={120} />
                ) : (
                  <p className="text-sm text-success">
                    📄 PDF Uploaded: {aadhar.file?.name}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* SUBMIT */}
        <button className="tg-btn w-100" type="submit" disabled={loading} style={{ marginTop: "10px" }}>
          {loading ? "Registering..." : "Register Agent"}
        </button>
      </form>


      {confirmDialogOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "30px 40px",
              borderRadius: "10px",
              textAlign: "center",
              maxWidth: "400px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            }}
          >
            <h2 style={{ color: "#4CAF50", marginBottom: "15px" }}>
              Agent Created Successfully
            </h2>
            <p style={{ marginBottom: "20px", color: "#333" }}>
              You can login after the admin approves your account.
            </p>
            <button
              onClick={() => {
                setConfirmDialogOpen(false)
                navigate("/login");

              }}
              style={{
                padding: "10px 20px",
                backgroundColor: "#4CAF50",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </>
  );
};

export default RegisterFormAgent;
