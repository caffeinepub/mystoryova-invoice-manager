import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { BookOpen, Eye, EyeOff, Lock, User } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    if (username === "admin" && password === "mystoryova2024") {
      localStorage.setItem("mystoryova_auth", "true");
      navigate({ to: "/" });
    } else {
      setError("Invalid credentials. Please try again.");
    }
    setIsLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.108 0.031 247) 0%, oklch(0.149 0.042 245) 100%)",
      }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-5"
          style={{ background: "oklch(0.726 0.153 82)" }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-5"
          style={{ background: "oklch(0.726 0.153 82)" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div
          className="rounded-2xl p-8 shadow-2xl"
          style={{
            background: "oklch(0.179 0.052 242)",
            border: "1px solid oklch(0.726 0.153 82 / 0.3)",
            boxShadow: "0 0 40px oklch(0.726 0.153 82 / 0.08)",
          }}
        >
          {/* Brand header */}
          <div className="text-center mb-8">
            <div
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{
                background: "oklch(0.726 0.153 82 / 0.15)",
                border: "1px solid oklch(0.726 0.153 82 / 0.3)",
              }}
            >
              <BookOpen
                className="w-8 h-8"
                style={{ color: "oklch(0.726 0.153 82)" }}
              />
            </div>
            <img
              src="/assets/generated/mystoryova-logo-transparent-transparent.dim_400x160.png"
              alt="Mystoryova"
              className="h-14 w-auto mb-1"
            />
            <p className="text-sm" style={{ color: "oklch(0.671 0.038 233)" }}>
              Stories That Stay With You
            </p>
            <div
              className="mt-3 text-xs font-medium tracking-widest uppercase"
              style={{ color: "oklch(0.671 0.038 233)" }}
            >
              Admin Portal
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="text-sm font-medium"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                Username
              </Label>
              <div className="relative">
                <User
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                />
                <Input
                  id="username"
                  data-ocid="login.input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="pl-10"
                  style={{
                    background: "oklch(0.149 0.042 245)",
                    border: "1px solid oklch(0.228 0.054 240)",
                    color: "oklch(0.932 0.016 237)",
                  }}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                Password
              </Label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                />
                <Input
                  id="password"
                  data-ocid="login.input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pl-10 pr-10"
                  style={{
                    background: "oklch(0.149 0.042 245)",
                    border: "1px solid oklch(0.228 0.054 240)",
                    color: "oklch(0.932 0.016 237)",
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 transition-opacity"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                data-ocid="login.error_state"
                className="rounded-lg px-4 py-3 text-sm"
                style={{
                  background: "oklch(0.577 0.245 27.325 / 0.15)",
                  border: "1px solid oklch(0.577 0.245 27.325 / 0.3)",
                  color: "oklch(0.85 0.1 27)",
                }}
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              data-ocid="login.submit_button"
              disabled={isLoading}
              className="w-full font-semibold text-sm h-11 transition-all"
              style={{
                background: isLoading
                  ? "oklch(0.726 0.153 82 / 0.6)"
                  : "oklch(0.726 0.153 82)",
                color: "oklch(0.108 0.031 247)",
                border: "none",
              }}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Authenticating...
                </span>
              ) : (
                "Sign In to Admin Portal"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p
              className="text-xs"
              style={{ color: "oklch(0.671 0.038 233 / 0.6)" }}
            >
              Author: O. Chiddarwar · Mystoryova © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
