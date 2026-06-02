import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Extend window to include Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}

interface BenefitItem {
  _id: string;
  title: string;
  points: string[];
  isActive: boolean;
}

interface BenefitsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BenefitsModal = ({ isOpen, onClose }: BenefitsModalProps) => {
  const [benefits, setBenefits] = useState<BenefitItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Load Razorpay script dynamically
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleBecomePaidAgent = async () => {
    const agentId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!agentId) {
      toast.error("Agent ID not found. Please log in again.");
      return;
    }

    try {
      setPaying(true);

      // 1. Create Razorpay order from backend
      const orderRes = await axios.post(
        `${BASE_URL}checkout/agent-pay/${agentId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // API response shape:
      // { success, razorpayKeyId, razorpayOrder: { id, amount, currency } }
      const responseData = orderRes?.data;
      const razorpayKeyId: string = responseData?.razorpayKeyId;
      const { id: orderId, amount, currency } = responseData?.razorpayOrder;

      // 2. Load Razorpay SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Failed to load payment gateway. Please try again.");
        setPaying(false);
        return;
      }

      // 3. Open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount,
        currency: currency ?? "INR",
        name: "Zhunjharo Travels",
        description: "Paid Agent Subscription",
        order_id: orderId,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // 4. Verify payment on backend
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
              toast.success("Payment successful! You are now a Paid Agent 🎉");
              onClose();
            } else {
              toast.error(verifyRes?.data?.message ?? "Payment verification failed.");
            }
          } catch (verifyErr: any) {
            toast.error(
              verifyErr?.response?.data?.message ?? "Payment verification failed."
            );
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
        theme: { color: "#560ce3" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to initiate payment. Please try again.");
      setPaying(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError(null);
    axios
      .get(`${BASE_URL}benefits`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        setBenefits(res?.data?.data || []);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || "Failed to load benefits.");
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current) onClose();
  };

  if (!isOpen) return null;

  const benefit = benefits.length > 0 ? benefits[0] : null;

  return (
    <>
      <style>{`
        @keyframes bm-fadein {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes bm-slideup {
          from { opacity: 0; transform: translateY(40px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bm-float {
          0%, 100% { transform: translateY(0);  }
          50%       { transform: translateY(-7px); }
        }
        @keyframes bm-badge-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(239,68,68,0); }
        }
        @keyframes bm-shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes bm-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes bm-item-in {
          from { opacity: 0; transform: translateX(-16px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes bm-icon-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        .bm-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 99999;
          padding: 16px;
          animation: bm-fadein 0.25s ease forwards;
        }

        .bm-card {
          position: relative;
          width: 100%;
          max-width: 520px;
          max-height: 88vh;
          border-radius: 28px;
          background: #ffffff;
          box-shadow:
            0 2px 4px rgba(0,0,0,0.04),
            0 8px 24px rgba(0,0,0,0.08),
            0 32px 80px rgba(0,0,0,0.14);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: bm-slideup 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }

        /* ── Gradient Header Band ── */
        .bm-header {
          position: relative;
          overflow: hidden;
          padding: 36px 32px 28px;
          background: linear-gradient(135deg, #7b2ff7 0%, #560ce3 50%, #881ff7ff 100%);
          text-align: center;
          flex-shrink: 0;
        }
        .bm-header::before {
          content: "";
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
          pointer-events: none;
        }
        .bm-header::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 32px;
          background: #ffffff;
          border-radius: 30px 30px 0 0;
        }

        .bm-icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          border: 3px solid rgba(255,255,255,0.4);
          backdrop-filter: blur(4px);
          margin-bottom: 16px;
          animation: bm-float 3.5s ease-in-out infinite, bm-icon-bounce 2s ease-in-out infinite;
          position: relative;
          z-index: 1;
        }

        .bm-new-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          background: #ef4444;
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 20px;
          letter-spacing: 0.05em;
          animation: bm-badge-pulse 1.5s ease-in-out infinite;
          border: 2px solid #fff;
        }

        .bm-title {
          position: relative;
          z-index: 1;
          font-size: 1.65rem;
          font-weight: 800;
          color: #fff;
          margin: 0 0 6px;
          line-height: 1.2;
          text-shadow: 0 1px 3px rgba(0,0,0,0.15);
        }

        .bm-tagline {
          position: relative;
          z-index: 1;
          font-size: 0.83rem;
          color: rgba(255,255,255,0.8);
          margin: 0;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .bm-close {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 10;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: rgba(255,255,255,0.2);
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          transition: background 0.2s, transform 0.2s;
          line-height: 1;
        }
        .bm-close:hover {
          background: rgba(255,255,255,0.35);
          transform: rotate(90deg);
        }

        /* ── Scrollable body ── */
        .bm-body {
          overflow-y: auto;
          padding: 6px 28px 20px;
          flex: 1;
          scrollbar-width: thin;
          scrollbar-color: #e0e7ff transparent;
        }
        .bm-body::-webkit-scrollbar { width: 4px; }
        .bm-body::-webkit-scrollbar-thumb { background: #c4a8f5; border-radius: 4px; }

        .bm-section-label {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #94a3b8;
          margin: 0 0 14px;
        }

        .bm-points-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .bm-point-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 16px;
          border-radius: 14px;
          background: #f8faff;
          border: 1.5px solid #e8eef8;
          transition: all 0.22s ease;
          animation: bm-item-in 0.35s ease both;
        }
        .bm-point-item:hover {
          background: #f5f0ff;
          border-color: #c4a8f5;
          transform: translateX(4px);
          box-shadow: 0 2px 12px rgba(86,12,227,0.1);
        }

        .bm-check-icon {
          flex-shrink: 0;
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: linear-gradient(135deg, #560ce3, #7d1ff7ff);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 3px 10px rgba(86,12,227,0.3);
          margin-top: 1px;
        }
        .bm-check-icon svg {
          width: 14px;
          height: 14px;
          stroke: #fff;
          stroke-width: 2.5;
          stroke-linecap: round;
          stroke-linejoin: round;
          fill: none;
        }

        .bm-point-text {
          font-size: 0.9rem;
          color: #334155;
          line-height: 1.6;
          font-weight: 450;
        }

        /* ── Footer ── */
        .bm-footer {
          padding: 16px 28px 24px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-top: 1px solid #f1f5f9;
        }

        .bm-divider-dots {
          display: flex;
          justify-content: center;
          gap: 5px;
          margin-bottom: 4px;
        }
        .bm-divider-dots span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #e2e8f0;
        }
        .bm-divider-dots span:nth-child(2) { background: #c4a8f5; }

        .bm-cta-row {
          display: flex;
          gap: 10px;
        }

        .bm-btn-primary {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 20px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #560ce3 0%, #b31ff7ff 100%);
          color: #fff;
          font-size: 0.92rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(86,12,227,0.35);
          transition: transform 0.18s, box-shadow 0.18s;
          letter-spacing: 0.01em;
        }
        .bm-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(86,12,227,0.45);
        }
        .bm-btn-primary:active {
          transform: translateY(0);
        }

        .bm-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 14px 16px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: #fff;
          color: #64748b;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s;
          white-space: nowrap;
        }
        .bm-btn-secondary:hover {
          border-color: #c4a8f5;
          color: #560ce3;
          background: #f5f0ff;
        }

        /* ── Loading ── */
        .bm-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 36px 0;
          gap: 14px;
          color: #94a3b8;
          font-size: 0.88rem;
        }
        .bm-spinner {
          width: 38px;
          height: 38px;
          border: 3px solid #e8d5fd;
          border-top-color: #560ce3;
          border-radius: 50%;
          animation: bm-spin 0.75s linear infinite;
        }

        /* ── Error ── */
        .bm-error {
          text-align: center;
          color: #ef4444;
          padding: 28px 0;
          font-size: 0.88rem;
          background: #fef2f2;
          border-radius: 12px;
          margin: 8px 0;
        }

        /* ── Skeleton shimmer ── */
        .bm-skeleton-item {
          height: 52px;
          border-radius: 14px;
          background: linear-gradient(90deg, #f1f5f9 25%, #e8eef8 50%, #f1f5f9 75%);
          background-size: 400px 100%;
          animation: bm-shimmer 1.4s infinite;
        }

        @media (max-width: 540px) {
          .bm-header { padding: 28px 20px 24px; }
          .bm-body   { padding: 6px 18px 16px; }
          .bm-footer { padding: 12px 18px 20px; }
          .bm-title  { font-size: 1.35rem; }
          .bm-cta-row { flex-direction: column; }
        }
      `}</style>

      <div className="bm-overlay" ref={overlayRef} onClick={handleOverlayClick}>
        <div className="bm-card" role="dialog" aria-modal="true" aria-label="Paid  Agent Benefits">

          {/* ── Header ── */}
          <div className="bm-header">
            <button className="bm-close" onClick={onClose} aria-label="Close">✕</button>

            <div className="bm-icon-wrap">
              <span className="bm-new-badge">NEW</span>
              {/* Trophy icon */}
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
              </svg>
            </div>

            <h2 className="bm-title">
              {benefit?.title ?? "Paid Agent Benefits"}
            </h2>
            <p className="bm-tagline">✦ Exclusive rewards for our agents ✦</p>
          </div>

          {/* ── Body ── */}
          <div className="bm-body">
            <p className="bm-section-label">What you'll unlock</p>

            {loading && (
              <div className="bm-loading">
                <div className="bm-spinner" />
                Fetching your benefits…
              </div>
            )}

            {!loading && error && (
              <div className="bm-error">⚠️ {error}</div>
            )}

            {!loading && !error && benefit && (
              <ul className="bm-points-list">
                {benefit.points.map((point, i) => (
                  <li
                    key={i}
                    className="bm-point-item"
                    style={{ animationDelay: `${i * 0.07}s` }}
                  >
                    <span className="bm-check-icon">
                      <svg viewBox="0 0 14 14">
                        <polyline points="2,7 5.5,10.5 12,3.5" />
                      </svg>
                    </span>
                    <span className="bm-point-text">{point}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Skeleton while loading */}
            {loading && (
              <ul className="bm-points-list" style={{ marginTop: 12 }}>
                {[...Array(5)].map((_, i) => (
                  <li key={i} className="bm-skeleton-item" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </ul>
            )}
          </div>

          {/* ── Footer ── */}
          <div className="bm-footer">
            <div className="bm-divider-dots">
              <span /><span /><span />
            </div>
            <div className="bm-cta-row">
              <button className="bm-btn-secondary" onClick={onClose}>
                Maybe later
              </button>
              <button
                className="bm-btn-primary"
                onClick={handleBecomePaidAgent}
                disabled={paying}
                style={paying ? { opacity: 0.75, cursor: "not-allowed" } : {}}
              >
                {paying ? (
                  <>
                    <span
                      style={{
                        display: "inline-block",
                        width: 16,
                        height: 16,
                        border: "2.5px solid rgba(255,255,255,0.4)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        animation: "bm-spin 0.75s linear infinite",
                        flexShrink: 0,
                      }}
                    />
                    Processing…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                    Become Paid Agent
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default BenefitsModal;
