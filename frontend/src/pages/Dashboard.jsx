import { useState, useEffect, useRef } from 'react';
import { useNavigate }                  from 'react-router-dom';
// ✅ CHANGEMENT 1 : Utiliser l'instance API configurée (token auto-injecté)
import API                              from '../services/api';
import Navbar                           from '../components/Navbar';
import {
  UserGroupIcon, DocumentTextIcon,
  QrCodeIcon, CalendarIcon,
  UserPlusIcon, UsersIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const navigate        = useNavigate();
  const fetchedRef      = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats,   setStats]   = useState({
    patients: 0, dossiers: 0,
    consultations: 0, qrcodes: 0
  });

  // ============================================================
  // ✅ Fetch stats — UNE SEULE requête groupée
  // ============================================================
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchStats = async () => {
      try {
        // ✅ CHANGEMENT 2 : API.get() injecte automatiquement le token via l'intercepteur
        // Limit élevé pour capturer tous les patients/stats sans pagination manuelle
        const [patientsRes, dossiersRes] = await Promise.allSettled([
          API.get('/patients', { params: { limit: 1000 } }),
          API.get('/dossiers')
        ]);

        // ✅ Patients
        const patients = patientsRes.status === 'fulfilled'
          ? patientsRes.value.data?.data || []
          : [];

        // ✅ Dossiers
        const dossiers = dossiersRes.status === 'fulfilled'
          ? dossiersRes.value.data?.data || []
          : [];

        // ✅ QR Codes : le backend en génère un automatiquement à la création
        const qrcodes = patients.length;

        // ✅ Consultations depuis les dossiers
        const totalConsultations = dossiers.reduce(
          (acc, d) => acc + (d.consultations?.length || 0), 0
        );

        setStats({
          patients:      patients.length,
          dossiers:      dossiers.length,
          consultations: totalConsultations,
          qrcodes
        });

      } catch (err) {
        console.error('❌ Erreur stats:', err);
        setError('Impossible de charger les statistiques. Vérifie ta connexion au serveur.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // ============================================================
  // ✅ Cards stats
  // ============================================================
  const statsCards = [
    { name: 'Les patients',     value: stats.patients,      icon: UserGroupIcon,   color: 'bg-blue-500',   link: '/patients'   },
    { name: 'Dossiers médicaux',value: stats.dossiers,      icon: DocumentTextIcon,color: 'bg-green-500',  link: '/statistics' },
    { name: 'Consultations',    value: stats.consultations, icon: CalendarIcon,    color: 'bg-purple-500', link: '/statistics' },
    { name: 'Codes QR',         value: stats.qrcodes,       icon: QrCodeIcon,      color: 'bg-orange-500', link: '/patients'   }
  ];

  // ─── ERREUR GLOBALLE ──────────────────────────────────────
  if (error) return (
    <>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6 text-center">
          <p className="text-red-700 font-semibold text-lg mb-4">⚠️ {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            🔄 Recharger le tableau de bord
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900">Bienvenue ! 👋</h1>
          <p className="mt-2 text-lg text-gray-500">
            Plateforme de gestion des dossiers médicaux avec QR Code
          </p>
        </div>

        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-500
                        rounded-xl shadow-lg p-8 text-white mb-10">
          <h2 className="text-2xl font-bold mb-3">🏥 Plateforme médicale</h2>
          <p className="text-indigo-100">
            Gérez efficacement vos patients, dossiers médicaux, consultations et examens.
            Utilisez la technologie QR Code pour un accès rapide.
          </p>
        </div>

        {/* ✅ Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {statsCards.map(({ name, value, icon: Icon, color, link }) => (
            <button
              key={name}
              onClick={() => navigate(link)}
              className="bg-white rounded-xl shadow p-6 hover:shadow-lg
                         transition transform hover:scale-105 text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{name}</p>
                  <p className="text-4xl font-bold text-gray-900 mt-2">
                    {loading ? (
                      <span className="animate-pulse text-gray-300">...</span>
                    ) : value}
                  </p>
                </div>
                <div className={`${color} p-4 rounded-xl`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Actions rapides */}
        <div className="bg-white rounded-xl shadow p-8 mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">⚡ Actions rapides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/patients/nouveau')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold
                         py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
            >
              <UserPlusIcon className="h-5 w-5" />
              ➕ Ajouter un patient
            </button>
            <button
              onClick={() => navigate('/patients')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold
                         py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
            >
              <UsersIcon className="h-5 w-5" />
              👥 Voir tous les patients
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            {
              icon: QrCodeIcon, color: 'bg-blue-100', iconColor: 'text-blue-600',
              title: '📱 Scanner QR Code',
              desc:  'Accédez rapidement aux dossiers patients en scannant leur code QR.'
            },
            {
              icon: DocumentTextIcon, color: 'bg-green-100', iconColor: 'text-green-600',
              title: '📋 Dossiers Médicaux',
              desc:  'Créez et gérez les dossiers médicaux complets avec antécédents et allergies.'
            },
            {
              icon: CalendarIcon, color: 'bg-purple-100', iconColor: 'text-purple-600',
              title: '📅 Consultations',
              desc:  'Enregistrez et suivez l\'historique des consultations de chaque patient.'
            }
          ].map(({ icon: Icon, color, iconColor, title, desc }) => (
            <div key={title} className="bg-white rounded-xl shadow p-6">
              <div className={`w-12 h-12 ${color} rounded-xl
                              flex items-center justify-center mb-4`}>
                <Icon className={`h-6 w-6 ${iconColor}`} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>

        {/* Résumé */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">📊 Résumé de l'activité</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Patients enregistrés', value: stats.patients,      color: 'text-blue-600'   },
              { label: 'Dossiers créés',        value: stats.dossiers,      color: 'text-green-600'  },
              { label: 'Consultations',         value: stats.consultations, color: 'text-purple-600' },
              { label: 'QR Codes générés',      value: stats.qrcodes,       color: 'text-orange-600' }
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <p className={`text-3xl font-bold ${color}`}>
                  {loading ? (
                    <span className="animate-pulse text-gray-300">...</span>
                  ) : value}
                </p>
                <p className="text-gray-500 text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}