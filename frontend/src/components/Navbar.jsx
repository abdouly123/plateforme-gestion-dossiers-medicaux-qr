import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <nav className="bg-indigo-600 text-white p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">🏥 Plateforme Médicale</h1>
          <div className="animate-pulse">Chargement...</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div 
            className="cursor-pointer text-2xl font-bold flex items-center gap-2"
            onClick={() => navigate('/')}
          >
            🏥 Plateforme Médicale
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <span className="text-indigo-100 text-sm">
                  👤 {user?.prenom} {user?.nom}
                </span>
                <button
                  onClick={() => navigate('/')}
                  className="hover:bg-indigo-700 px-4 py-2 rounded transition text-sm"
                >
                  📊 Tableau de bord
                </button>
                <button
                  onClick={() => navigate('/scanner')}
                  className="hover:bg-indigo-700 px-4 py-2 rounded transition text-sm flex items-center gap-1"
                >
                  <QrCodeIcon className="h-4 w-4" />
                  Scanner
                </button>
                <button
                  onClick={() => navigate('/patients')}
                  className="hover:bg-indigo-700 px-4 py-2 rounded transition text-sm"
                >
                  👥 Patients
                </button>
                <button
                  onClick={() => navigate('/statistics')}
                  className="hover:bg-indigo-700 px-4 py-2 rounded transition text-sm"
                >
                  📈 Statistiques
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded flex items-center gap-2 transition text-sm"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="hover:bg-indigo-700 px-4 py-2 rounded transition text-sm"
                >
                  Connexion
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded font-semibold transition text-sm"
                >
                  Inscription
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden mt-4 space-y-2 bg-indigo-700 -mx-4 -mb-4 px-4 py-4 rounded-b-lg">
            {isAuthenticated ? (
              <>
                <p className="text-indigo-100 px-4 py-2 text-sm">
                  👤 {user?.prenom} {user?.nom}
                </p>
                <button
                  onClick={() => { navigate('/'); setMobileOpen(false); }}
                  className="block w-full text-left hover:bg-indigo-600 px-4 py-2 rounded text-sm"
                >
                  📊 Tableau de bord
                </button>
                <button
                  onClick={() => { navigate('/scanner'); setMobileOpen(false); }}
                  className="block w-full text-left hover:bg-indigo-600 px-4 py-2 rounded text-sm flex items-center gap-2"
                >
                  <QrCodeIcon className="h-4 w-4" />
                  Scanner
                </button>
                <button
                  onClick={() => { navigate('/patients'); setMobileOpen(false); }}
                  className="block w-full text-left hover:bg-indigo-600 px-4 py-2 rounded text-sm"
                >
                  👥 Patients
                </button>
                <button
                  onClick={() => { navigate('/statistics'); setMobileOpen(false); }}
                  className="block w-full text-left hover:bg-indigo-600 px-4 py-2 rounded text-sm"
                >
                  📈 Statistiques
                </button>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="block w-full text-left bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => { navigate('/login'); setMobileOpen(false); }}
                  className="block w-full text-left hover:bg-indigo-600 px-4 py-2 rounded text-sm"
                >
                  Connexion
                </button>
                <button
                  onClick={() => { navigate('/register'); setMobileOpen(false); }}
                  className="block w-full text-left bg-white text-indigo-600 px-4 py-2 rounded font-semibold text-sm"
                >
                  Inscription
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
