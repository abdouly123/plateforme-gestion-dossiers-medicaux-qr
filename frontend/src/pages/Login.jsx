import { useState, useEffect }  from 'react';
import { useNavigate, Link }    from 'react-router-dom';
import { useAuth }              from '../context/AuthContext';
import toast                    from 'react-hot-toast';
import {
  EnvelopeIcon, LockClosedIcon,
  EyeIcon, EyeSlashIcon
} from '@heroicons/react/24/outline';

export default function Login() {
  const navigate                          = useNavigate();
  const { login, isAuthenticated }        = useAuth();
  const [loading, setLoading]             = useState(false);
  const [showPassword, setShowPassword]   = useState(false);
  const [formData, setFormData]           = useState({ email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) navigate('/');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        toast.success('Connexion réussie !');
        navigate('/');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-blue-500
                    flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-2xl p-8">

          {/* Logo */}
          <div className="text-center mb-8">
            <p className="text-4xl mb-2">🏥</p>
            <h1 className="text-2xl font-bold text-gray-900">Plateforme Médicale</h1>
            <p className="text-gray-500 mt-1">Gestion des dossiers médicaux</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* ✅ Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="vous@example.com"
                  className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* ✅ Mot de passe */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Mot de passe
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="pl-10 pr-10 w-full px-4 py-2 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword
                    ? <EyeSlashIcon className="h-5 w-5" />
                    : <EyeIcon      className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400
                         text-white font-semibold py-2 rounded-lg transition mt-2"
            >
              {loading ? 'Connexion...' : '🔐 Se connecter'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Pas encore de compte ?</span>
            </div>
          </div>

          <Link
            to="/register"
            className="block text-center w-full px-4 py-2 border border-indigo-600
                       text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition"
          >
            S'inscrire
          </Link>

          <p className="text-center text-xs text-gray-400 mt-6">
            Plateforme sécurisée • Données chiffrées
          </p>
        </div>
      </div>
    </div>
  );
}