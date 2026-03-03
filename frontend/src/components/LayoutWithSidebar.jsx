import Sidebar from '../Sidebar';
import { Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';

export default function LayoutWithSidebar({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const location = useLocation(); 

  const sidebarWidth = sidebarOpen ? 250 : 60;

  return (
    <>
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        setLoading={setLoading}
        onLogout={onLogout}
      />

      <main
        style={{ marginLeft: sidebarWidth, transition: 'margin-left 0.3s' }}
        className="relative min-h-screen bg-gray-50"
      >
        <Outlet key={location.pathname} />
      </main>

      {loading && (
        <div className="fixed inset-0 z-[2000] flex flex-col justify-center items-center bg-gray-50">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-[#790022] rounded-full animate-spin"></div>
          <p className="text-white text-lg mt-2">Déconnexion en cours...</p>
        </div>
      )}
    </>
  );
}
