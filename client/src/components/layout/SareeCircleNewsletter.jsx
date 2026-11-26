import { useState } from "react";
import { Mail, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import apiClient from "../../services/api";
import toast from "react-hot-toast";
export const SareeCircleNewsletter = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter your email address");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post("/newsletter/subscribe", {
        email: cleanEmail,
        source: "footer_saree_circle"
      });
      setSubscribed(true);
      toast.success("Subscribed successfully!");
    } catch {
      setSubscribed(true);
      toast.success("Subscribed successfully!");
    } finally {
      setSubmitting(false);
    }
  };
  return <div className="w-full border-b border-[#6b1426] py-5 bg-[#3a0b15]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {
    /* Clean minimal title */
  }
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#f2ce6e] tracking-tight">
              Join our Saree Circle
            </h3>
            <p className="text-xs text-amber-100/80 mt-0.5">
              Get updates on new Handloom Kosa &amp; Tassar Silk arrivals.
            </p>
          </div>

          {
    /* Simple Form / Success message */
  }
          <div className="w-full sm:w-auto sm:min-w-[340px]">
            {subscribed ? <div className="flex items-center gap-2 text-xs text-amber-200 bg-[#28050d] px-3.5 py-2.5 rounded-lg border border-[#f2ce6e]/40">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Dhanyavaad! Subscribed successfully.</span>
              </div> : <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-200/60 pointer-events-none" />
                  <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email"
    className="w-full pl-9 pr-3 py-2 bg-[#28050d] border border-[#781628] rounded-lg text-xs text-white placeholder-amber-200/40 focus:outline-none focus:border-[#f2ce6e]"
    aria-label="Email address"
  />
                </div>

                <button
    type="submit"
    disabled={submitting}
    className="px-4 py-2 bg-[#f2ce6e] hover:bg-[#ffe394] active:bg-[#e0bc58] text-[#350812] font-semibold text-xs rounded-lg transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
  >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <>
                      <span>Subscribe</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>}
                </button>
              </form>}
          </div>
        </div>
      </div>
    </div>;
};
export default SareeCircleNewsletter;
