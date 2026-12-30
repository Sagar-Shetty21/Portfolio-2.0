"use client";
import { useScroll } from "framer-motion";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import MobileNavbar from "@/components/mobileNavbar";
import HomeSection from "@/components/home";
import AboutSection from "@/components/about";
import PortfolioSection from "@/components/portfolio";
import LoadingScreen from "@/components/loadingScreen";
import Image from "next/image";

export default function Home() {
    const [isLoading, setIsLoading] = useState(true);
    const [activePage, setActivePage] = useState<
        "home" | "about" | "portfolio"
    >("home");
    const [isFullScreen, setIsFullScreen] = useState(false);
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isLoading) {
            document.body.style.overflow = "hidden"; // Disable scroll
        } else {
            document.body.style.overflow = ""; // Restore scroll
        }

        // Clean up on unmount
        return () => {
            document.body.style.overflow = "";
        };
    }, [isLoading]);

    useEffect(() => {
        const handleLoad = () => {
            // Add a small delay to ensure smooth transition
            setTimeout(() => {
                setIsLoading(false);
            }, 500);
        };

        // Check if page is already loaded
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Wait for all resources (images, CSS, JS) to load
            window.addEventListener("load", handleLoad);
        }

        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    useEffect(() => {
        // Reset scroll position to top on page load/reload
        window.scrollTo(0, 0);

        // ensure the active page is set to home
        setActivePage("home");
    }, []);

    // Memoize fullscreen toggle to prevent recreating on every render
    const toggleFullScreen = useCallback(async () => {
        const element = document.documentElement;
        try {
            if (!document.fullscreenElement) {
                await element.requestFullscreen();
                element.style.overflow = "auto";
                setIsFullScreen(true);
            } else {
                await document.exitFullscreen();
                element.style.overflow = "";
                setIsFullScreen(false);
            }
        } catch (error) {
            console.warn("Fullscreen operation failed:", error);
        }
    }, []);

    const { scrollYProgress } = useScroll({
        target: container,
        offset: ["start start", "end end"],
    });

    // Throttle scroll updates to reduce computation
    useEffect(() => {
        let ticking = false;
        const viewHeight = window.innerHeight;

        const updateActivePage = (progress: number) => {
            if (!ticking && container.current) {
                requestAnimationFrame(() => {
                    const scrollPosition =
                        progress *
                        (container.current!.scrollHeight - viewHeight);

                    let newActivePage: "home" | "about" | "portfolio";
                    if (scrollPosition < viewHeight * 0.5) {
                        newActivePage = "home";
                    } else if (scrollPosition < viewHeight * 1.5) {
                        newActivePage = "about";
                    } else {
                        newActivePage = "portfolio";
                    }

                    // Only update if the page actually changed
                    setActivePage((prev) =>
                        prev !== newActivePage ? newActivePage : prev
                    );
                    ticking = false;
                });
                ticking = true;
            }
        };

        const unsubscribe = scrollYProgress.onChange(updateActivePage);
        return () => unsubscribe();
    }, [scrollYProgress]);

    // Memoize scroll function to prevent recreation
    const scrollToSection = useCallback(
        (target: "home" | "about" | "portfolio") => {
            setActivePage(target);

            let targetOffset = 0;
            const vh = window.innerHeight;

            switch (target) {
                case "home":
                    targetOffset = 0;
                    break;
                case "about":
                    targetOffset = vh;
                    break;
                case "portfolio":
                    targetOffset = vh * 2;
                    break;
            }

            window.scrollTo({
                top: targetOffset,
                behavior: "smooth",
            });
        },
        []
    );

    // Memoize social links to prevent recreation
    const socialLinks = useMemo(
        () => [
            {
                href: "https://linkedin.com/in/sagarshetty21",
                alt: "linkedin",
                src: "/assets/linkedin.png",
            },
            {
                href: "https://github.com/Sagar-Shetty21",
                alt: "github",
                src: "/assets/github.png",
            },
            {
                href: "mailto:dev.sagarshetty@gmail.com",
                alt: "email",
                src: "/assets/email.png",
            },
        ],
        []
    );

    return (
        <div
            ref={container}
            className="h-[300vh] relative text-slate-200 overflow-x-clip"
        >
            {isLoading && <LoadingScreen />}
            {/* Social Links Sidebar - Desktop */}
            <div className="hidden fixed left-5 xl:left-8 bottom-0 lg:flex flex-col gap-4 items-center z-40">
                {socialLinks.map((link) => (
                    <a
                        key={link.alt}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transform transition-transform duration-200 hover:scale-125"
                    >
                        <Image
                            alt={link.alt}
                            src={link.src}
                            className="h-6 w-6 opacity-80 hover:opacity-100 transition-opacity"
                            width={24}
                            height={24}
                            loading="lazy"
                        />
                    </a>
                ))}
                <div className="w-0.5 h-24 xl:h-32 bg-white/70 rounded-full"></div>
            </div>

            {/* Email Sidebar - Desktop */}
            <a
                href="mailto:dev.sagarshetty@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden fixed right-5 xl:right-8 bottom-0 lg:flex flex-col gap-4 items-center hover:text-cyan-400 transition-colors duration-200 cursor-pointer z-40"
            >
                <span className="[writing-mode:vertical-rl] text-xs tracking-widest text-slate-300 hover:text-cyan-400 transition-colors whitespace-nowrap">
                    dev.sagarshetty@gmail.com
                </span>
                <div className="w-0.5 h-24 xl:h-32 bg-white/70 rounded-full"></div>
            </a>

            {/* Header */}
            <header className="px-4 sm:px-6 md:px-10 lg:px-20 xl:px-28 h-16 md:h-20 flex items-center justify-between gap-4 fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-[#0b1120]/40 md:bg-[#0b1120]/25 border-b border-white/5">
                <button
                    onClick={() => scrollToSection("home")}
                    className="font-bold text-lg sm:text-xl md:text-2xl whitespace-nowrap shrink-0 cursor-pointer"
                    aria-label="Scroll to top"
                >
                    <span>{"<"}</span>
                    <span className="text-[#f13c58]">{"Sagar"}</span>
                    <span>{"/>"}</span>
                </button>

                <nav className="flex text-sm md:text-base lg:text-lg items-center gap-4 md:gap-8 lg:gap-12 font-semibold">
                    <button
                        onClick={() => scrollToSection("home")}
                        className={`hidden md:block cursor-pointer whitespace-nowrap transition-colors hover:text-[#f13c58] ${
                            activePage === "home" ? "text-[#f13c58]" : ""
                        }`}
                        aria-label="Navigate to Home section"
                    >
                        Home
                    </button>
                    <button
                        onClick={() => scrollToSection("about")}
                        className={`hidden md:block cursor-pointer whitespace-nowrap transition-colors hover:text-[#f13c58] ${
                            activePage === "about" ? "text-[#f13c58]" : ""
                        }`}
                        aria-label="Navigate to About section"
                    >
                        About
                    </button>
                    <button
                        onClick={() => scrollToSection("portfolio")}
                        className={`hidden md:block cursor-pointer whitespace-nowrap transition-colors hover:text-[#f13c58] ${
                            activePage === "portfolio" ? "text-[#f13c58]" : ""
                        }`}
                        aria-label="Navigate to Portfolio section"
                    >
                        Portfolio
                    </button>
                    <a
                        href="mailto:dev.sagarshetty@gmail.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center whitespace-nowrap shrink-0 px-3.5 sm:px-5 py-1.5 border-2 border-white/70 rounded-md text-sm md:text-base bg-[#536c89] transition-colors hover:bg-[#455a73] active:bg-[#3d4f63]"
                    >
                        Let&apos;s Talk
                    </a>
                </nav>
            </header>

            <MobileNavbar
                activePage={activePage}
                scrollToSection={scrollToSection}
            />

            {/* Fullscreen Toggle - Mobile */}
            <button
                onClick={toggleFullScreen}
                className="fixed bottom-4 right-3 sm:right-4 md:hidden p-2.5 bg-[#040f16]/90 border border-white/10 shadow-lg active:bg-gray-700 rounded-full transition-colors z-50 touch-manipulation"
                aria-label={
                    isFullScreen ? "Exit fullscreen" : "Enter fullscreen"
                }
            >
                <Image
                    src={
                        isFullScreen
                            ? "/assets/expand.png"
                            : "/assets/collapse.png"
                    }
                    className="h-5 w-5 invert-[50%]"
                    alt=""
                    loading="lazy"
                    height={52}
                    width={52}
                />
            </button>

            {/* Main Sections */}
            <HomeSection scrollYProgress={scrollYProgress} />
            <AboutSection scrollYProgress={scrollYProgress} />
            <PortfolioSection scrollYProgress={scrollYProgress} />
        </div>
    );
}
