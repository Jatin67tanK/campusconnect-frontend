import { useSidebar } from "../Context/SidebarContext";

export default function HodHeader() {
  const { open } = useSidebar();

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b flex items-center
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}
      `}
    >
     
      <div className="w-full px-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">
              Hod/Principal Dashboard
            </h1>
            <p className="hidden sm:block text-sm text-gray-500">
              Overview of University Matrices and recent notices.
            </p>
          </div>
        </div>
    </header>
  );
}
