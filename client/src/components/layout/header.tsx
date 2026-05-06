// src/components/layout/header.tsx
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Building, LogOut, Menu, X, ShoppingCart, History } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";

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

type CartItem = {
  id: string;
  employeeId: string;
  productId: string;
  quantity: number;
};

export function Header() {
  const { employee, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();

  const { data: branding } = useQuery<Branding>({
    queryKey: ["/api/admin/branding"],
  });

  const { data: cartItems = [] } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
    enabled: !!employee,
  });

  const cartItemCount = useMemo(() => cartItems.length, [cartItems]);

  const companyName = branding?.companyName || "TechCorp";
  const primary = branding?.primaryColor || "#1e40af";
  const logoUrl = branding?.logoUrl || null;

  const navLinks = [
    { id: "brand-store", label: "Brand Store", path: "/dashboard" },
    { id: "special-occasions", label: "Special Occasions", path: "/special-occasions" },
   

  ];

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <header className="bg-[#002b49]/60 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Navigation */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3" data-testid="logo">
              <Link to="/home" className="cursor-pointer">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Company logo"
                    className="w-40 h-auto object-contain rounded"
                  />
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-white text-xl md:text-2xl font-bold tracking-tight">Cohn<span className="font-normal">Reznick</span></span>
                    <div className="h-6 w-6 rounded-full border-[2.5px] border-[#f57b20] flex items-center justify-center transform -rotate-45 ml-1">
                      <div className="w-full h-[2.5px] bg-[#f57b20]" />
                    </div>
                  </div>
                )}
              </Link>
            </div>
            <nav className="hidden md:flex items-center space-x-4">
              {navLinks.map((link) => (
                <Button
                  key={link.id}
                  variant="ghost"
                  className="text-white/80 hover:text-white hover:bg-white/10"
                  onClick={() => setLocation(link.path)}
                >
                  {link.label}
                </Button>
              ))}
            </nav>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Button
                variant="ghost"
                onClick={() => setLocation("/cart")}
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge
                    className="absolute -top-2 -right-2 bg-red-500 text-white"
                    style={{
                      minWidth: "1.5rem",
                      height: "1.5rem",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem"
                    }}
                  >
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              onClick={() => setLocation("/my-orders")}
              className="text-white/80 hover:text-white hover:bg-white/10"
            >
              <History className="h-5 w-5" />
            </Button>

            <div className="hidden sm:block text-right">
              <p className="font-medium text-white" data-testid="text-user-name">
                {employee?.firstName} {employee?.lastName}
              </p>
              <p className="text-sm text-white/70" data-testid="text-employee-id">
                {employee?.employeeId}
              </p>
              <p className="text-sm text-white/70">
                Points: {employee?.points ?? 0}
              </p>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white/80 hover:text-white hover:bg-white/10"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#002b49]/95 backdrop-blur-xl">
          <nav className="p-4 space-y-4">
            {navLinks.map((link) => (
              <Button
                key={link.id}
                variant="ghost"
                className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
                onClick={() => {
                  setLocation(link.path);
                  setIsMobileMenuOpen(false);
                }}
              >
                {link.label}
              </Button>
            ))}
            <div className="px-4 py-3 border-b border-white/10">
              <p className="font-medium text-white">
                {employee?.firstName} {employee?.lastName}
              </p>
              <p className="text-sm text-white/70">{employee?.employeeId}</p>
              <p className="text-sm text-white/70">Points: {employee?.points ?? 0}</p>
            </div>

            <Button
              variant="ghost"
              className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
              onClick={() => {
                setLocation("/cart");
                setIsMobileMenuOpen(false);
              }}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Cart {cartItemCount > 0 && `(${cartItemCount})`}
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
              onClick={() => {
                setLocation("/my-orders");
                setIsMobileMenuOpen(false);
              }}
            >
              <History className="mr-2 h-4 w-4" />
              My Orders
            </Button>

            <Button
              variant="destructive"
              className="w-full justify-start"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}