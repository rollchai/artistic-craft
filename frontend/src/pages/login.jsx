import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../context/Authcontext";
import EditorialAuthLayout from "../components/authEditorial/EditorialAuthLayout";
import { LOGIN_ARTWORKS } from "../components/authEditorial/artworkCatalog";

const REMEMBER_EMAIL_KEY = "ah:rememberEmail";

const LOGIN_TITLE_LINES = [
  { text: "ART IS NOT JUST CREATED.", italic: false },
  { text: "IT IS EXPERIENCED.", italic: true },
];

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const savedEmail =
    typeof window !== "undefined" ? localStorage.getItem(REMEMBER_EMAIL_KEY) || "" : "";

  const [formData, setFormData] = useState({
    email: savedEmail,
    password: "",
  });
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShowForgotInfo(false);
    setLoading(true);

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, formData.email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      const response = await login(formData);
      const user = response.data.user;

      if (user.role === "customer") {
        navigate("/customer/dashboard");
      } else if (user.role === "artist") {
        navigate("/artist/dashboard");
      } else {
        navigate("/unauthorized");
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.[0]?.msg ||
          err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <EditorialAuthLayout
      mode="login"
      artworks={LOGIN_ARTWORKS}
      editionLabel="Exhibition No. 01 • Contemporary Craft"
      kicker="Artistic Handy Collection"
      titleLines={LOGIN_TITLE_LINES}
      subtitle="A home for extraordinary ideas, handmade creations, and independent artists."
    >
      <div className="ed-form-header">
        <span className="ed-form-eyebrow">Private Viewing</span>
        <h2 className="ed-form-title">Welcome Back</h2>
        <p className="ed-form-desc">
          Sign in to revisit saved works, manage your studio, or continue a custom commission.
        </p>
      </div>

      <form className="ed-form" onSubmit={handleSubmit}>
        <div className="ed-field">
          <label className="ed-label" htmlFor="login-email">
            Email Address
          </label>
          <div className="ed-input-wrap">
            <input
              id="login-email"
              className="ed-input"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@studio.com"
              autoComplete="email"
              required
            />
            <span className="ed-input-bar" aria-hidden="true" />
          </div>
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="login-password">
            Password
          </label>
          <div className="ed-input-wrap">
            <input
              id="login-password"
              className="ed-input"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="ed-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <span className="ed-input-bar" aria-hidden="true" />
          </div>
        </div>

        <div className="ed-row-between">
          <label className="ed-checkbox-label">
            <input
              type="checkbox"
              className="ed-checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me
          </label>

          <button
            type="button"
            className="ed-text-btn"
            onClick={() => setShowForgotInfo((prev) => !prev)}
          >
            Forgot password?
          </button>
        </div>

        <AnimatePresence>
          {showForgotInfo && (
            <motion.div
              className="ed-alert ed-alert-info"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              Self-service password recovery is arriving soon. Reach out to studio support for assistance.
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              className="ed-alert ed-alert-error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          className="ed-submit-btn"
          disabled={loading}
          whileTap={loading ? undefined : { scale: 0.99 }}
        >
          <span>{loading ? "Signing In..." : "Enter Exhibition"}</span>
          {loading ? <Loader2 size={16} className="ed-spin" /> : <ArrowRight size={16} />}
        </motion.button>
      </form>

      <div style={{ marginTop: "1.5rem", fontSize: "0.86rem", color: "var(--ed-ink-muted)" }}>
        New to Artistic Handy?{" "}
        <Link className="ed-switch-link" to="/register">
          Create an account
          <ArrowRight size={13} />
        </Link>
      </div>
    </EditorialAuthLayout>
  );
};

export default Login;
