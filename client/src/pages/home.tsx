// src/pages/home.tsx
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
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

export default function Home() {
  const [, setLocation] = useLocation();
  const [hoveredOption, setHoveredOption] = useState<string | null>(null);

  const { data: branding } = useQuery<Branding>({
    queryKey: ["/api/admin/branding"],
  });

  // CohnReznick-like defaults (fallbacks)
  const companyName = branding?.companyName || "CohnReznick";
  const primary = branding?.primaryColor || "#003a70"; // Dark Blue
  const accent = branding?.accentColor || "#f57b20"; // Orange

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--brand-primary", primary);
    root.style.setProperty("--brand-accent", accent);
  }, [primary, accent]);

  const options = [
    {
      id: "brand-store",
      title: "Brand Store",
      description: "Explore our exclusive brand collection",
      path: "/dashboard",
    },
    {
      id: "special-occasions",
      title: "Special Occasions",
      description: "Gifts for memorable moments",
      path: "/special-occasions",
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-black flex flex-col">
      {/* Background Image with dark mask */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${bg1})` }}
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 flex items-center justify-center p-8 lg:p-16 z-10">
          <div className="w-full max-w-4xl">
            {/* Main Title */}
            <div className="text-center mb-16">
              <h1 className="text-5xl md:text-6xl font-semibold mb-3 text-white">
                {companyName}
                <span
                  className="block text-3xl md:text-4xl font-light mt-2 text-white/90"
                >
                  Gifting
                </span>
              </h1>
              <p className="text-sm tracking-widest uppercase font-medium text-white/70">
                Modern • Secure • Enterprise
              </p>
            </div>

            {/* Options Navigation */}
            <div className="relative flex flex-col sm:flex-row items-center justify-center gap-12 my-16 z-20">
              {/* Background Decorative Glow */}
              <div className="absolute inset-0 flex items-center justify-center -z-10">
                <div
                  className="w-full max-w-2xl h-64 rounded-full blur-[100px]"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(0,124,191,0.15) 0%, transparent 70%)",
                  }}
                />
              </div>

              {options.map((option) => {
                const isActive = hoveredOption === option.id;
                const isDimmed = hoveredOption && hoveredOption !== option.id;

                return (
                  <div
                    key={option.id}
                    className="relative transition-all duration-500 ease-out"
                    style={{
                      opacity: isDimmed ? 0.6 : 1,
                      transform: isActive ? "scale(1.05) translateY(-5px)" : "scale(1)",
                    }}
                    onMouseEnter={() => setHoveredOption(option.id)}
                    onMouseLeave={() => setHoveredOption(null)}
                  >
                    <Button
                      className="w-64 h-64 rounded-3xl transition-all duration-300 flex flex-col items-center justify-center p-8 group"
                      onClick={() => setLocation(option.path)}
                      style={{
                        border: isActive ? `2px solid ${accent}` : "1px solid rgba(255,255,255,0.2)",
                        background: isActive
                          ? `linear-gradient(135deg, rgba(255,255,255,0.15), ${accent}33)`
                          : "rgba(255,255,255,0.05)",
                        backdropFilter: "blur(20px)",
                        boxShadow: isActive
                          ? `0 25px 60px rgba(0,0,0,0.3), 0 0 40px ${accent}33`
                          : "0 15px 40px rgba(0,0,0,0.2)",
                      }}
                    >
                      <div className="text-center space-y-4 w-full">
                        <h3 className="text-2xl font-bold leading-tight line-clamp-2 break-words text-white">
                          {option.title}
                        </h3>
                        <p className="text-sm leading-relaxed line-clamp-3 break-words font-medium text-white/80">
                          {option.description}
                        </p>

                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mt-6 transition-all duration-300"
                            style={{
                              backgroundColor: isActive ? accent : "rgba(255,255,255,0.1)",
                              boxShadow: isActive ? `0 0 20px ${accent}55` : "none",
                            }}
                          >
                          <ArrowRight
                            className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                            style={{
                              color: isActive ? "#FFFFFF" : accent,
                            }}
                          />
                        </div>
                      </div>
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
