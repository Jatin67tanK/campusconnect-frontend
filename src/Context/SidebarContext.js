import { createContext, useContext, useState } from "react";

/* ================= CONTEXT ================= */
const SidebarContext = createContext(null);

/* ================= PROVIDER ================= */
export const SidebarProvider = ({ children }) => {
  const [open, setOpen] = useState(false);

  // Toggle sidebar open / close
  const toggleSidebar = () => {
    setOpen((prev) => !prev);
  };

  // Force close sidebar (useful for mobile)
  const closeSidebar = () => {
    setOpen(false);
  };

  // Force open sidebar
  const openSidebar = () => {
    setOpen(true);
  };

  return (
    <SidebarContext.Provider
      value={{
        open,
        setOpen,        // optional direct setter
        toggleSidebar,
        closeSidebar,
        openSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

/* ================= CUSTOM HOOK ================= */
export const useSidebar = () => {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("useSidebar must be used inside SidebarProvider");
  }

  return context;
};
