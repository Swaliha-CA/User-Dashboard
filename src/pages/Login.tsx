import { Navigate, useNavigate } from "react-router-dom";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, GraduationCap, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Button, Input, Label } from "@/components/ui/Primitives";
import { authService } from "@/services/authService";

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const validate = (): string | null => {
    if (!identifier.trim()) return "Enter your college email or ID.";
    if (password.length < 4) return "Enter your password.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await login({ identifier, password, rememberMe: remember });
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const hints = authService.getDemoHints();

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-sidebar text-sidebar-foreground p-12 relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-accent-foreground" />
          </div>
          <div>
            <p className="font-display font-semibold">Campus Canteen</p>
            <p className="text-xs text-sidebar-foreground/60">
              Student & Faculty Portal
            </p>
          </div>
        </div>
        <div className="relative z-10 space-y-4 max-w-md">
          <h2 className="text-3xl font-display font-semibold leading-tight">
            Skip the queue.
            <br />
            Pick up your meal on time.
          </h2>
          <p className="text-sm text-sidebar-foreground/70 leading-relaxed">
            Browse the day's vegetarian menu, place your order, and collect it
            from the counter when it's ready. Designed for students and faculty
            across the campus.
          </p>
          <ul className="text-sm text-sidebar-foreground/80 space-y-2 pt-2">
            <li className="flex gap-2">
              <span className="text-accent">•</span> Live order status updates
            </li>
            <li className="flex gap-2">
              <span className="text-accent">•</span> UPI &amp; Cash at counter
            </li>
            <li className="flex gap-2">
              <span className="text-accent">•</span> Order history &amp; receipts
            </li>
          </ul>
        </div>
        <p className="relative z-10 text-xs text-sidebar-foreground/50">
          © {new Date().getFullYear()} Campus Canteen Services
        </p>
        <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute top-20 -left-10 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display font-semibold">Campus Canteen</p>
              <p className="text-xs text-muted-foreground">Student Portal</p>
            </div>
          </div>

          {!forgotOpen ? (
            <>
              <h1 className="text-2xl font-display font-semibold text-foreground">
                Sign in to your account
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Use your college email or admission / employee ID.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                <div>
                  <Label htmlFor="identifier">College Email or ID</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="identifier"
                      autoComplete="username"
                      placeholder="you@college.edu or CS21B1042"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPwd ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPwd ? "Hide password" : "Show password"}
                    >
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-input accent-primary"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                  >
                    {error}
                  </div>
                )}

                <Button type="submit" disabled={submitting} className="w-full" size="lg">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {submitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>

              <div className="mt-8 rounded-lg border border-border bg-muted/40 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Demo accounts
                </p>
                <div className="mt-2 space-y-1.5">
                  {hints.map((h) => (
                    <button
                      key={h.identifier}
                      type="button"
                      onClick={() => {
                        setIdentifier(h.identifier);
                        setPassword(h.password);
                      }}
                      className="block w-full text-left text-xs text-foreground/80 hover:text-foreground"
                    >
                      <span className="capitalize font-medium">{h.role}:</span>{" "}
                      <span className="font-mono">{h.identifier}</span>
                      {" · "}
                      <span className="font-mono">{h.password}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <ForgotPasswordForm onBack={() => setForgotOpen(false)} />
          )}
        </div>
      </div>
    </div>
  );
}

function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      toast.success("Reset link sent", {
        description: "If the email is registered, you'll receive instructions shortly.",
      });
      onBack();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-semibold text-foreground">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter your college email and we'll send you a reset link.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <Label htmlFor="rp-email">College Email</Label>
          <Input
            id="rp-email"
            type="email"
            placeholder="you@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? "Sending..." : "Send reset link"}
          </Button>
          <Button variant="outline" type="button" onClick={onBack}>
            Back
          </Button>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
