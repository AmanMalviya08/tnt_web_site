import { useEffect, useRef, useState } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// localStorage key — user-specific so it persists across sessions
export const agentPaymentConfirmedKey = (userId: string) =>
    `agent_payment_confirmed_${userId}`;

interface AgentTransaction {
    _id: string;
    userId: string;
    amount: number;        // already in ₹
    type: string;
    category: string;
    status: string;
    description: string;
    transactionId: string; // Razorpay payment ID
    createdAt: string;
}

interface AgentPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
}

const AgentPaymentModal = ({ isOpen, onClose, userId }: AgentPaymentModalProps) => {
    const [transaction, setTransaction] = useState<AgentTransaction | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen || !userId) return;
        setLoading(true);
        setError(null);
        setTransaction(null);
        axios
            .get(`${BASE_URL}checkout/agent-pay/transactions/${userId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            })
            .then((res) => {
                setTransaction(res?.data?.data?.transaction ?? null);
            })
            .catch((err) => {
                setError(err?.response?.data?.message ?? "Failed to load payment details.");
            })
            .finally(() => setLoading(false));
    }, [isOpen, userId]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    // On "Got it" — save to localStorage so modal never shows again
    const handleConfirm = () => {
        if (userId) {
            localStorage.setItem(agentPaymentConfirmedKey(userId), "true");
        }
        onClose();
    };

    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === overlayRef.current) onClose();
    };

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric",
        });

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        @keyframes apm-fadein  { from{opacity:0} to{opacity:1} }
        @keyframes apm-slideup { from{opacity:0;transform:translateY(28px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes apm-spin    { to{transform:rotate(360deg)} }
        @keyframes apm-pop { 0%{transform:scale(0)} 70%{transform:scale(1.12)} 100%{transform:scale(1)} }

        .apm-overlay {
          position:fixed; inset:0;
          background:rgba(15,23,42,0.5);
          backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
          display:flex; align-items:center; justify-content:center;
          z-index:99999; padding:16px;
          animation:apm-fadein 0.2s ease forwards;
        }
        .apm-card {
          position:relative; width:100%; max-width:400px;
          border-radius:22px; background:#fff;
          box-shadow:0 6px 32px rgba(0,0,0,0.16);
          overflow:hidden; display:flex; flex-direction:column;
          animation:apm-slideup 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }

        /* ── Compact header ── */
        .apm-header {
          position:relative; overflow:hidden;
          padding:22px 22px 18px; text-align:center;
          background:linear-gradient(135deg,#7b2ff7 0%,#560ce3 55%,#881ff7 100%);
          flex-shrink:0;
        }
        .apm-header::after {
          content:""; position:absolute; bottom:-1px; left:0; right:0;
          height:22px; background:#fff; border-radius:22px 22px 0 0;
        }
        .apm-check-wrap {
          display:inline-flex; align-items:center; justify-content:center;
          width:50px; height:50px; border-radius:50%;
          background:rgba(255,255,255,0.2); border:2.5px solid rgba(255,255,255,0.4);
          margin-bottom:10px; position:relative; z-index:1;
          animation:apm-pop 0.45s cubic-bezier(0.34,1.56,0.64,1) 0.15s both;
        }
        .apm-header-title { color:#fff; font-size:1.05rem; font-weight:800; margin:0 0 2px; position:relative; z-index:1; }
        .apm-header-sub   { color:rgba(255,255,255,.8); font-size:.72rem; margin:0; position:relative; z-index:1; }
        .apm-close {
          position:absolute; top:10px; right:10px; z-index:10;
          width:26px; height:26px; border-radius:50%; border:none;
          background:rgba(255,255,255,.2); color:#fff; cursor:pointer;
          display:flex; align-items:center; justify-content:center;
          font-size:14px; transition:background .2s, transform .2s;
        }
        .apm-close:hover { background:rgba(255,255,255,.35); transform:rotate(90deg); }

        /* ── Body ── */
        .apm-body { padding:14px 20px 6px; }

        .apm-amount-card {
          border-radius:14px; padding:12px 16px;
          background:linear-gradient(135deg,#f5f3ff,#ede9fe);
          border:1.5px solid #ddd6fe;
          display:flex; align-items:center; justify-content:space-between;
          margin-bottom:14px;
        }
        .apm-amount-label { font-size:.66rem; font-weight:700; text-transform:uppercase; letter-spacing:.08em; color:#7c3aed; margin:0 0 2px; }
        .apm-amount-value { font-size:1.55rem; font-weight:800; color:#560ce3; margin:0; }
        .apm-status-badge { padding:3px 10px; border-radius:20px; font-size:.72rem; font-weight:700; background:#d1fae5; color:#065f46; }

        .apm-rows { display:flex; flex-direction:column; gap:8px; }
        .apm-row {
          display:flex; justify-content:space-between; align-items:center;
          padding:9px 12px; border-radius:10px;
          background:#f8faff; border:1.5px solid #e8eef8;
          font-size:.8rem;
        }
        .apm-row-key { font-weight:600; color:#64748b; }
        .apm-row-val { font-weight:600; color:#1e293b; text-align:right; max-width:58%; word-break:break-all; }
        .apm-txid { font-family:monospace; font-size:.72rem; color:#7c3aed; }

        /* ── Footer ── */
        .apm-footer { padding:14px 20px 20px; }
        .apm-confirm-btn {
          width:100%; padding:12px; border-radius:13px; border:none;
          background:linear-gradient(135deg,#560ce3,#881ff7);
          color:#fff; font-size:.88rem; font-weight:700; cursor:pointer;
          box-shadow:0 4px 14px rgba(86,12,227,.32);
          transition:transform .17s, box-shadow .17s;
        }
        .apm-confirm-btn:hover { transform:translateY(-2px); box-shadow:0 7px 20px rgba(86,12,227,.42); }

        .apm-spinner { width:30px; height:30px; border:3px solid #e8d5fd; border-top-color:#560ce3; border-radius:50%; animation:apm-spin .75s linear infinite; margin:24px auto; display:block; }
      `}</style>

            <div className="apm-overlay" ref={overlayRef} onClick={handleOverlayClick}>
                <div className="apm-card" role="dialog" aria-modal="true">

                    <div className="apm-header">
                        <button className="apm-close" onClick={onClose} aria-label="Close">✕</button>
                        <div className="apm-check-wrap">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                        <h2 className="apm-header-title">Payment Confirmed ✓</h2>
                        <p className="apm-header-sub">Your Paid Agent subscription is active</p>
                    </div>

                    <div className="apm-body">
                        {loading && <div className="apm-spinner" />}

                        {!loading && error && (
                            <div style={{ textAlign: "center", padding: "16px", color: "#ef4444", background: "#fef2f2", borderRadius: 10, fontSize: ".82rem" }}>
                                ⚠️ {error}
                            </div>
                        )}

                        {!loading && !error && !transaction && (
                            <div style={{ textAlign: "center", padding: "16px", color: "#94a3b8", fontSize: ".82rem" }}>
                                No transaction record found.
                            </div>
                        )}

                        {!loading && !error && transaction && (
                            <>
                                <div className="apm-amount-card">
                                    <div>
                                        <p className="apm-amount-label">Amount Paid</p>
                                        <p className="apm-amount-value">₹{transaction.amount.toLocaleString("en-IN")}</p>
                                    </div>
                                    <span className="apm-status-badge">✓ {transaction.status}</span>
                                </div>

                                <div className="apm-rows">
                                    <div className="apm-row">
                                        <span className="apm-row-key">Description</span>
                                        <span className="apm-row-val">{transaction.description}</span>
                                    </div>
                                    <div className="apm-row">
                                        <span className="apm-row-key">Category</span>
                                        <span className="apm-row-val">{transaction.category}</span>
                                    </div>
                                    <div className="apm-row">
                                        <span className="apm-row-key">Date</span>
                                        <span className="apm-row-val">{formatDate(transaction.createdAt)}</span>
                                    </div>
                                    <div className="apm-row">
                                        <span className="apm-row-key">Payment ID</span>
                                        <span className="apm-row-val apm-txid">{transaction.transactionId || "—"}</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {!loading && (
                        <div className="apm-footer">
                            <button className="apm-confirm-btn" onClick={handleConfirm}>
                                Confirm
                            </button>
                            <span className="text-center">
                                <a href="/contact" className="text-center text-danger mt-2" style={{
                                    fontSize: '12px',
                                    textAlign: 'center',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    textDecoration:'underline'
                                }}>Contact Support if More money is taken from your Distributor</a>
                            </span>
                        </div>
                    )}

                </div>
            </div>
        </>
    );
};

export default AgentPaymentModal;
