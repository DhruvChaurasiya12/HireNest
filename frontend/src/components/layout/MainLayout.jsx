import Navbar from "./Navbar";
import Footer from "./Footer";

const MainLayout = ({ children }) => {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F8F9FF]">
      {/* Fixed Navbar */}
      <div className="relative z-50 shrink-0">
        <Navbar />
      </div>

      {/* Scrollable content and footer */}
      <main className="min-h-0 flex-1 overflow-y-auto">
        {children}
        <Footer />
      </main>
    </div>
  );
};

export default MainLayout;
