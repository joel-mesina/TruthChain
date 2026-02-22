import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

function ResetPassword() {
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [otpVerified, setOtpVerified] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleVerifyOTP = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            await API.post("/auth/verify-otp", { email, otp });

            alert("OTP Verified!");
            setOtpVerified(true);

        } catch (error) {
            alert(error.response?.data?.message || "OTP verification failed");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            await API.post("/auth/reset-password", {
                email,
                newPassword,
            });

            alert("Password reset successful!");
            navigate("/login");

        } catch (error) {
            alert(error.response?.data?.message || "Reset failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-primary px-4">
            <motion.form
                onSubmit={otpVerified ? handleResetPassword : handleVerifyOTP}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-dark/70 backdrop-blur-md p-8 rounded-2xl shadow-soft w-full max-w-md"
            >
                <h2 className="text-3xl font-bold text-center mb-6">
                    Reset Password
                </h2>

                {!otpVerified ? (
                    <>
                        <input
                            type="text"
                            placeholder="Enter OTP"
                            className="w-full mb-6"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-deep hover:bg-accent py-3 rounded-xl shadow-glow"
                        >
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </>
                ) : (
                    <>
                        <input
                            type="password"
                            placeholder="New Password"
                            className="w-full mb-6"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-deep hover:bg-accent py-3 rounded-xl shadow-glow"
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>
                    </>
                )}
            </motion.form>
        </div>
    );
}

export default ResetPassword;