import { useEffect, useState } from "react";
// Replaced NiceSelect with native input
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../redux/store";
import { fetchPackageById } from "../../../redux/features/groupToursDetail";
import { fetchCompany } from "../../../redux/features/companySlice";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";
import axios from "axios";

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

interface Seat {
  number: string;
  status: "available" | "booked" | "selected";
}

interface SeatData {
  upperSeats: Seat[];
  lowerSeats: Seat[];
  upperSeatsPerRow: number;
  lowerSeatsPerRow: number;
}

const FeatureSidebar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading: packageLoading } = useSelector((state: RootState) => state.groupTourDetails);
  const { data: companyData, loading: companyLoading } = useSelector((state: RootState) => state.company);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (packageId) {
      dispatch(fetchPackageById(packageId));
    }
    dispatch(fetchCompany());
  }, [dispatch, packageId]);

  const [formData, setFormData] = useState<FormData>({
    date: "",
    time: "12:00",
    adult: 0,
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
  const [activeTab, setActiveTab] = useState<string>("seatSelection");
  const [currentProcessing, setCurrentProcessing] = useState(false);
  const [uploadingIdProof, setUploadingIdProof] = useState<number | null>(null);
  const [seatData, setSeatData] = useState<SeatData>({
    upperSeats: [],
    lowerSeats: [],
    upperSeatsPerRow: 4,
    lowerSeatsPerRow: 4,
  });
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [isSeatsLoading, setIsSeatsLoading] = useState<boolean>(true);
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

  const totalPassengers = formData.adult + formData.children;

  const navigate = useNavigate();

  // Fetch seats from backend
  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const res = await axios.get(`${BASE_URL}tours/${packageId}/seats`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const data = res.data.data;

        // Map upper and lower seats with their status
        const upperSeats = (data.upperSeats || []).map((seat: any) => ({
          number: seat.number,
          status: seat.status || "available",
        }));

        const lowerSeats = (data.lowerSeats || []).map((seat: any) => ({
          number: seat.number,
          status: seat.status || "available",
        }));

        setSeatData({
          upperSeats,
          lowerSeats,
          upperSeatsPerRow: data.upperSeatsPerRow || 4,
          lowerSeatsPerRow: data.lowerSeatsPerRow || 4,
        });
      } catch (error) {
        console.log(error);
        toast.error("Failed to load seat availability");
      } finally {
        setIsSeatsLoading(false);
      }
    };

    if (packageId) {
      fetchSeats();
    }
  }, [packageId]);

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
        },
      );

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
    file: File,
  ) => {
    try {
      setUploadingIdProof(travelerIndex);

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

      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should be less than 5MB");
        return;
      }

      const uploadedUrl = await uploadFile(file);

      const documentEntry = {
        name: `${travelerForms[travelerIndex].idProofType || "ID Proof"} Image`,
        url: uploadedUrl,
      };

      setTravelerForms((prev) =>
        prev.map((traveler, index) => {
          if (index === travelerIndex) {
            const updatedDocuments = traveler.documents
              ? [
                ...traveler.documents.filter(
                  (doc) => !doc.name.includes("ID Proof"),
                ),
                documentEntry,
              ]
              : [documentEntry];

            return {
              ...traveler,
              documents: updatedDocuments,
              idProofImage: uploadedUrl,
            };
          }
          return traveler;
        }),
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
      }),
    );
    toast.success("ID proof removed");
  };

  // Prefill check-in date with startDate from backend
  useEffect(() => {
    if (data?.startDate) {
      const startDateFormatted = new Date(data.startDate).toISOString().split("T")[0];
      setFormData((prev) => ({
        ...prev,
        date: startDateFormatted,
      }));
    }
  }, [data?.startDate]);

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

  const calculateSubtotal = () => {
    if (!data) return 0;

    let total = 0;

    if (data.perPersonCost) {
      const adultPrice = parseFloat(data.perPersonCost.toString()) || 0;
      total += formData.adult * adultPrice;
    }

    if (data.perPersonCost) {
      const childPrice = parseFloat(data.perPersonCost.toString()) || 0;
      total += formData.children * childPrice;
    }

    if (data.customAddOns) {
      data.customAddOns.forEach((addon: CustomAddOn) => {
        const key = addon.name.replace(/\s+/g, "_").toLowerCase();
        if (formData.extras[key]) {
          total += addon.price;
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

  // Handle seat selection
  const handleSeatSelect = (seatNumber: string, currentStatus: string) => {
    if (currentStatus === "booked") {
      toast.error("This seat is already booked");
      return;
    }

    if (currentStatus === "selected") {
      // Deselect seat
      setSelectedSeats((prev) => prev.filter((seat) => seat !== seatNumber));
      return;
    }

    // Check if we've reached the passenger limit
    if (selectedSeats.length >= totalPassengers) {
      toast.error(`You can select only ${totalPassengers} seats`);
      return;
    }

    // Select seat
    setSelectedSeats((prev) => [...prev, seatNumber]);
  };

  const handleBookNowClick = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login to proceed with booking");
      return navigate("/login");
    }

    if (formData.adult === 0 && formData.children === 0) {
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
    setActiveTab("seatSelection");
    setSelectedSeats([]); // Reset selected seats when opening modal
    setShowBookingModal(true);
  };

  const handleCustomerInfoChange = (
    field: keyof typeof customerInfo,
    value: string,
  ) => {
    setCustomerInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTravelerInputChange = (
    travelerIndex: number,
    field: keyof TravelerInfo,
    value: string | number | boolean,
  ) => {
    setTravelerForms((prev) =>
      prev.map((traveler, index) =>
        index === travelerIndex ? { ...traveler, [field]: value } : traveler,
      ),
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

      // Validate seat selection
      if (selectedSeats.length !== totalPassengers) {
        toast.error(`Please select exactly ${totalPassengers} seats`);
        setActiveTab("seatSelection");
        setCurrentProcessing(false);
        return;
      }

      for (let i = 0; i < travelerForms.length; i++) {
        const traveler = travelerForms[i];

        if (!traveler.name || !traveler.age || !traveler.gender) {
          const travelerType = traveler.isChild ? "child" : "adult";
          toast.error(
            `Please fill all required fields for ${travelerType} traveler ${i + 1}`,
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
      }

      // Format date
      const formatDateForBackend = (dateString: string) =>
        new Date(dateString).toISOString();

      // ========== BOOKING DATA ==========
      const bookingData = {
        userId: localStorage.getItem("userId"),
        tourId: packageId,
        adults: formData.adult,
        children: formData.children,
        checkInDate: formatDateForBackend(formData.date),
        selectedSeats: selectedSeats,
        selectedAddOns:
          data?.customAddOns
            ?.filter((addon: CustomAddOn) => {
              const key = addon.name.replace(/\s+/g, "_").toLowerCase();
              return formData.extras[key];
            })
            .map((addon: CustomAddOn) => ({
              name: addon.name,
              price: addon.price,
              description: addon.description,
            })) || [],
        totalAmount: calculateTotal(),
        customerInfo,
        travelerDetailsMap: travelerForms.map((traveler) => ({
          ...traveler,
          documents: traveler.documents || [],
        })),
      };

      console.log("Booking payload:", bookingData);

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
      setCurrentProcessing(false);

      const { razorpayOrder, razorpayKeyId, bookingIds } = responseData;

      // Razorpay checkout config
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "Tours & Travel Booking",
        description: "Tours Booking Payment",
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
    {
      id: "seatSelection",
      label: "Seat Selection",
      icon: "",
    },
    { id: "customer", label: "Contact Info", icon: "" },
    {
      id: "travelers",
      label: "Traveler Details",
      icon: "",
      subtitle: `${formData.adult}A ${formData.children}C`,
    },
  ];

  // Helper function to get seat status
  const getSeatStatus = (seatNumber: string, deckType: 'upper' | 'lower') => {
    const seats = deckType === 'upper' ? seatData.upperSeats : seatData.lowerSeats;
    const seat = seats.find((s) => s.number === seatNumber);
    if (!seat) return "available";

    if (seat.status === "booked") return "booked";
    if (selectedSeats.includes(seatNumber)) return "selected";
    return "available";
  };

  // Render seat deck (upper or lower)
  const renderSeatDeck = (seats: Seat[], seatsPerRow: number, deckType: 'upper' | 'lower', deckLabel: string) => {
    const numberOfRows = Math.ceil(seats.length / seatsPerRow);

    return (
      <div style={{ marginBottom: "30px" }}>
        <h6 style={{ marginBottom: "15px", color: "#666" }}>{deckLabel}</h6>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {Array.from({ length: numberOfRows }, (_, rowIndex) => (
            <div
              key={rowIndex}
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${seatsPerRow}, 70px)`,
                gap: "12px",
                alignItems: "center",
              }}
            >
              {Array.from({ length: seatsPerRow }, (_, seatInRow) => {
                const seatIndex = rowIndex * seatsPerRow + seatInRow;
                if (seatIndex >= seats.length) {
                  return (
                    <div
                      key={`empty-${rowIndex}-${seatInRow}`}
                      style={{
                        width: "70px",
                        height: "50px",
                      }}
                    />
                  );
                }

                const seat = seats[seatIndex];
                const seatNumber = seat.number;
                const seatStatus = getSeatStatus(seatNumber, deckType);
                const isSelected = seatStatus === "selected";
                const isBooked = seatStatus === "booked";

                return (
                  <div key={seatNumber}>
                    <button
                      onClick={() => handleSeatSelect(seatNumber, seatStatus)}
                      disabled={isBooked}
                      style={{
                        width: "70px",
                        height: "50px",
                        background: "transparent",
                        border: "none",
                        cursor: isBooked ? "not-allowed" : "pointer",
                        position: "relative",
                      }}
                      title={`${deckLabel} Seat ${seatNumber}`}
                    >
                      {/* Sleeper Berth SVG */}
                      <svg
                        width="70"
                        height="40"
                        viewBox="0 0 70 40"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Berth base */}
                        <rect
                          x="5"
                          y="15"
                          width="60"
                          height="20"
                          rx="3"
                          fill={isBooked ? "#e74c3c" : isSelected ? "#0d6efd" : "#2ecc71"}
                          stroke={isBooked ? "#c0392b" : isSelected ? "#0056b3" : "#27ae60"}
                          strokeWidth="2"
                        />
                        {/* Pillow */}
                        <rect
                          x="50"
                          y="18"
                          width="12"
                          height="14"
                          rx="2"
                          fill={isBooked ? "#c0392b" : isSelected ? "#0056b3" : "#27ae60"}
                          opacity="0.7"
                        />
                        {/* Mattress lines */}
                        <line x1="15" y1="25" x2="45" y2="25" stroke="white" strokeWidth="1" opacity="0.5" />
                      </svg>

                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: 600,
                          marginTop: "2px",
                          color: "#333",
                        }}
                      >
                        {seatNumber}
                      </div>

                      {isSelected && (
                        <div
                          style={{
                            fontSize: "9px",
                            marginTop: "1px",
                            color: "#0d6efd",
                            fontWeight: "bold",
                          }}
                        >
                          ✓
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const isLoading = packageLoading || companyLoading || isSeatsLoading;

  if (isLoading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "300px", background: "#f9f9f9", borderRadius: "12px", border: "1px solid #eee", padding: "20px" }}
      >
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted fw-medium m-0">Preparing booking details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="alert alert-warning text-center" style={{ borderRadius: "12px", padding: "20px" }}>
        Unable to load package data. Please try again.
      </div>
    );
  }

  return (
    <>
      <form onSubmit={(e) => e.preventDefault()}>
        <h4 className="tg-tour-about-title title-2 mb-15">Book This Tour</h4>

        {/* Date Input - Prefilled with startDate & Disabled */}
        <div className="tg-booking-form-parent-inner mb-10">
          <div className="tg-tour-about-date p-relative">
            <label
              htmlFor="checkInDate"
              style={{ fontSize: "14px", marginInline: "4px" }}
            >
              Check-In Date
            </label>
            <input
              className="input"
              id="checkInDate"
              type="date"
              value={formData.date}
              disabled
              style={{ backgroundColor: "#f0f0f0", cursor: "not-allowed" }}
              required
            />
            {data?.startDate && (
              <small style={{ color: "#888", fontSize: "11px", marginLeft: "4px" }}>
                Tour starts on {
                  new Date(data.startDate).toLocaleDateString("en-IN", {
                    timeZone: "UTC",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                }              </small>
            )}
          </div>
        </div>

        {/* Check-Out Date Input - Prefilled with endDate & Disabled */}
        <div className="tg-booking-form-parent-inner mb-10">
          <div className="tg-tour-about-date p-relative">
            <label
              htmlFor="checkOutDate"
              style={{ fontSize: "14px", marginInline: "4px" }}
            >
              Check-Out Date
            </label>
            <input
              className="input"
              id="checkOutDate"
              type="date"
              value={data?.endDate ? new Date(data.endDate).toISOString().split("T")[0] : ""}
              disabled
              style={{ backgroundColor: "#f0f0f0", cursor: "not-allowed" }}
            />
            {data?.endDate && (
              <small style={{ color: "#888", fontSize: "11px", marginLeft: "4px" }}>
                Tour ends on {new Date(data.endDate).toLocaleDateString("en-IN", {
                  timeZone: "UTC",
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                })}              </small>
            )}
          </div>
        </div>

        {/* Ticket Sections */}
        <div className="tg-tour-about-border-doted mb-15"></div>
        <div className="tg-tour-about-tickets-wrap mb-15">
          {[{ label: "Adult", price: data?.perPersonCost, name: "adult" }].map(
            (ticket) => (
              <div key={ticket.name} className="tg-tour-about-tickets mb-10">
                <div className="tg-tour-about-tickets-adult">
                  <span>{ticket.label}</span>
                  <p className="mb-0" style={{ fontSize: "12px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "bold" }}>
                      {formatPrice(ticket.price || 0)}
                    </span>
                  </p>
                </div>
                <div className="tg-tour-about-tickets-quantity">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="^(?:[0-9]|[1-9][0-9])$"
                    className="form-control"
                    required
                    value={(formData as any)[ticket.name] ?? ""}
                    name={ticket.name}
                    style={{ width: "80px", height: "35px" }}
                    onChange={(e) => {
                      const val = e.target.value;

                      // allow only 0–99
                      if (/^(?:[0-9]|[1-9][0-9])?$/.test(val)) {
                        setFormData((prev) => ({
                          ...prev,
                          [ticket.name]: val === "" ? "" : Number(val),
                        }));
                      }
                    }}
                  />
                </div>
              </div>
            ),
          )}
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
          disabled={isLoading || currentProcessing}
        >
          {isLoading ? "Loading..." : currentProcessing ? "Processing..." : "Book Now"}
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
                {activeTab === "seatSelection" && (
                  <div>
                    <h4 className="mb-4">Select Your Sleeper Berths</h4>

                    <div className="d-flex gap-4">
                      {/* ================= SLEEPER BUS CONTAINER ================= */}
                      <div
                        style={{
                          flex: 2,
                          border: "2px solid #dcdcdc",
                          borderRadius: "18px",
                          padding: "20px",
                          background: "#fafafa",
                          position: "relative",
                        }}
                      >
                        {/* FRONT / DRIVER */}
                        <div
                          style={{
                            position: "absolute",
                            top: "-14px",
                            right: "20px",
                            background: "#f1f1f1",
                            padding: "4px 10px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            border: "1px solid #ddd",
                          }}
                        >
                          Driver
                        </div>

                        <p className="text-muted mb-3">
                          Select exactly <b>{totalPassengers}</b> berths
                        </p>

                        {/* ================= LOWER DECK ================= */}
                        {seatData.lowerSeats.length > 0 && renderSeatDeck(
                          seatData.lowerSeats,
                          seatData.lowerSeatsPerRow,
                          'lower',
                          '🔽 Lower Deck'
                        )}

                        {/* ================= UPPER DECK ================= */}
                        {seatData.upperSeats.length > 0 && renderSeatDeck(
                          seatData.upperSeats,
                          seatData.upperSeatsPerRow,
                          'upper',
                          '🔼 Upper Deck'
                        )}

                        {/* ================= LEGEND ================= */}
                        <div
                          className="d-flex gap-4 mt-4"
                          style={{ fontSize: "13px" }}
                        >
                          <div className="d-flex align-items-center gap-1">
                            <span
                              style={{
                                width: "14px",
                                height: "14px",
                                background: "#2ecc71",
                                borderRadius: "3px",
                              }}
                            />
                            Available
                          </div>

                          <div className="d-flex align-items-center gap-1">
                            <span
                              style={{
                                width: "14px",
                                height: "14px",
                                background: "#0d6efd",
                                borderRadius: "3px",
                              }}
                            />
                            Selected
                          </div>

                          <div className="d-flex align-items-center gap-1">
                            <span
                              style={{
                                width: "14px",
                                height: "14px",
                                background: "#e74c3c",
                                borderRadius: "3px",
                              }}
                            />
                            Booked
                          </div>
                        </div>
                      </div>

                      {/* ================= SUMMARY ================= */}
                      <div
                        style={{
                          flex: 1,
                          border: "1px solid #e0e0e0",
                          borderRadius: "12px",
                          padding: "20px",
                        }}
                      >
                        <h5>Booking Summary</h5>

                        <p>
                          Berths Selected:{" "}
                          <b>
                            {selectedSeats.length}/{totalPassengers}
                          </b>
                        </p>

                        {selectedSeats.length > 0 && (
                          <>
                            <div className="mb-3">
                              <strong>Selected Berth Numbers:</strong>
                              <div className="d-flex flex-wrap gap-2 mt-2">
                                {selectedSeats.map((seatNumber) => (
                                  <span
                                    key={seatNumber}
                                    style={{
                                      padding: "4px 8px",
                                      backgroundColor: "#0d6efd",
                                      color: "white",
                                      borderRadius: "4px",
                                      fontSize: "12px",
                                    }}
                                  >
                                    {seatNumber}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <h6 className="mt-3">
                              Tour Package Price: ₹{calculateTotal().toFixed(2)}
                            </h6>
                          </>
                        )}

                        <button
                          className="tg-btn w-100 mt-3"
                          disabled={selectedSeats.length !== totalPassengers}
                          onClick={() => {
                            if (selectedSeats.length === totalPassengers) {
                              setActiveTab("customer");
                            } else {
                              toast.error(
                                `Please select exactly ${totalPassengers} berths`,
                              );
                            }
                          }}
                        >
                          Continue →
                        </button>

                        {selectedSeats.length !== totalPassengers && (
                          <p
                            className="text-danger mt-2"
                            style={{ fontSize: "12px" }}
                          >
                            Please select exactly {totalPassengers} berths
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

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
                              "",
                            );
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
                              e.target.value,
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
                        onClick={() => setActiveTab("seatSelection")}
                        className="tg-btn"
                        style={{ backgroundColor: "#6c757d", border: "none" }}
                      >
                        ← Previous
                      </button>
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
                                    e.target.value,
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
                                    parseInt(e.target.value) || 0,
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
                                    e.target.value,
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
                                    e.target.value,
                                  )
                                }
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
                                    e.target.value,
                                  )
                                }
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
                                        /\.(jpg|jpeg|png|gif|webp)$/i,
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
                                            travelerIndex,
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
                                            file,
                                          );
                                        }
                                        e.target.value = "";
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
                                    e.target.value,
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
          document.body,
        )}
    </>
  );
};

export default FeatureSidebar;
