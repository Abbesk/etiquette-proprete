import { useNavigate, Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { FiLogOut } from 'react-icons/fi';
import { FaBars } from 'react-icons/fa';
import { FaGear } from "react-icons/fa6";
import userData from './config/UserData';
import LogoutModal from './components/Login/LogoutConfirmationModal';
import LanguageSwitch from './components/Utils/LanguageSwitch';
import { axiosApi } from './config/AxiosInstance';
import { useTranslation } from 'react-i18next';
import {applicationTitle} from './config/ApplicationTitle';
import { FaToolbox, FaBroom, FaTruckLoading, FaRegHandshake } from "react-icons/fa";

const roleHierarchy = {
  user: 0,
  admin: 1,
};

export default function Sidebar({ isOpen, onToggle, setLoading, onLogout }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const menuItems = [
  { key: "ligne", label: "Réception ligne", icon: FaRegHandshake, path: "/ligne", minRole: "user" },
  { key: "equipements", label: t("equipements"), icon: FaToolbox, path: "/equipements", minRole: "admin" },
  { key: "nettoyage", label: t("nettoyage"), icon: FaBroom, path: "/nettoyage", minRole: "admin" },
  { key: "chariots", label: t("chariots"), icon: FaTruckLoading, path: "/chariots", minRole: "admin" },
  { key: 'settings', label: t('settings'), icon: FaGear, path: '/settings', minRole: 'admin' },
  ];
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const isActive = (itemPath) =>
  location.pathname === itemPath || location.pathname.startsWith(itemPath + "/");
  const userRole = userData?.user?.roles?.[0]?.name;
  const userLevel = roleHierarchy[userRole] ?? 0;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        width: isOpen ? 250 : 60,
        backgroundColor: '#790022',
        color: 'white',
        transition: 'width 0.3s',
        overflowY: 'auto',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div className="p-4" style={{ height: 60 }}>
          {isOpen ? (
            <div className="flex items-center justify-between">
              <Link
                to="/home"
                className="text-xl font-bold whitespace-nowrap overflow-hidden hover:underline"
              >
                {applicationTitle}
              </Link>
              <button
                onClick={onToggle}
                className="flex items-center text-white px-3 py-2 rounded hover:bg-[#a1002b] cursor-pointer transition-all"
                title={t('closeSidebar')}
              >
                <FaBars />
              </button>
            </div>
          ) : (
            <div className="w-full flex justify-center items-center">
              <button
                onClick={onToggle}
                className="flex items-center text-white px-3 py-2 rounded hover:bg-[#a1002b] cursor-pointer transition-all"
                title={t('openSidebar')}
              >
                <FaBars />
              </button>
            </div>
          )}
        </div>

        <nav className="px-2 space-y-1 pb-4">
          {menuItems.map(item => {
            const requiredLevel = roleHierarchy[item.minRole];
            if (userLevel < requiredLevel) return null;
            return (
              <NavLink
                key={item.key}
                to={item.path}
                title={item.label}
                className={({ isActive }) =>
                  `
                  w-full py-2 px-2 rounded cursor-pointer transition-all
                  flex items-center ${isOpen ? 'justify-between' : 'justify-center'}
                  hover:bg-[#a1002b]
                  ${isActive ? 'bg-[#a1002b]' : ''}
                  `
                }
              >
                <div className={`flex items-center ${isOpen ? '' : 'justify-center w-full'}`}>
                  <item.icon className="text-lg" />
                  {isOpen && <span className="ml-3">{item.label}</span>}
                </div>
              </NavLink>
            );
          })}
        </nav>
      </div>
      <div className="px-2 py-4 space-y-2">
        <LanguageSwitch isOpen={isOpen} />
        <button
          onClick={() => setShowLogoutModal(true)}
          className="w-full flex items-center text-white px-3 py-2 rounded hover:bg-[#a1002b] cursor-pointer transition-all"
          title={t('logout')}
        >
          <FiLogOut className="text-lg" />
          {isOpen && (
            <span className="ml-3 whitespace-nowrap overflow-hidden">
              {t('logout')}
            </span>
          )}
        </button>
      </div>



      {showLogoutModal && (
        <LogoutModal
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={async () => {
            setLoading(true);
            try {
              const refresh = localStorage.getItem('refresh');
              if (!refresh) throw new Error("Refresh token non trouvé");

              await axiosApi.post(`/logout/`, { refresh });

              localStorage.removeItem('access');
              localStorage.removeItem('refresh');
              localStorage.removeItem('userData');
              onLogout?.();
            } catch (error) {
              console.error("Erreur lors de la déconnexion :", error.response?.data || error);
            } finally {
              setLoading(false);
              setShowLogoutModal(false);
            }
          }}
        />
      )}
    </div>
  );
}
