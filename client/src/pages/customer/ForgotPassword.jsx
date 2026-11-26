import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Smartphone,
  Eye,
  EyeOff,
  Sparkles,
  RotateCcw,
  ShieldCheck
} from "lucide-react";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { authService } from "../../services/authService";
import { isValidIndianPhone } from "../../utils/validators";
import toast from "react-hot-toast";
export const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [dispatchedOtp, setDispatchedOtp] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    let interval;
    if (step === 2 && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1e3);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);
  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (!isValidIndianPhone(cleanPhone)) {
      toast.error("Please enter your registered 10-digit mobile number");
      return;
    }
    setIsLoading(true);
    try {
      const res = await authService.sendOtp(cleanPhone, "phone", "forgot_password");
      if (res.success) {
        setDispatchedOtp(res.otp || null);
        setStep(2);
        setResendTimer(30);
        toast.success(`Mobile OTP sent to +91 ${cleanPhone}!`, { icon: "\u{1F4F1}" });
      }
    } catch (err) {
      const msg = err.response?.data?.error || "No account found with this mobile number.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    setIsLoading(true);
    try {
      const res = await authService.sendOtp(cleanPhone, "phone", "forgot_password");
      if (res.success) {
        setDispatchedOtp(res.otp || null);
        setResendTimer(30);
        toast.success("Fresh OTP sent to your mobile number!");
      }
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to resend OTP";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (!otp || otp.trim().length !== 6) {
      toast.error("Please enter the 6-digit OTP code");
      return;
    }
    setIsLoading(true);
    try {
      const res = await authService.verifyOtp(cleanPhone, otp.trim(), "forgot_password");
      if (res.success) {
        setStep(3);
        toast.success("Mobile number verified! Set your new password.", { icon: "\u2705" });
      }
    } catch (err) {
      const msg = err.response?.data?.error || "Invalid or expired OTP. Please check and try again.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      const res = await authService.resetPasswordWithOtp(cleanPhone, otp.trim(), newPassword);
      if (res.success) {
        setStep(4);
        toast.success("Password updated successfully! You can now sign in.");
      }
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to update password. Please request a fresh OTP.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };
  const handleAutoFillOtp = () => {
    if (dispatchedOtp) {
      setOtp(dispatchedOtp);
      toast.success("OTP auto-filled!", { icon: "\u26A1" });
    }
  };
  return <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-stone-200 shadow-xl space-y-6">
        <div>
          <Link
    to="/login"
    className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 mb-4 transition-colors"
  >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>

          <span className="text-xs font-semibold uppercase tracking-widest text-[#a07817] block">
            Mobile Number Password Recovery
          </span>
          <h1 className="font-serif text-2xl font-bold text-stone-900 mt-1">
            {step === 1 && "Open Password via Mobile Number"}
            {step === 2 && "Verify Mobile OTP"}
            {step === 3 && "Create New Password"}
            {step === 4 && "Password Opened & Saved"}
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {step === 1 && "Enter your registered 10-digit mobile number to verify and set a new password."}
            {step === 2 && `Enter the 6-digit OTP code for mobile number: +91 ${phone}`}
            {step === 3 && "Set a new password for your account to sign in immediately."}
            {step === 4 && "Your new password has been saved. You can now sign in with your mobile number and password."}
          </p>
        </div>

        {
    /* STEP 1: Enter 10-Digit Mobile Number */
  }
        {step === 1 && <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Registered 10-Digit Mobile Number <span className="text-rose-600">*</span>
              </label>
              <div className="relative flex rounded-xl shadow-2xs">
                <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-stone-300 bg-stone-100 text-stone-800 text-xs font-bold">
                  +91
                </span>
                <input
    type="tel"
    required
    maxLength={10}
    autoFocus
    placeholder="Enter 10-digit mobile number"
    value={phone}
    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-r-xl text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#881930]/20 focus:border-[#881930] transition-all"
  />
              </div>
              <p className="text-[11px] text-stone-400 mt-1.5 flex items-center gap-1">
                <Smartphone className="w-3 h-3 text-[#881930]" />
                <span>We will send a 6-digit verification OTP to your mobile number.</span>
              </p>
            </div>

            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Send Mobile OTP
            </Button>
          </form>}

        {
    /* STEP 2: Enter 6-digit Mobile OTP */
  }
        {step === 2 && <form onSubmit={handleVerifyOtp} className="space-y-5">
            {dispatchedOtp && <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#881930]" />
                    <span>Mobile SMS Gateway</span>
                  </span>
                  <span className="text-[10px] bg-amber-200/80 px-2 py-0.5 rounded font-mono">
                    Active
                  </span>
                </div>
                <p className="text-xs text-amber-800 font-mono">
                  &ldquo;Your password reset OTP for Maheshram Dewangan &amp; Bros. is: <strong>{dispatchedOtp}</strong>. Valid for 10 minutes.&rdquo;
                </p>
                <button
    type="button"
    onClick={handleAutoFillOtp}
    className="w-full py-1.5 bg-amber-200/60 hover:bg-amber-200 text-amber-950 rounded text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
  >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auto-fill OTP ({dispatchedOtp})</span>
                </button>
              </div>}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider text-center">
                Enter 6-Digit Mobile OTP
              </label>
              <input
    type="text"
    maxLength={6}
    autoFocus
    placeholder="• • • • • •"
    value={otp}
    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
    className="w-full py-3 text-center text-2xl font-mono tracking-[0.5em] font-bold border-2 border-stone-300 rounded-xl focus:outline-none focus:border-[#881930] focus:ring-2 focus:ring-[#881930]/20 bg-stone-50"
  />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
    type="button"
    onClick={() => setStep(1)}
    className="text-stone-500 hover:text-stone-800 flex items-center gap-1 cursor-pointer"
  >
                <ArrowLeft className="w-3 h-3" />
                <span>Change Mobile Number</span>
              </button>

              <button
    type="button"
    onClick={handleResendOtp}
    disabled={resendTimer > 0 || isLoading}
    className="text-[#881930] hover:underline font-semibold disabled:opacity-40 disabled:no-underline cursor-pointer flex items-center gap-1"
  >
                <RotateCcw className="w-3 h-3" />
                <span>{resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend Mobile OTP"}</span>
              </button>
            </div>

            <Button
    type="submit"
    size="lg"
    className="w-full"
    isLoading={isLoading}
    disabled={otp.length !== 6}
  >
              Verify Mobile OTP
            </Button>
          </form>}

        {
    /* STEP 3: Create New Password */
  }
        {step === 3 && <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="relative">
              <Input
    label="New Password"
    type={showPassword ? "text" : "password"}
    required
    placeholder="Minimum 6 characters"
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
  />
              <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-8 text-stone-400 hover:text-stone-600 cursor-pointer"
    aria-label={showPassword ? "Hide password" : "Show password"}
  >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Input
    label="Confirm New Password"
    type={showPassword ? "text" : "password"}
    required
    placeholder="Re-type new password"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
  />

            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 text-xs text-stone-600 space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-stone-800">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Password Requirements:</span>
              </div>
              <p className="text-[11px] text-stone-500">
                Must be at least 6 characters long. You can sign in using +91 {phone} and this new password.
              </p>
            </div>

            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Save New Password
            </Button>
          </form>}

        {
    /* STEP 4: Success confirmation */
  }
        {step === 4 && <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-emerald-950">
              Password Updated Successfully!
            </h3>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Your new password for mobile number <strong>+91 {phone}</strong> is ready. You can now sign in.
            </p>
            <Button
    onClick={() => navigate("/login")}
    size="lg"
    className="w-full mt-2"
  >
              Sign In with Password
            </Button>
          </div>}
      </div>
    </div>;
};
export default ForgotPassword;
