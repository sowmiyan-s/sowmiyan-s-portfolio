import React, { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import SiteLayout from "@/components/layout/SiteLayout";
import PageTransition from "@/components/layout/PageTransition";
import UnifiedLoader from "@/components/common/UnifiedLoader";

// Lazy-loaded pages for high performance and fast initial load
const Home = lazy(() => import("./pages/Home.tsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.tsx"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage.tsx"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage.tsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.tsx"));
const BlogDetailPage = lazy(() => import("./pages/BlogDetailPage.tsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.tsx"));
const Admin = lazy(() => import("./pages/Admin.tsx"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

const queryClient = new QueryClient();

const PageLoader = () => null;

const AnimatedRoutes = () => {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait" initial={false}>
            <Suspense fallback={<PageLoader />}>
                <Routes location={location} key={location.pathname}>
                    <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                    <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
                    <Route path="/achievements" element={<PageTransition><AchievementsPage /></PageTransition>} />
                    <Route path="/projects" element={<PageTransition><ProjectsPage /></PageTransition>} />
                    <Route path="/blog" element={<PageTransition><BlogPage /></PageTransition>} />
                    <Route path="/blog/:slug" element={<PageTransition><BlogDetailPage /></PageTransition>} />
                    <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
                    <Route path="/admin" element={<PageTransition><Admin /></PageTransition>} />
                    <Route path="/project/:id" element={<PageTransition><ProjectDetail /></PageTransition>} />
                    <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
                </Routes>
            </Suspense>
        </AnimatePresence>
    );
};

const App = () => (
    <QueryClientProvider client={queryClient}>
        <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
                <ErrorBoundary>
                    <SiteLayout>
                        <AnimatedRoutes />
                    </SiteLayout>
                </ErrorBoundary>
            </BrowserRouter>
        </TooltipProvider>
    </QueryClientProvider>
);

export default App;
