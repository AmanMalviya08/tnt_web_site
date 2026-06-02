import { useEffect, useState } from "react";
import NiceSelect from "../../../ui/NiceSelect";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import { fetchPackageById } from "../../../redux/features/placeDetailSlice";
import { fetchCompany } from "../../../redux/features/companySlice";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";
import axios from "axios"; // Make sure to import axios

interface CustomAddOn {
  description: string;
  name: string;
  optional: boolean;
  price: number;
}

interface FormData {
  date: string;
  time: string;
  adult: number;
  youth: number;
  children: number;
  extras: {
    [key: string]: boolean;
  };
}

interface TravelerInfo {
  name: string;
  age: number;
  gender: string;
  idProofType: string;
  idProofNumber: string;
  documents?: {
    name: string;
    url: string;
  }[];
  specialNotes: string;
  isChild: boolean;
  idProofImage?: string;
}

const FeatureSidebar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.placeDetail);
  const { data: companyData } = useSelector((state: RootState) => state.company);
  const params = useParams();
  const packageId = params.id;
  // console.log(data)
  useEffect(() => {
    if (packageId) {
      dispatch(fetchPackageById(packageId));
    }
    dispatch(fetchCompany());
  }, [dispatch, packageId]);

  const [formData, setFormData] = useState<FormData>({
    date: "",
    time: "12:00",
    adult: 1,
    youth: 0,
    children: 0,
    extras: {},
  });

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [travelerForms, setTravelerForms] = useState<TravelerInfo[]>([]);
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    specialRequests: "",
  });
  const [activeTab, setActiveTab] = useState<string>("customer");
  const [currentProcessing, setCurrentProcessing] = useState(false);
  const [uploadingIdProof, setUploadingIdProof] = useState<number | null>(null); // Track which traveler is uploading
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId") || "";

  const genderOptions = ["Male", "Female", "Other"];
  const idProofOptions = [
    "Passport",
    "Driver's License",
    "National ID",
    "Birth Certificate",
    "Aadhaar Card",
    "Other",
  ];
  const navigate = useNavigate();

  // Upload file function
  const uploadFile = async (file: File): Promise<string> => {
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      // Removed await wrapper to allow running this async without blocking UX heavily
      const res = await axios.post(
        `${BASE_URL}uploads/single`,
        formDataUpload,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      console.log("Upload response:", res.data);
      // Handle different possible response formats
      const url =
        res.data.data.location ||
        res.data.data.url ||
        (typeof res.data === "string" ? res.data : null);
      if (!url) {
        throw new Error("Invalid response format from upload API");
      }
      return url;
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("File upload failed");
      throw error;
    }
  };

  // Handle ID proof image upload
  const handleIdProofImageUpload = async (
    travelerIndex: number,
    file: File
  ) => {
    try {
      setUploadingIdProof(travelerIndex);

      // Validate file type
      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ];
      if (!validTypes.includes(file.type)) {
        toast.error("Please upload only JPG, PNG, WebP or PDF files");
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should be less than 5MB");
        return;
      }

      const uploadedUrl = await uploadFile(file);

      // Create document entry
      const documentEntry = {
        name: `${travelerForms[travelerIndex].idProofType || "ID Proof"} Image`,
        url: uploadedUrl,
      };

      // Update traveler's documents array
      setTravelerForms((prev) =>
        prev.map((traveler, index) => {
          if (index === travelerIndex) {
            const updatedDocuments = traveler.documents
              ? [
                ...traveler.documents.filter(
                  (doc) => !doc.name.includes("ID Proof")
                ),
                documentEntry,
              ]
              : [documentEntry];

            return {
              ...traveler,
              documents: updatedDocuments,
              idProofImage: uploadedUrl, // Store for preview
            };
          }
          return traveler;
        })
      );

      toast.success("ID proof uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload ID proof");
    } finally {
      setUploadingIdProof(null);
    }
  };

  // Handle ID proof image removal
  const handleRemoveIdProofImage = (travelerIndex: number) => {
    setTravelerForms((prev) =>
      prev.map((traveler, index) => {
        if (index === travelerIndex) {
          const updatedDocuments = traveler.documents
            ? traveler.documents.filter((doc) => !doc.name.includes("ID Proof"))
            : [];

          return {
            ...traveler,
            documents: updatedDocuments,
            idProofImage: undefined,
          };
        }
        return traveler;
      })
    );
    toast.success("ID proof removed");
  };

  // Initialize extras based on customAddOns when data loads
  useEffect(() => {
    if (data?.customAddOns && data.customAddOns.length > 0) {
      const initialExtras: { [key: string]: boolean } = {};
      data.customAddOns.forEach((addon: CustomAddOn) => {
        const key = addon.name.replace(/\s+/g, "_").toLowerCase();
        initialExtras[key] = false;
      });
      setFormData((prev) => ({
        ...prev,
        extras: initialExtras,
      }));
    }
  }, [data?.customAddOns]);

  // Handle modal body overflow
  useEffect(() => {
    if (showBookingModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showBookingModal]);

  // Handle select changes
  const selectHandler = (value: any, name: string) => {
    console.log(name, value);
    setFormData((prev) => ({ ...prev, [name]: Number(value.value) }));
  };

  // Handle checkbox changes for dynamic addons
  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      extras: {
        ...prev.extras,
        [name]: checked,
      },
    }));
  };

  // Calculate subtotal (before tax)
  const calculateSubtotal = () => {
    let total = 0;

    // 1. Calculate base price for adults with Group Discount
    if (data?.basePricePerPerson) {
      const adultPrice = parseFloat(data.basePricePerPerson.toString()) || 0;
      let discountedAdultPrice = adultPrice;

      // Apply group discount if applicable (Based on Adult Count)
      if (data?.groupDiscounts && data.groupDiscounts.length > 0 && formData.adult > 0) {
        const applicableDiscounts = data.groupDiscounts
          .filter((discount: any) => formData.adult >= discount.minPersons)
          .sort((a: any, b: any) => b.discountPercent - a.discountPercent);

        if (applicableDiscounts.length > 0) {
          const bestDiscount = applicableDiscounts[0];
          // Ensure discountPercent is treated as a number
          const discountPercent = parseFloat(bestDiscount.discountPercent.toString()) || 0;
          const discountAmount = (adultPrice * discountPercent) / 100;
          discountedAdultPrice = adultPrice - discountAmount;
        }
      }

      total += formData.adult * discountedAdultPrice;
    }

    // 2. Calculate price for children (No Discount)
    if (data?.childPrice) {
      const childPrice = parseFloat(data.childPrice.toString()) || 0;
      total += formData.children * childPrice;
    }

    // 3. Calculate custom addons price (Per Booking)
    if (data?.customAddOns) {
      data.customAddOns.forEach((addon: CustomAddOn) => {
        const key = addon.name.replace(/\s+/g, "_").toLowerCase();
        if (formData.extras[key]) {
          const addonPrice = parseFloat(addon.price.toString()) || 0;
          total += addonPrice; // Added once per booking
        }
      });
    }

    // 4. Calculate optional addons price (Per Booking)
    if (data?.optionalAddOns) {
      data.optionalAddOns.forEach((addon: CustomAddOn) => {
        const key = `optional_${addon.name.replace(/\s+/g, "_").toLowerCase()}`;
        if (formData.extras[key]) {
          const addonPrice = parseFloat(addon.price.toString()) || 0;
          total += addonPrice; // Added once per booking
        }
      });
    }

    return total;
  };

  // Get tax percent from company API
  const getTaxPercent = () => {
    return parseFloat(companyData?.tax?.toString() || "0") || 0;
  };

  // Calculate tax amount
  const calculateTaxAmount = () => {
    const subtotal = calculateSubtotal();
    const taxPercent = getTaxPercent();
    return (subtotal * taxPercent) / 100;
  };

  // Calculate total cost (subtotal + tax)
  const calculateTotal = () => {
    return calculateSubtotal() + calculateTaxAmount();
  };

  // Get active discount (if any)
  const getActiveDiscount = () => {
    if (!data?.groupDiscounts || data.groupDiscounts.length === 0 || formData.adult === 0) {
      return null;
    }

    const applicableDiscounts = data.groupDiscounts
      .filter((discount: any) => formData.adult >= discount.minPersons)
      .sort((a: any, b: any) => b.discountPercent - a.discountPercent);

    return applicableDiscounts.length > 0 ? applicableDiscounts[0] : null;
  };

  const handleBookNowClick = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login to proceed with booking");
      return navigate("/login");
    }

    if (formData.adult < 1) {
      toast.error("Please select at least one adult");
      return;
    }

    if (!formData.date) {
      toast.error("Please select a check-in date");
      return;
    }

    const adultForms: TravelerInfo[] = Array(formData.adult)
      .fill(null)
      .map(() => ({
        name: "",
        age: 0,
        gender: "",
        idProofType: "",
        idProofNumber: "",
        documents: [],
        specialNotes: "",
        isChild: false,
      }));

    const childForms: TravelerInfo[] = Array(formData.children)
      .fill(null)
      .map(() => ({
        name: "",
        age: 0,
        gender: "",
        idProofType: "",
        idProofNumber: "",
        documents: [],
        specialNotes: "",
        isChild: true,
      }));

    setTravelerForms([...adultForms, ...childForms]);
    setActiveTab("customer");
    setShowBookingModal(true);
  };

  // Handle customer info changes
  const handleCustomerInfoChange = (
    field: keyof typeof customerInfo,
    value: string
  ) => {
    setCustomerInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTravelerInputChange = (
    travelerIndex: number,
    field: keyof TravelerInfo,
    value: string | number | boolean
  ) => {
    setTravelerForms((prev) =>
      prev.map((traveler, index) =>
        index === travelerIndex ? { ...traveler, [field]: value } : traveler
      )
    );
  };

  // Direct booking function
  const handleDirectBooking = async () => {
    try {
      setCurrentProcessing(true);

      // ========== VALIDATIONS ==========
      if (!customerInfo.name || !customerInfo.phone || !customerInfo.email) {
        toast.error("Please fill all required customer information fields");
        setActiveTab("customer");
        setCurrentProcessing(false);
        return;
      }

      for (let i = 0; i < travelerForms.length; i++) {
        const traveler = travelerForms[i];

        if (
          !traveler.name ||
          !traveler.age ||
          !traveler.gender
        ) {
          const travelerType = traveler.isChild ? "child" : "adult";
          toast.error(
            `Please fill all required fields for ${travelerType} traveler ${i + 1
            }`
          );
          setActiveTab("travelers");
          setCurrentProcessing(false);
          return;
        }

        if (traveler.isChild && traveler.age >= 12) {
          toast.error(`Child traveler ${i + 1} must be under 12 years old`);
          setActiveTab("travelers");
          setCurrentProcessing(false);
          return;
        }

        // Optional: Add validation for ID proof image if needed
        // if (!traveler.documents || traveler.documents.length === 0) {
        //   toast.error(`Please upload ID proof image for traveler ${i + 1}`);
        //   setActiveTab("travelers");
        //   setCurrentProcessing(false);
        //   return;
        // }
      }

      // Format date
      const formatDateForBackend = (dateString: string) =>
        new Date(dateString).toISOString();

      // ========== BOOKING DATA ==========
      const bookingData = {
        userId: localStorage.getItem("userId"),
        packageId: packageId,
        adults: formData.adult,
        children: formData.children,
        checkInDate: formatDateForBackend(formData.date),
        selectedAddOns: [
          ...(data?.customAddOns
            ?.filter((addon: CustomAddOn) => {
              const key = addon.name.replace(/\s+/g, "_").toLowerCase();
              return formData.extras[key];
            })
            .map((addon: CustomAddOn) => ({
              name: addon.name,
              price: addon.price,
              description: addon.description,
              type: "custom",
            })) || []),
          ...(data?.optionalAddOns
            ?.filter((addon: CustomAddOn) => {
              const key = `optional_${addon.name.replace(/\s+/g, "_").toLowerCase()}`;
              return formData.extras[key];
            })
            .map((addon: CustomAddOn) => ({
              name: addon.name,
              price: addon.price,
              description: addon.description,
              type: "optional",
            })) || []),
        ],
        totalAmount: calculateTotal(),
        customerInfo,
        travelerDetailsMap: travelerForms.map((traveler) => ({
          ...traveler,
          documents: traveler.documents || [], // Ensure documents array is included
        })),
      };

      // ================================
      // 1️⃣ HIT CHECKOUT API (backend creates order)
      // ================================
      const res = await fetch(`${BASE_URL}checkout/${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(bookingData),
      });

      const responseData = await res.json();

      if (!res.ok) {
        toast.error(responseData?.message || "Booking failed");
        setCurrentProcessing(false);
        return;
      }

      toast.success("Booking created! Opening payment...");
      setCurrentProcessing(false); // Stop loading when Razorpay opens

      const { razorpayOrder, razorpayKeyId, bookingIds } = responseData;

      // Razorpay checkout config
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "Tours & Travel Booking",
        description: "Package Booking Payment",
        order_id: razorpayOrder.id,

        handler: async function (resp: any) {
          try {
            setIsVerifyingPayment(true);
            const verifyRes = await fetch(`${BASE_URL}checkout/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              body: JSON.stringify({
                bookingIds,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              toast.success("Payment Successful 🎉");
              setShowBookingModal(false);
              navigate("/");
            } else {
              toast.error(verifyData?.message || "Payment verification failed! Please contact support.");
              setShowBookingModal(false); // Close the modal to prevent double charges
            }
          } catch (error) {
            console.error("Verification error:", error);
            toast.error("An error occurred during payment verification. Please check your bookings or contact support.");
            setShowBookingModal(false); // Close the modal to prevent double charges
          } finally {
            setIsVerifyingPayment(false);
          }
        },

        prefill: {
          name: customerInfo.name,
          email: customerInfo.email,
          contact: customerInfo.phone,
        },

        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function () {
         toast.error("Payment failed or cancelled!");
         setCurrentProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Error during booking");
      setCurrentProcessing(false);
    }
  };

  const formatPrice = (price: number | string) => {
    if (typeof price === "number") {
      return `${price.toFixed(2)}`;
    }
    return price;
  };

  const tabs = [
    { id: "customer", label: "Contact Info", icon: "" },
    {
      id: "travelers",
      label: "Traveler Details",
      icon: "",
      subtitle: `${formData.adult}A ${formData.children}C`,
    },
  ];

  return (
    <>
      <form onSubmit={(e) => e.preventDefault()}>
        <h4 className="tg-tour-about-title title-2 mb-15">Book This Tour</h4>

        {/* Date Input */}
        <div className="tg-booking-form-parent-inner mb-10">
          <div className="tg-tour-about-date p-relative">
            <label
              htmlFor="time"
              style={{ fontSize: "14px", marginInline: "4px" }}
            >
              Check-In Date
            </label>
            <input
              className="input"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={formData.date}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, date: e.target.value }))
              }
              required
            />
          </div>
        </div>

        {/* Ticket Sections */}
        <div className="tg-tour-about-border-doted mb-15"></div>
        <div className="tg-tour-about-tickets-wrap mb-15">
          {[
            { label: "Adult", price: data?.basePricePerPerson, name: "adult" },
            { label: "Children", price: data?.childPrice, name: "children" },
          ].map((ticket) => (
            <div key={ticket.name} className="tg-tour-about-tickets mb-10">
              <div className="tg-tour-about-tickets-adult">
                <span>{ticket.label}</span>
                <p className="mb-0" style={{ fontSize: "12px" }}>
                  (
                  {ticket.label === "Children" ? "Below 13 years" : "14+ years"}
                  ){" "}
                  <span style={{ fontSize: "10px", fontWeight: "bold" }}>
                    {formatPrice(ticket.price || 0)}
                  </span>
                </p>
              </div>
              <div className="tg-tour-about-tickets-quantity">
                <NiceSelect
                  className="select item-first "
                  placeholder=""
                  options={Array.from({ length: 9 }, (_, i) => ({
                    value: String(i),
                    text: String(i),
                  }))}
                  defaultCurrent={ticket.name === 'adult' ? 1 : 0}
                  onChange={(value: any) => selectHandler(value, ticket.name)}
                  name={ticket.name}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Extras from customAddOns */}
        {data?.customAddOns && data.customAddOns.length > 0 && (
          <>
            <div className="tg-tour-about-border-doted mb-15"></div>
            <div className="tg-tour-about-extra mb-10">
              <span className="tg-tour-about-sidebar-title mb-10 d-inline-block">
                Add Extra:
              </span>
              <div className="tg-filter-list">
                <ul>
                  {data.customAddOns.map((addon: CustomAddOn) => {
                    const key = addon.name.replace(/\s+/g, "_").toLowerCase();
                    return (
                      <li key={addon.name}>
                        <div className="checkbox d-flex">
                          <input
                            className="tg-checkbox"
                            type="checkbox"
                            id={key}
                            name={key}
                            checked={formData.extras[key] || false}
                            onChange={handleCheckbox}
                          />
                          <label htmlFor={key} className="">
                            <div>
                              <h6 style={{ fontSize: "14px" }}>{addon.name}</h6>
                              <p
                                className=""
                                style={{ fontSize: "10px", lineHeight: "12px" }}
                              >
                                {addon.description}
                              </p>
                            </div>
                          </label>
                        </div>
                        <strong className="quantity">
                          {addon.price.toFixed(2)}
                        </strong>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </>
        )}

        {/* Optional Add-ons Section */}
        {data?.optionalAddOns && data.optionalAddOns.length > 0 && (
          <>
            <div className="tg-tour-about-border-doted mb-15"></div>
            <div className="tg-tour-about-extra mb-10">
              <span className="tg-tour-about-sidebar-title mb-10 d-inline-block">
                Optional Add-ons:
              </span>
              <div className="tg-filter-list">
                <ul>
                  {data.optionalAddOns.map((addon: CustomAddOn) => {
                    const key = `optional_${addon.name.replace(/\s+/g, "_").toLowerCase()}`;
                    return (
                      <li key={addon.name}>
                        <div className="checkbox d-flex">
                          <input
                            className="tg-checkbox"
                            type="checkbox"
                            id={key}
                            name={key}
                            checked={formData.extras[key] || false}
                            onChange={handleCheckbox}
                          />
                          <label htmlFor={key} className="">
                            <div>
                              <h6 style={{ fontSize: "14px" }}>{addon.name}</h6>
                              <p
                                className=""
                                style={{ fontSize: "10px", lineHeight: "12px" }}
                              >
                                {addon.description}
                              </p>
                            </div>
                          </label>
                        </div>
                        <strong className="quantity">
                          +₹{addon.price.toFixed(2)}
                        </strong>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </>
        )}

        {/* Group Discount Alert */}
        {getActiveDiscount() && (
          <>
            <div className="tg-tour-about-border-doted mb-15"></div>
            <div className="alert alert-success mb-15" style={{ padding: "10px 15px", fontSize: "14px" }}>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <i className="fas fa-tag me-2"></i>
                  <strong>Group Discount Applied!</strong>
                </div>
                <div className="text-end">
                  <strong>{getActiveDiscount()?.discountPercent}% OFF</strong>
                </div>
              </div>
              <small className="d-block mt-1 text-muted">
                You're saving ₹{(
                  formData.adult *
                  parseFloat(data?.basePricePerPerson?.toString() || "0") *
                  (getActiveDiscount()?.discountPercent || 0) / 100
                ).toFixed(2)} with {formData.adult} adult{formData.adult > 1 ? 's' : ''}!
              </small>
            </div>
          </>
        )}

        {/* Subtotal, Tax & Total */}
        <div className="tg-tour-about-border-doted mb-15"></div>
        <div className="tg-tour-about-coast d-flex align-items-center flex-wrap justify-content-between mb-10">
          <span className="tg-tour-about-sidebar-title d-inline-block" style={{ fontSize: "14px" }}>
            Subtotal:
          </span>
          <span style={{ fontWeight: "600", fontSize: "14px" }}>₹{calculateSubtotal().toFixed(2)}</span>
        </div>
        {getTaxPercent() > 0 && (
          <div className="tg-tour-about-coast d-flex align-items-center flex-wrap justify-content-between mb-10">
            <span className="tg-tour-about-sidebar-title d-inline-block" style={{ fontSize: "14px" }}>
              Tax ({getTaxPercent()}%):
            </span>
            <span style={{ fontWeight: "600", fontSize: "14px", color: "#e74c3c" }}>+₹{calculateTaxAmount().toFixed(2)}</span>
          </div>
        )}
        <div className="tg-tour-about-border-doted mb-10"></div>
        <div className="tg-tour-about-coast d-flex align-items-center flex-wrap justify-content-between mb-20">
          <span className="tg-tour-about-sidebar-title d-inline-block">
            Total Cost:
          </span>
          <h5 className="total-price">₹{calculateTotal().toFixed(2)}</h5>
        </div>

        <button
          type="button"
          className="tg-btn tg-btn-switch-animation w-100"
          onClick={handleBookNowClick}
          disabled={currentProcessing}
        >
          {currentProcessing ? "Processing..." : "Book Now"}
        </button>
      </form>

      {/* Booking Modal */}
      {showBookingModal &&
        createPortal(
          <div
            className="modal-overlay"
            style={{
              position: "fixed",
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 99999,
              inset: 0,
            }}
          >
            <div
              className="modal-content"
              style={{
                backgroundColor: "white",
                padding: "0",
                borderRadius: "8px",
                maxWidth: "1200px",
                width: "70%",
                maxHeight: "90vh",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                zIndex: 99999,
              }}
            >
              <div
                className="modal-header"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "1.5rem 2rem",
                  borderBottom: "1px solid #eee",
                }}
              >
                <h3 style={{ margin: 0, padding: 0 }}>Complete Your Booking</h3>
                {!isVerifyingPayment && (
                  <button
                    onClick={() => setShowBookingModal(false)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      padding: 0,
                      width: "30px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Payment Verification Overlay */}
              {isVerifyingPayment && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 100000,
                  }}
                >
                  <div className="spinner-border text-success mb-3" role="status" style={{ width: "4rem", height: "4rem" }}>
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <h4 className="text-success mb-2">Verifying Payment...</h4>
                  <p className="text-muted">Please do not close this window.</p>
                </div>
              )}

              <div
                className="tab-navigation"
                style={{
                  borderBottom: "1px solid #eee",
                  backgroundColor: "#f8f9fa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    overflowX: "auto",
                    padding: "0 1rem",
                  }}
                >
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        padding: "1rem 1.5rem",
                        border: "none",
                        backgroundColor:
                          activeTab === tab.id ? "#007bff" : "transparent",
                        color: activeTab === tab.id ? "white" : "#333",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        height: "50px",
                        borderBottom:
                          activeTab === tab.id
                            ? "3px solid #0056b3"
                            : "3px solid transparent",
                      }}
                    >
                      <div style={{ textAlign: "left" }}>
                        <div style={{ fontSize: "0.9rem", fontWeight: "bold" }}>
                          {tab.label}
                        </div>
                        {tab.subtitle && (
                          <div style={{ fontSize: "0.7rem", opacity: 0.8 }}>
                            {tab.subtitle}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="tab-content"
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "2rem",
                }}
              >
                {activeTab === "customer" && (
                  <div className="customer-info">
                    <h4 className="mb-4">Primary Contact Information</h4>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Full Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          value={customerInfo.name}
                          onChange={(e) =>
                            handleCustomerInfoChange("name", e.target.value)
                          }
                          required
                          style={{
                            height: "40px",
                          }}
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Phone *</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={customerInfo.phone}
                          onChange={(e) => {
                            const onlyNumbers = e.target.value.replace(
                              /\D/g,
                              ""
                            ); // remove non-digits
                            handleCustomerInfoChange("phone", onlyNumbers);
                          }}
                          required
                          maxLength={10}
                          style={{
                            height: "40px",
                          }}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Email *</label>
                        <input
                          type="email"
                          className="form-control"
                          value={customerInfo.email}
                          onChange={(e) =>
                            handleCustomerInfoChange("email", e.target.value)
                          }
                          required
                          style={{
                            height: "40px",
                          }}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-12 mb-3">
                        <label className="form-label">Special Requests</label>
                        <textarea
                          className="form-control"
                          rows={3}
                          value={customerInfo.specialRequests}
                          onChange={(e) =>
                            handleCustomerInfoChange(
                              "specialRequests",
                              e.target.value
                            )
                          }
                          placeholder="Any special requirements or requests..."
                        />
                      </div>
                    </div>

                    <div
                      className="navigation-buttons"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "2rem",
                      }}
                    >
                      <button
                        onClick={() => setActiveTab("travelers")}
                        className="tg-btn"
                      >
                        Next: Traveler Details →
                      </button>
                    </div>
                  </div>
                )}

                {/* Traveler Details Tab */}
                {activeTab === "travelers" && (
                  <div className="travelers-info">
                    <h4 className="mb-4">Traveler Details</h4>

                    <div className="travelers-container">
                      {travelerForms.map((traveler, travelerIndex) => (
                        <div
                          key={travelerIndex}
                          className="traveler-form mb-4 p-4"
                          style={{
                            border: "1px solid #e0e0e0",
                            borderRadius: "8px",
                            backgroundColor: traveler.isChild
                              ? "#f8f9fa"
                              : "white",
                          }}
                        >
                          <div className="traveler-header mb-3">
                            <h5
                              style={{
                                margin: 0,
                                color: traveler.isChild ? "#6c757d" : "#000",
                              }}
                            >
                              {traveler.isChild
                                ? `Child ${travelerIndex + 1}`
                                : `Adult ${travelerIndex + 1}`}
                            </h5>
                          </div>

                          <div className="row">
                            <div className="col-md-6 mb-3">
                              <label className="form-label">Full Name *</label>
                              <input
                                type="text"
                                className="form-control"
                                value={traveler.name}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "name",
                                    e.target.value
                                  )
                                }
                                required
                                style={{
                                  height: "40px",
                                }}
                              />
                            </div>
                            <div className="col-md-3 mb-3">
                              <label className="form-label">Age *</label>
                              <input
                                type="number"
                                className="form-control"
                                min="0"
                                max={traveler.isChild ? "11" : "100"}
                                value={traveler.age || ""}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "age",
                                    parseInt(e.target.value) || 0
                                  )
                                }
                                required
                                style={{
                                  height: "40px",
                                }}
                              />
                            </div>
                            <div className="col-md-3 mb-3">
                              <label className="form-label">Gender *</label>
                              <select
                                className="form-control"
                                value={traveler.gender}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "gender",
                                    e.target.value
                                  )
                                }
                                required
                                style={{
                                  height: "40px",
                                }}
                              >
                                <option value="">Select Gender</option>
                                {genderOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="row">
                            <div className="col-md-6 mb-3">
                              <label className="form-label">
                                ID Proof Type
                              </label>
                              <select
                                className="form-control"
                                value={traveler.idProofType}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "idProofType",
                                    e.target.value
                                  )
                                }
                                required
                                style={{
                                  height: "40px",
                                }}
                              >
                                <option value="">Select ID Type</option>
                                {idProofOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-md-6 mb-3">
                              <label className="form-label">
                                ID Proof Number
                              </label>
                              <input
                                type="text"
                                className="form-control"
                                value={traveler.idProofNumber}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "idProofNumber",
                                    e.target.value
                                  )
                                }
                                required
                                style={{
                                  height: "40px",
                                }}
                              />
                            </div>
                          </div>

                          {/* ID Proof Image Upload Section */}
                          <div className="row">
                            <div className="col-12 mb-3">
                              <label className="form-label">
                                ID Proof Image (Optional)
                              </label>
                              <div className="d-flex align-items-center gap-3">
                                {traveler.idProofImage ? (
                                  <div className="d-flex align-items-center gap-3">
                                    <div className="position-relative">
                                      {traveler.idProofImage.match(
                                        /\.(jpg|jpeg|png|gif|webp)$/i
                                      ) ? (
                                        <img
                                          src={traveler.idProofImage}
                                          alt="ID Proof"
                                          style={{
                                            width: "100px",
                                            height: "100px",
                                            objectFit: "cover",
                                            borderRadius: "8px",
                                            border: "1px solid #ddd",
                                          }}
                                        />
                                      ) : (
                                        <div
                                          style={{
                                            width: "100px",
                                            height: "100px",
                                            borderRadius: "8px",
                                            border: "1px solid #ddd",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            backgroundColor: "#f8f9fa",
                                          }}
                                        >
                                          <span>📄 Document</span>
                                        </div>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleRemoveIdProofImage(
                                            travelerIndex
                                          )
                                        }
                                        style={{
                                          position: "absolute",
                                          top: "-8px",
                                          right: "-8px",
                                          width: "24px",
                                          height: "24px",
                                          borderRadius: "50%",
                                          backgroundColor: "#dc3545",
                                          color: "white",
                                          border: "none",
                                          cursor: "pointer",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                      >
                                        ×
                                      </button>
                                    </div>
                                    <span
                                      className="text-muted"
                                      style={{ fontSize: "0.9rem" }}
                                    >
                                      ID proof uploaded
                                    </span>
                                  </div>
                                ) : (
                                  <>
                                    <label
                                      htmlFor={`idProofUpload-${travelerIndex}`}
                                      className="btn btn-outline-primary"
                                      style={{
                                        padding: "0.5rem 1rem",
                                        cursor:
                                          uploadingIdProof === travelerIndex
                                            ? "not-allowed"
                                            : "pointer",
                                        opacity:
                                          uploadingIdProof === travelerIndex
                                            ? 0.7
                                            : 1,
                                      }}
                                    >
                                      {uploadingIdProof === travelerIndex ? (
                                        <>
                                          <span className="spinner-border spinner-border-sm me-2"></span>
                                          Uploading...
                                        </>
                                      ) : (
                                        "Upload ID Proof"
                                      )}
                                    </label>
                                    <input
                                      type="file"
                                      id={`idProofUpload-${travelerIndex}`}
                                      className="d-none"
                                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleIdProofImageUpload(
                                            travelerIndex,
                                            file
                                          );
                                        }
                                        e.target.value = ""; // Reset input
                                      }}
                                      disabled={
                                        uploadingIdProof === travelerIndex
                                      }
                                    />
                                    <span
                                      className="text-muted"
                                      style={{ fontSize: "0.8rem" }}
                                    >
                                      JPG, PNG, WebP or PDF (max 5MB)
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="row">
                            <div className="col-12 mb-3">
                              <label className="form-label">
                                Special Notes
                              </label>
                              <input
                                type="text"
                                className="form-control"
                                value={traveler.specialNotes}
                                onChange={(e) =>
                                  handleTravelerInputChange(
                                    travelerIndex,
                                    "specialNotes",
                                    e.target.value
                                  )
                                }
                                placeholder="Allergies, dietary restrictions, etc."
                                style={{
                                  height: "40px",
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      className="navigation-buttons"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "2rem",
                      }}
                    >
                      <button
                        onClick={() => setActiveTab("customer")}
                        className="tg-btn"
                        style={{ backgroundColor: "#6c757d", border: "none" }}
                      >
                        ← Previous
                      </button>
                      <button
                        onClick={handleDirectBooking}
                        className="tg-btn"
                        disabled={currentProcessing}
                      >
                        {currentProcessing
                          ? "Processing..."
                          : "Proceed to Payment"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default FeatureSidebar;
