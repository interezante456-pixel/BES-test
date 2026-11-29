"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useAccessibilityStore } from '@/store/useAccessibilityStore';
import { useLayoutSocket } from './components/layout/hooks/useLayoutSocket';
import { DashboardSidebar } from './components/layout/DashboardSidebar';
import { DashboardNavbar } from './components/layout/DashboardNavbar';

const ToastContainer = dynamic(() => import('@/components/ui/ToastContainer'), { ssr: false });
const SyncProgressWidget = dynamic(() => import('@/components/SyncProgressWidget'), { ssr: false });
const UserProfileModal = dynamic(
  () => import('./components/UserProfileModal').then((m) => m.UserProfileModal),
  { ssr: false }
);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Hook que administra sockets, perfiles y estadísticas en tiempo real
  useLayoutSocket();

  useEffect(() => {
    setMounted(true);
    useAccessibilityStore.getState().hydrateFromStorage();
  }, []);

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Si ya hidrató en cliente y no hay sesión, ocultar mientras redirige a /login
  if (mounted && !isAuthenticated) return null;

  // En /dashboard renderizamos el cascarón estático desde SSR (sin datos privados) para LCP instantáneo en móvil
  const canRenderChildren = mounted ? isAuthenticated : pathname === '/dashboard';

  return (
    <div className="h-screen w-full bg-[#090d16] flex flex-col md:flex-row relative overflow-hidden">
      {/* Barra lateral */}
      <DashboardSidebar
        user={mounted ? user : null}
        isMobileMenuOpen={isMobileMenuOpen}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        onOpenProfile={() => setIsProfileOpen(true)}
        logout={logout}
      />

      {/* Contenedor principal */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Barra superior */}
        <DashboardNavbar onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        {/* Vista activa */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Contenido principal del panel"
          className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 outline-none"
        >
          {canRenderChildren ? children : null}
        </div>

        {/* Notificaciones globales y progreso de sync */}
        {mounted && (
          <>
            <ToastContainer />
            <SyncProgressWidget />
          </>
        )}
      </main>

      {/* Modal de perfil (carga bajo demanda) */}
      {isProfileOpen && (
        <UserProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
        />
      )}
    </div>
  );
}
