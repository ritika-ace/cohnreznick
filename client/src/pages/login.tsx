import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { OTPVerificationModal } from "@/components/auth/otp-verification-modal";
import { ArrowRight, CheckCircle, XCircle, Loader2, Shield, Building } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
// import virtusaBg2 from "@assets/hero_bg.jpg"; // Removed as we are using a CSS-based background
import bg1 from "../../../attached_assets/bg_2.png";

type Branding = {
  id: string;
  logoUrl: string | null;
  companyName: string;
  primaryColor: string;
  accentColor: string;
  bannerUrl: string | null;
  bannerText: string | null;
  updatedAt: string;
};

interface DomainCheckResult {
  isWhitelisted: boolean;
  domain: {
    domain: string;
    autoCreateUser: boolean;
    defaultPoints: number;
    canLoginWithoutEmployeeId: boolean;
  } | null;
}

interface LookupResponse {
  firstName: string | null;
  lastName: string | null;
  exists: boolean;
  domainWhitelisted?: boolean;
  autoCreate?: boolean;
  defaultPoints?: number;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [fetchedName, setFetchedName] = useState<LookupResponse | null>(null);
  const [isFetchingName, setIsFetchingName] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [prefill, setPrefill] = useState<{ firstName: string; lastName: string } | null>(null);
  const [domainStatus, setDomainStatus] = useState<{
    isWhitelisted: boolean;
    domain: any;
    isLoading: boolean;
    checked: boolean;
  }>({
    isWhitelisted: false,
    domain: null,
    isLoading: false,
    checked: false,
  });

  const { toast } = useToast();
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const { data: branding } = useQuery<Branding>({ queryKey: ["/api/admin/branding"] });

  // CohnReznick-like defaults
  const primary = branding?.primaryColor || "#003a70"; // Dark Blue
  const accent = branding?.accentColor || "#f57b20"; // Orange
  const company = branding?.companyName || "CohnReznick";
  const logoUrl = branding?.logoUrl || null;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--brand-primary", primary);
    root.style.setProperty("--brand-accent", accent);
  }, [primary, accent]);

  // Check domain when email changes
  useEffect(() => {
    const checkDomain = async () => {
      const emailDomain = email.split("@")[1];
      if (!emailDomain) {
        setDomainStatus({ isWhitelisted: false, domain: null, isLoading: false, checked: false });
        return;
      }

      setDomainStatus((prev) => ({ ...prev, isLoading: true }));

      try {
        const response = await fetch(`/api/auth/check-domain/${emailDomain}`);
        if (response.ok) {
          const data: DomainCheckResult = await response.json();
          setDomainStatus({
            isWhitelisted: data.isWhitelisted,
            domain: data.domain,
            isLoading: false,
            checked: true,
          });
        } else {
          setDomainStatus({ isWhitelisted: false, domain: null, isLoading: false, checked: true });
        }
      } catch {
        setDomainStatus({ isWhitelisted: false, domain: null, isLoading: false, checked: true });
      }
    };

    const debounce = setTimeout(checkDomain, 500);
    return () => clearTimeout(debounce);
  }, [email]);

  const sendOtpMutation = useMutation({
    mutationFn: async (data: { email: string }) => {
      const res = await apiRequest("POST", "/api/auth/send-otp", data);
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: (data) => {
      setPrefill(
        fetchedName
          ? { firstName: fetchedName.firstName || "", lastName: fetchedName.lastName || "" }
          : { firstName: "", lastName: "" }
      );
      setShowConfirmModal(false);
      setShowVerificationModal(true);
      toast({
        title: "OTP sent",
        description: data.message || "Please check your email",
        variant: "default",
      });
    },
    onError: (err: any) => {
      let message = "Failed to send OTP";
      try {
        const json = JSON.parse(String(err.message).split(": ").slice(1).join(": "));
        message = json?.message || message;
      } catch { }
      toast({ title: "Error", description: message, variant: "destructive" });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: { email: string; code: string; firstName: string; lastName: string }) => {
      const res = await apiRequest("POST", "/api/auth/verify-otp", data);
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: (data) => {
      login(data.token, data.employee, data.expiresAt);
      toast({ title: "Login Successful", description: `Welcome, ${data.employee.firstName}!` });
      setShowVerificationModal(false);
      setLocation("/home");
    },
    onError: (err: any) => {
      let message = "Verification failed";
      let remaining: number | undefined;
      let isLocked: boolean | undefined;
      try {
        const json = JSON.parse(String(err.message).split(": ").slice(1).join(": "));
        message = json?.message || message;
        remaining = json?.remainingAttempts;
        isLocked = json?.isLocked;
      } catch { }

      if (isLocked) {
        toast({ title: "Unsuccessful attempts .. Please contact HR Team !!", variant: "destructive" });
        setShowVerificationModal(false);
        return;
      }
      if (remaining === 1) {
        toast({ title: "One attempt left .. Please enter the correct OTP !!", variant: "destructive" });
        return;
      }
      toast({ title: "Verification Failed", description: message, variant: "destructive" });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      toast({ title: "Error", description: "Please enter a valid email address", variant: "destructive" });
      return;
    }

    if (domainStatus.checked && !domainStatus.isWhitelisted) {
      toast({
        title: "Domain Not Authorized",
        description: "Your email domain is not authorized to access this platform.",
        variant: "destructive",
      });
      return;
    }

    setConfirmEmail(normalizedEmail);
    setFetchedName(null);
    setShowConfirmModal(true);

    setIsFetchingName(true);
    try {
      const res = await fetch(`/api/auth/lookup-by-email?email=${encodeURIComponent(normalizedEmail)}`, {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (res.ok) {
        const data: LookupResponse = await res.json();
        setFetchedName(data);

        if (!data.exists && !data.autoCreate && !data.domainWhitelisted) {
          toast({
            title: "Account Not Found",
            description: "No account exists for this email. Please contact your administrator.",
            variant: "destructive",
          });
          setShowConfirmModal(false);
        }
      } else if (res.status === 404) {
        setFetchedName({ firstName: "", lastName: "", exists: false, domainWhitelisted: false, autoCreate: false });
      } else {
        const msg = await res.text();
        toast({ title: "Lookup failed", description: msg || "Unable to fetch user information.", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Lookup error", description: err?.message || "Unable to fetch user information.", variant: "destructive" });
    } finally {
      setIsFetchingName(false);
    }
  };

  function ConfirmUserModal() {
    const isAutoCreateUser = fetchedName?.autoCreate && !fetchedName?.exists;
    const isExistingUser = fetchedName?.exists;
    const isDomainWhitelisted = fetchedName?.domainWhitelisted || domainStatus.isWhitelisted;

    const canProceed = isFetchingName ? false : isExistingUser ? true : isAutoCreateUser ? true : false;

    return (
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="max-w-md rounded-2xl border border-white/10 bg-[#003a70]/95 text-white backdrop-blur-md shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Confirm Login</DialogTitle>
            <DialogDescription className="text-white/70">Verify your email and account details</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="confirm-email" className="text-white/80">
                Email Address
              </Label>
              <Input id="confirm-email" type="email" value={confirmEmail} readOnly className="bg-white/10 text-white border-white/15" />
            </div>

            {isExistingUser && fetchedName && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-white/80">First Name</Label>
                  <Input value={fetchedName.firstName || ""} readOnly className="bg-white/10 text-white border-white/15" />
                </div>
                <div>
                  <Label className="text-white/80">Last Name</Label>
                  <Input value={fetchedName.lastName || ""} readOnly className="bg-white/10 text-white border-white/15" />
                </div>
              </div>
            )}

            {!isDomainWhitelisted && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                <p className="text-sm text-red-200">
                  <strong>Domain Not Authorized:</strong> Your email domain is not authorized to access this platform.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowConfirmModal(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={() => {
                const finalEmail = confirmEmail.trim().toLowerCase();
                if (!finalEmail || !isValidEmail(finalEmail)) {
                  toast({ title: "Invalid email", description: "Please check the email address.", variant: "destructive" });
                  return;
                }
                if (!canProceed) {
                  toast({ title: "Cannot Proceed", description: "Your account cannot be created or accessed.", variant: "destructive" });
                  return;
                }
                setEmail(finalEmail);
                sendOtpMutation.mutate({ email: finalEmail });
              }}
              disabled={!canProceed || sendOtpMutation.isPending}
              className="rounded-full"
              style={{ backgroundColor: accent, color: "#FFFFFF" }}
            >
              {sendOtpMutation.isPending ? "Sending OTP..." : isAutoCreateUser ? "Create Account & Send OTP" : "Send OTP"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const isEmailValid = email.includes("@") && email.includes(".");
  const emailDomain = email.split("@")[1];
  const canLogin = isEmailValid && (domainStatus.checked ? domainStatus.isWhitelisted : true) && !domainStatus.isLoading;

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Background Image with half glassmorphism */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80"
          style={{ backgroundImage: `url(${bg1})` }}
        />
        {/* Left half dark glassmorphism */}
        <div className="absolute top-0 left-0 w-full lg:w-[55%] h-full bg-[#003a70]/80 backdrop-blur-xl border-r border-white/10" />
      </div>

      {/* Logo */}
      <div className="absolute top-8 left-8 lg:left-16 z-20">
        {logoUrl ? (
          <img src={logoUrl} alt={`${company} Logo`} className="h-10 md:h-12" data-testid="img-carelon-logo" />
        ) : (
          <div className="flex items-center gap-1">
            <span className="text-white text-2xl md:text-3xl font-bold tracking-tight">Cohn<span className="font-normal">Reznick</span></span>
            <div className="h-7 w-7 rounded-full border-[3px] border-[#f57b20] flex items-center justify-center transform -rotate-45 ml-1">
              <div className="w-full h-[3px] bg-[#f57b20]" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative min-h-screen flex items-center p-8 lg:p-24 z-10 lg:justify-start justify-center">
        <div className="w-full max-w-lg lg:ml-12 text-left">
          <h1 className="text-5xl font-semibold mb-3 text-white" data-testid="text-login-title">
            Welcome
          </h1>
          <p className="text-lg md:text-xl mb-10 font-medium text-white/80" data-testid="text-login-subtitle">
            Login to your account
          </p>

          {/* Domain Status Alert */}
          {emailDomain && domainStatus.checked && (
            <div className="mb-6 max-w-md mx-auto">
              <Alert className={`border shadow-sm ${domainStatus.isWhitelisted ? "border-blue-200 bg-white/90" : "border-red-200 bg-red-50"} text-slate-950 backdrop-blur-sm`}>
                <div className="flex items-start gap-2">
                  {domainStatus.isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mt-0.5 text-blue-600" />
                  ) : domainStatus.isWhitelisted ? (
                    <CheckCircle className="h-4 w-4 mt-0.5" style={{ color: "#2563eb" }} />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  )}
                  <AlertDescription className="text-sm text-slate-900 font-medium">
                    {domainStatus.isLoading ? (
                      "Checking domain authorization..."
                    ) : domainStatus.isWhitelisted ? (
                      <div className="space-y-1 text-left">
                        <span className="font-medium text-blue-700">
                          Domain authorized
                        </span>
                        {domainStatus.domain?.autoCreateUser && (
                          <div className="text-xs text-slate-500">
                            New users from @{emailDomain} can auto-register
                            {domainStatus.domain.defaultPoints > 0 && <span> with {domainStatus.domain.defaultPoints} starting points</span>}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1 text-left">
                        <span className="font-medium text-red-600">Domain not authorized</span>
                        <div className="text-xs text-slate-800">
                          @{emailDomain} is not authorized to access this platform.
                        </div>
                      </div>
                    )}
                  </AlertDescription>
                </div>
              </Alert>
            </div>
          )}

          {/* Form card */}
          <div className="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-7">
              <div className="text-left">
                <Label htmlFor="email" className="text-base mb-3 block text-white font-semibold">
                  Email Address*
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-14 bg-white/10 text-white border-white/20 rounded-xl placeholder:text-white/50 focus:bg-white/20 focus:ring-[#f57b20]/50 font-medium"
                  data-testid="input-email"
                />
                {emailDomain && !domainStatus.checked && !domainStatus.isLoading && (
                  <p className="text-xs mt-2 text-white/70 font-medium">Enter a valid company email address</p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full h-14 text-lg rounded-full flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-300"
                data-testid="button-login"
                style={{ backgroundColor: accent, color: "#FFFFFF" }}
                disabled={sendOtpMutation.isPending || domainStatus.isLoading || !canLogin}
              >
                {sendOtpMutation.isPending ? "Sending..." : domainStatus.isLoading ? "Checking..." : "Log in"}
                <ArrowRight className="h-5 w-5" />
              </Button>

              <p className="text-xs text-white/60 font-medium">
                By continuing, you agree to your organization’s access policies.
              </p>
            </form>
          </div>
        </div>
      </div>

      <ConfirmUserModal />

      <OTPVerificationModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        initialFirstName={prefill?.firstName || ""}
        initialLastName={prefill?.lastName || ""}
        isLoading={verifyOtpMutation.isPending}
        onVerify={(payload) => {
          const finalEmail = email.trim().toLowerCase();
          verifyOtpMutation.mutate({
            email: finalEmail,
            code: payload.code,
            firstName: payload.firstName,
            lastName: payload.lastName,
          });
        }}
        onChangeEmail={() => {
          setShowVerificationModal(false);
          setEmail("");
        }}
        primaryColor={primary}
        companyName={company}
        isNewUser={!fetchedName?.exists}
      />
    </div>
  );
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
