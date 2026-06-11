import { useState, useEffect }  from 'react';
import { useNavigate, Link }    from 'react-router-dom';
import { useAuth }              from '../context/AuthContext';
import toast                    from 'react-hot-toast';
import {
  UserIcon, EnvelopeIcon, LockClosedIcon,
  ArrowLeftIcon, EyeIcon, EyeSlashIcon
} from '@heroicons/react/24/outline';

export default function Register() {
  const navigate                                    = useNavigate();
  const { register, isAuthenticated }               = useAuth();
  const [loading, setLoading]                       = useState(false);
  const [showPassword, setShowPassword]             = useState(false);
  const [showConfirm,  setShowConfirm]              = useState(false);
  const [formData, setFormData]                     = useState({
    nom: '', prenom: '', email: '',
    password: '', passwordConfirm: ''
  });

  useEffect(() => {
    if (isAuthenticated) navigate('/');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.passwordConfirm) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    try {
      const result = await register(
        formData.nom, formData.prenom,
        formData.email, formData.password
      );
      if (result.success) {
        toast.success('Inscription réussie !');
        navigate('/');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Classe réutilisable
  const inputCls = 'pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg ' +
                   'focus:ring-2 focus:ring-indigo-500 focus:border-transparent';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-blue-500
                    flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-2xl p-8">

          {/* Logo */}
          <div className="text-center mb-8">
            <p className="text-4xl mb-2">🏥</p>
            <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
            <p className="text-gray-500 mt-1">Rejoignez la plateforme médicale</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* ✅ Nom */}
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">
                Nom
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  autoComplete="family-name"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  placeholder="Dupont"
                  className={inputCls}
                />
              </div>
            </div>

            {/* ✅ Prénom */}
            <div>
              <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-1">
                Prénom
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="prenom"
                  name="prenom"
                  type="text"
                  autoComplete="given-name"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  placeholder="Jean"
                  className={inputCls}
                />
              </div>
            </div>

            {/* ✅ Email */}
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="jean@example.com"
                  className={inputCls}
                />
              </div>
            </div>

            {/* ✅ Mot de passe */}
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe <span className="text-gray-400 text-xs">(min. 6 caractères)</span>
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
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
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* ✅ Confirmer mot de passe */}
            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium text-gray-700 mb-1">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="passwordConfirm"
                  name="passwordConfirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.passwordConfirm}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="pl-10 pr-10 w-full px-4 py-2 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(p => !p)}
                  aria-label={showConfirm ? 'Masquer' : 'Afficher'}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showConfirm ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400
                         text-white font-semibold py-2 rounded-lg transition mt-2"
            >
              {loading ? "Inscription..." : "✅ S'inscrire"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Déjà inscrit ?</span>
            </div>
          </div>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 w-full px-4 py-2
                       border border-indigo-600 text-indigo-600 font-semibold
                       rounded-lg hover:bg-indigo-50 transition"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Se connecter
          </Link>

          <p className="text-center text-xs text-gray-400 mt-6">
            Plateforme sécurisée • Données chiffrées
          </p>
        </div>
      </div>
    </div>
  );
}