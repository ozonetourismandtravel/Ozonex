import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useRouter } from "@tanstack/react-router";
import ozonexlogo from "@/assets/finallogo.jpg";
import { Briefcase, ChevronDown } from "lucide-react";

const mainLinks = [
  { n: "01", label: "Product", href: "/product" },
  { n: "02", label: "Solutions", href: "/solutions" },
  { n: "03", label: "MICE & Events", href: "/mice-events" },
  { n: "04", label: "Pricing", href: "/pricing" },
  { n: "05", label: "Blogs", href: "/blogs" },
  { n: "06", label: "About", href: "/about" },
];

// Sub-links shown in the "Product" dropdown
const productLinks = [
  { label: "Ozonex B2B", href: "/b2b" },
  { label: "Ozonex B2E", href: "/b2e" },
  { label: "Ozonex CBT", href: "/cbt" },
];

const registerLink = {
  label: "Register",
  href: "/register",
  icon: Briefcase,
  bg: "#1B1F4B",
};

const loginLink = {
  label: "Login",
  href: "https://voyager.ozonextravel.ae/login", // default (ozonextravel.ae)
  hrefCom: "https://voyager.ozonextravel.com/login", // used on ozonextravel.com
};

// Pick the login URL that matches the domain the site is opened on
function getLoginHref() {
  if (typeof window !== "undefined" && window.location.hostname.endsWith("ozonextravel.com")) {
    return loginLink.hrefCom;
  }
  return loginLink.href;
}

function HamburgerIcon({ open }: { open: boolean }) {
  const strokeColor = "#3E2723"; // dark brown
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      {open ? (
        <>
          <line
            x1="4"
            y1="4"
            x2="16"
            y2="16"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="16"
            y1="4"
            x2="4"
            y2="16"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <line
            x1="3"
            y1="5"
            x2="17"
            y2="5"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="3"
            y1="10"
            x2="17"
            y2="10"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="3"
            y1="15"
            x2="17"
            y2="15"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export function Nav() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [productOpen, setProductOpen] = useState(false); // desktop dropdown
  const [productExpanded, setProductExpanded] = useState(false); // mobile accordion
  const [loginHref, setLoginHref] = useState(loginLink.href);

  useEffect(() => {
    setLoginHref(getLoginHref());
  }, []);

  const overlayRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const productMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) setOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!overlayRef.current) return;
    if (open) {
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.3, pointerEvents: "all" });
      if (linksRef.current) {
        gsap.fromTo(
          Array.from(linksRef.current.children),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, stagger: 0.05, duration: 0.4 },
        );
      }
    } else {
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.25, pointerEvents: "none" });
    }
  }, [open]);

  useEffect(() => {
    if (!productOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (productMenuRef.current && !productMenuRef.current.contains(e.target as Node)) {
        setProductOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [productOpen]);

  const navigate = (href: string) => {
    setOpen(false);
    setProductOpen(false);
    setProductExpanded(false);
    router.navigate({ to: href });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all"
        style={{
          background: "#F7F1E8",
          backdropFilter: "blur(18px)",
          borderBottom: scrolled ? "1px solid rgba(0,0,0,.08)" : "1px solid rgba(0,0,0,.04)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            margin: 0,
            padding: isMobile ? "10px 10px" : "16px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Logo */}
          <button
            onClick={() => navigate("/")}
            style={{ background: "none", border: 0, cursor: "pointer" }}
          >
            <img src={ozonexlogo} alt="Ozonex" style={{ height: isMobile ? 25 : 40 }} />
          </button>

          {/* Desktop nav links — hidden on mobile */}
          {!isMobile && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                alignItems: "center",
                gap: 28,
              }}
            >
              {mainLinks.map((item) => {
                if (item.label === "Product") {
                  return (
                    <div key={item.href} ref={productMenuRef} style={{ position: "relative" }}>
                      <button
                        onClick={() => setProductOpen((v) => !v)}
                        aria-haspopup="true"
                        aria-expanded={productOpen}
                        style={{
                          background: "transparent",
                          border: 0,
                          cursor: "pointer",
                          color: "black",
                          fontSize: 12,
                          fontWeight: 500,
                          textTransform: "uppercase",
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        {item.label}
                        <ChevronDown
                          size={12}
                          strokeWidth={2}
                          style={{
                            transition: "transform 0.15s ease",
                            transform: productOpen ? "rotate(180deg)" : "rotate(0deg)",
                          }}
                        />
                      </button>

                      {productOpen && (
                        <div
                          style={{
                            position: "absolute",
                            top: "calc(100% + 14px)",
                            left: "50%",
                            transform: "translateX(-50%)",
                            background: "#fff",
                            borderRadius: 14,
                            border: "1px solid rgba(0,0,0,.08)",
                            boxShadow: "0 18px 40px -18px rgba(0,0,0,.35)",
                            overflow: "hidden",
                            minWidth: 180,
                          }}
                        >
                          {productLinks.map((p) => (
                            <a
                              key={p.href}
                              href={p.href}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(p.href);
                              }}
                              style={{
                                textDecoration: "none",
                                display: "flex",
                                width: "100%",
                                alignItems: "center",
                                padding: "12px 16px",
                                fontSize: 13,
                                fontWeight: 500,
                                color: "#1B1F4B",
                                background: "transparent",
                                border: 0,
                                textAlign: "left",
                                cursor: "pointer",
                                textTransform: "none",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.background = "rgba(27,31,75,.06)")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.background = "transparent")
                              }
                            >
                              {p.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.href);
                    }}
                    style={{
                      textDecoration: "none",
                      display: "inline-block",
                      background: "transparent",
                      border: 0,
                      cursor: "pointer",
                      color: "black",
                      fontSize: 12,
                      fontWeight: 500,
                      textTransform: "uppercase",
                    }}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          )}

          {/* Right side */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Login button */}
            {!isMobile && (
              <a
                href={loginHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "transparent",
                  color: registerLink.bg,
                  border: `1px solid ${registerLink.bg}`,
                  borderRadius: 999,
                  padding: "9px 20px",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  textDecoration: "none",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(27,31,75,.06)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                {loginLink.label}
              </a>
            )}

            {/* Standalone Register button */}
            {!isMobile && (
              <a
                href={registerLink.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  background: registerLink.bg,
                  color: "#fff",
                  border: 0,
                  borderRadius: 999,
                  padding: "10px 20px",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  textDecoration: "none",
                  transition: "filter 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
              >
                <registerLink.icon size={16} strokeWidth={2} />
                {registerLink.label}
              </a>
            )}

            {isMobile && (
              <button
                onClick={() => setOpen(!open)}
                aria-label={open ? "Close menu" : "Open menu"}
                style={{
                  width: 44,
                  height: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: open ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.06)",
                  border: "1px solid rgba(255,255,255,.12)",
                  borderRadius: 999,
                  cursor: "pointer",
                  backdropFilter: "blur(12px)",
                }}
              >
                <HamburgerIcon open={open} />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile overlay menu */}
      <div
        ref={overlayRef}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(14,12,10,.98)",
          zIndex: 45,
          opacity: 0,
          pointerEvents: "none",
          padding: "90px 24px 40px",
          overflowY: "auto",
        }}
      >
        <div
          ref={linksRef}
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 420,
            margin: "0 auto",
            gap: 12,
          }}
        >
          {mainLinks.map((item) => {
            if (item.label === "Product") {
              return (
                <div key={item.href}>
                  <button
                    onClick={() => setProductExpanded((v) => !v)}
                    style={{
                      width: "100%",
                      background: "transparent",
                      border: 0,
                      color: "#fff",
                      fontSize: 24,
                      textAlign: "left",
                      padding: "14px 0",
                      borderBottom: "1px solid rgba(255,255,255,.08)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    {item.label}
                    <ChevronDown
                      size={20}
                      strokeWidth={2}
                      style={{
                        transition: "transform 0.2s ease",
                        transform: productExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    />
                  </button>

                  {productExpanded && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        padding: "8px 0 8px 16px",
                      }}
                    >
                      {productLinks.map((p) => (
                        <a
                          key={p.href}
                          href={p.href}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(p.href);
                          }}
                          style={{
                            textDecoration: "none",
                            background: "transparent",
                            border: 0,
                            color: "rgba(255,255,255,.75)",
                            fontSize: 16,
                            textAlign: "left",
                            padding: "10px 0",
                            cursor: "pointer",
                          }}
                        >
                          {p.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.href);
                }}
                style={{
                  textDecoration: "none",
                  display: "block",
                  background: "transparent",
                  border: 0,
                  color: "#fff",
                  fontSize: 24,
                  textAlign: "left",
                  padding: "14px 0",
                  borderBottom: "1px solid rgba(255,255,255,.08)",
                  cursor: "pointer",
                }}
              >
                {item.label}
              </a>
            );
          })}

          <a
            href={loginHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 24,
              background: "transparent",
              color: "#fff",
              border: "1px solid rgba(255,255,255,.35)",
              borderRadius: 999,
              padding: "12px 14px",
              fontSize: 14,
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            {loginLink.label}
          </a>

          <a
            href={registerLink.href}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              marginTop: 8,
              background: registerLink.bg,
              color: "#fff",
              border: 0,
              borderRadius: 999,
              padding: "12px 14px",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
              textDecoration: "none",
            }}
          >
            <registerLink.icon size={17} strokeWidth={2} />
            {registerLink.label}
          </a>
        </div>
      </div>
    </>
  );
}
