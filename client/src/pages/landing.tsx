import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Building } from "lucide-react";
import element5 from "../../../attached_assets/element_5.png";
import bg1 from "../../../attached_assets/bg_1.png";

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

export default function Landing() {
  const [, setLocation] = useLocation();

  const { data: branding } = useQuery<Branding>({
    queryKey: ["/api/admin/branding"],
  });

  // CohnReznick-like defaults if branding not set
  const primary = branding?.primaryColor || "#003a70"; // Dark Blue
  const accent = branding?.accentColor || "#f57b20"; // Orange

  const logoUrl = branding?.logoUrl || null;
  const companyName = branding?.companyName || "CohnReznick";

  return (
    <div className="min-h-screen relative overflow-hidden bg-white">
      {/* Background Image */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${bg1})` }}
      />
      {/* Dark overlay mask */}
      <div className="absolute inset-0 z-0 bg-black/60" />

      {/* Logo */}
      <div className="absolute top-8 left-8 z-20">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={`${companyName} Logo`}
            className="h-10 md:h-12"
            data-testid="img-sun-logo"
          />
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
      <div className="relative min-h-screen flex items-center z-10">
        <div className="max-w-7xl mx-auto px-8 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="max-w-xl">
              <p
                className="text-sm tracking-widest uppercase mb-4 font-semibold text-white/80"
              >
                Enterprise Gifting Platform
              </p>

              <h1
                className="text-5xl lg:text-6xl font-semibold mb-3 leading-tight text-white"
                data-testid="text-landing-title"
              >
                Celebrate
              </h1>

              <h2
                className="text-5xl lg:text-6xl font-semibold mb-6 leading-tight"
                style={{ color: accent }}
                data-testid="text-landing-subtitle"
              >
                Thoughtful Gifting
              </h2>

              <p
                className="text-lg md:text-xl mb-10 font-medium text-white/90"
                data-testid="text-landing-tagline"
              >
                Gifting that articulates joy every time.
              </p>

              <div className="grid grid-cols-2 gap-8 mb-10">
                <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-md shadow-lg">
                  <p className="text-xs mb-2 font-medium text-white/70">
                    For All
                  </p>
                  <p className="text-2xl font-bold" style={{ color: accent }}>
                    Seasons
                  </p>
                </div>
                <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-md shadow-lg">
                  <p className="text-xs mb-2 font-medium text-white/70">
                    For All
                  </p>
                  <p className="text-2xl font-bold" style={{ color: accent }}>
                    Reasons
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full max-w-md h-14 text-lg rounded-full shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-300"
                onClick={() => setLocation("/login")}
                data-testid="button-login-landing"
                style={{
                  backgroundColor: accent,
                  color: "#FFFFFF",
                  border: "none",
                }}
              >
                Login
              </Button>

              <p className="mt-4 text-xs font-medium text-white/60">
                Secure access • OTP verification • Domain controls
              </p>
            </div>

            {/* Illustration Column */}
            <div className="hidden md:block relative">
              <div className="relative z-10 animate-in fade-in slide-in-from-right duration-1000">
                <img
                  src={element5}
                  alt="Gifting Illustration"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_50px_rgba(59,130,246,0.2)] transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              {/* Decorative Glow behind the image */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#007cbf]/10 blur-[120px] rounded-full -z-10" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
