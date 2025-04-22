import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { AnimatedGridBackground } from "@/components/ui/animated-grid-background";

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <AnimatedGridBackground className="flex-1 ml-0 md:ml-16">
          <main className="relative z-10">
            <div className="container mx-auto px-4 py-6">
              {children}
            </div>
          </main>
        </AnimatedGridBackground>
      </div>
      <Footer />
    </div>
  );
};

export default MainLayout;
