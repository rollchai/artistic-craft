import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Palette, User } from "lucide-react";
import { useAuth } from "../context/Authcontext";
import EditorialAuthLayout from "../components/authEditorial/EditorialAuthLayout";
import { REGISTER_ARTWORKS } from "../components/authEditorial/artworkCatalog";

const REGISTER_TITLE_LINES = [
  { text: "YOUR CREATIVITY", italic: false },
  { text: "STARTS HERE.", italic: true },
];

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [accountType, setAccountType] = useState("customer");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms and Conditions to continue.");
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };

      await register(userData);
      setSuccess("Registration successful. Redirecting to sign in...");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.error?.[0]?.msg ||
          err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <EditorialAuthLayout
      mode="register"
      artworks={REGISTER_ARTWORKS}
      editionLabel="Exhibition No. 02 • Makers & Collectors"
      kicker="Open Studio Membership"
      titleLines={REGISTER_TITLE_LINES}
      subtitle="Join a community where imagination becomes art and every creation has a story."
    >
      <div className="ed-form-header">
        <span className="ed-form-eyebrow">New Membership</span>
        <h2 className="ed-form-title">Create Account</h2>
        <p className="ed-form-desc">
          Begin collecting original handmade works or exhibiting your portfolio.
        </p>
      </div>

      <form className="ed-form" onSubmit={handleSubmit}>
        <div className="ed-field">
          <label className="ed-label" htmlFor="register-name">
            Full Name
          </label>
          <div className="ed-input-wrap">
            <input
              id="register-name"
              className="ed-input"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your full name"
              autoComplete="name"
              required
            />
            <span className="ed-input-bar" aria-hidden="true" />
          </div>
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="register-email">
            Email Address
          </label>
          <div className="ed-input-wrap">
            <input
              id="register-email"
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
          <label className="ed-label" htmlFor="register-password">
            Password
          </label>
          <div className="ed-input-wrap">
            <input
              id="register-password"
              className="ed-input"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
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

        <div className="ed-field">
          <label className="ed-label" htmlFor="register-confirm-password">
            Confirm Password
          </label>
          <div className="ed-input-wrap">
            <input
              id="register-confirm-password"
              className="ed-input"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              className="ed-eye-btn"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <span className="ed-input-bar" aria-hidden="true" />
          </div>
        </div>

        <div className="ed-field">
          <span className="ed-label">Account Type</span>
          <div className="ed-role-tabs" role="radiogroup" aria-label="Account Type">
            <button
              type="button"
              role="radio"
              aria-checked={accountType === "customer"}
              className={`ed-role-tab ${accountType === "customer" ? "is-active" : ""}`}
              onClick={() => setAccountType("customer")}
            >
              {accountType === "customer" && (
                <motion.span
                  layoutId="edRolePill"
                  className="ed-role-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
              <User size={14} />
              Customer
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={accountType === "artist"}
              className={`ed-role-tab ${accountType === "artist" ? "is-active" : ""}`}
              onClick={() => setAccountType("artist")}
            >
              {accountType === "artist" && (
                <motion.span
                  layoutId="edRolePill"
                  className="ed-role-pill is-artist"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
              <Palette size={14} />
              Artist
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={accountType}
              className={`ed-role-note ${accountType === "artist" ? "is-artist" : ""}`}
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 3 }}
              transition={{ duration: 0.2 }}
            >
              {accountType === "artist"
                ? "Exhibit original collections, share your creative process, and accept custom commissions."
                : "Discover one-of-a-kind handmade works and commission bespoke pieces directly from artists."}
            </motion.p>
          </AnimatePresence>
        </div>

        <label className="ed-checkbox-label">
          <input
            type="checkbox"
            className="ed-checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
          />
          I agree to the Terms and Conditions
        </label>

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

        <AnimatePresence>
          {success && (
            <motion.div
              role="status"
              className="ed-alert ed-alert-success"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          className="ed-submit-btn"
          disabled={loading}
          whileTap={loading ? undefined : { scale: 0.99 }}
        >
          <span>{loading ? "Creating Account..." : "Create Account"}</span>
          {loading ? <Loader2 size={16} className="ed-spin" /> : <ArrowRight size={16} />}
        </motion.button>
      </form>

      <div style={{ marginTop: "1.25rem", fontSize: "0.86rem", color: "var(--ed-ink-muted)" }}>
        Already a member?{" "}
        <Link className="ed-switch-link" to="/login">
          Sign in
          <ArrowRight size={13} />
        </Link>
      </div>
    </EditorialAuthLayout>
  );
};

export default Register;
