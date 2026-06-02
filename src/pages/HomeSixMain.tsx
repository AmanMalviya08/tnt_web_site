import { useEffect, useState } from "react";
import axios from "axios";
import HomeSix from "../components/homes/home-six";
import SEO from "../components/SEO";
import Wrapper from "../layouts/Wrapper";
import BenefitsModal from "../modals/BenefitsModal";
import AgentPaymentModal, { agentPaymentConfirmedKey } from "../modals/AgentPaymentModal";

const BASE_URL = import.meta.env.VITE_BASE_URL;
const BENEFITS_SESSION_KEY = "benefits_modal_shown";

const HomeSixMain = () => {
  const [isBenefitsOpen, setIsBenefitsOpen] = useState(false);
  const [isPaymentHistoryOpen, setIsPaymentHistoryOpen] = useState(false);

  useEffect(() => {
    const isAgent = localStorage.getItem("UserType") === "Agent";
    if (!isAgent) return; // not an agent → skip both modals

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) return;

    const checkAndShow = async () => {
      try {
        const res = await axios.get(`${BASE_URL}users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const isPaid = res?.data?.data?.agents?.isPaid;

        if (isPaid) {
          // Paid agent → show payment confirmation modal only if never confirmed before
          if (!localStorage.getItem(agentPaymentConfirmedKey(userId))) {
            setTimeout(() => {
              setIsPaymentHistoryOpen(true);
            }, 600);
          }
        } else {
          // Unpaid agent → show benefits/upgrade modal (once per session)
          if (!sessionStorage.getItem(BENEFITS_SESSION_KEY)) {
            setTimeout(() => {
              setIsBenefitsOpen(true);
              sessionStorage.setItem(BENEFITS_SESSION_KEY, "true");
            }, 600);
          }
        }
      } catch (err) {
        console.error("Failed to check agent paid status:", err);
      }
    };

    checkAndShow();
  }, []);

  return (
    <Wrapper>
      <SEO pageTitle={"Home"} />
      <HomeSix />
      {/* Unpaid agents: upgrade prompt */}
      <BenefitsModal
        isOpen={isBenefitsOpen}
        onClose={() => setIsBenefitsOpen(false)}
      />
      {/* Paid agents: payment history confirmation */}
      <AgentPaymentModal
        isOpen={isPaymentHistoryOpen}
        onClose={() => setIsPaymentHistoryOpen(false)}
        userId={localStorage.getItem("userId") ?? ""}
      />
    </Wrapper>
  );
};

export default HomeSixMain;

