import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api'; // ✅ On utilise l'instance configurée (plus besoin de gérer le token manuellement)
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import {
  PlusIcon, EyeIcon, PencilIcon,
  TrashIcon, MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

export default function Patients() {
  const navigate = useNavigate();
  const location = useLocation();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sexFilter, setSexFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  // ============================================================
  // ✅ Fetch patients (SIMPLIFIÉ - plus de AbortController bugué)
  // ============================================================
  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ API envoie le token automatiquement grâce à l'intercepteur
      const { data } = await API.get('/patients', {
        params: { limit: 100 }
      });

      if (data?.success && Array.isArray(data.data)) {
        setPatients(data.data);
      } else {
        setPatients([]);
      }

    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('❌ Session expirée');
        navigate('/login');
      } else {
        const msg = err.response?.data?.message || 'Erreur lors du chargement';
        setError(msg);
        console.error('❌ Erreur fetch patients:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // ✅ Montage unique (sans le bug hasFetchedRef)
  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // ✅ Rafraîchissement sur navigation
  useEffect(() => {
    if (location.pathname === '/patients' && location.state?.refresh === true) {
      window.history.replaceState({}, '');
      fetchPatients();
    }
  }, [location.state?.refresh, fetchPatients]);

  // ============================================================
  // ✅ Utilitaires
  // ============================================================
  const calculateAge = useCallback((birthDate) => {
    if (!birthDate) return 'N/A';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return isNaN(age) ? 'N/A' : age;
  }, []);

  const sortPatients = useCallback((list, criteria) => {
    const copy = [...list];
    switch (criteria) {
      case 'recent': return copy.reverse();
      case 'ancien': return copy.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      case 'nomAZ':  return copy.sort((a, b) => (a.nom || '').localeCompare(b.nom || ''));
      case 'nomZA':  return copy.sort((a, b) => (b.nom || '').localeCompare(a.nom || ''));
      default:       return copy;
    }
  }, []);

  // ============================================================
  // ✅ Filtres
  // ============================================================
  const filteredPatients = useMemo(() => {
    let result = sortPatients([...patients], sortBy);

    if (sexFilter) {
      result = result.filter(p =>
        p.sexe === sexFilter ||
        (sexFilter === 'Masculin' && p.sexe === 'Homme') ||
        (sexFilter === 'Féminin' && p.sexe === 'Femme')
      );
    }

    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase().trim();
      result = result.filter(p =>
        p.nom?.toLowerCase().includes(s) ||
        p.prenom?.toLowerCase().includes(s) ||
        p.email?.toLowerCase().includes(s) ||
        p.telephone?.includes(s) ||
        p.numeroPatient?.toLowerCase().includes(s)
      );
    }

    return result;
  }, [patients, searchTerm, sexFilter, sortBy, sortPatients]);

  // ============================================================
  // ✅ Suppression
  // ============================================================
  const handleDelete = async (patientId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) return;
    try {
      const { data } = await API.delete(`/patients/${patientId}`);
      if (data.success) {
        toast.success('✅ Patient supprimé');
        setPatients(prev => prev.filter(p => p._id !== patientId));
      }
    } catch {
      toast.error('❌ Erreur lors de la suppression');
    }
  };

  // ─── LOADER ──────────────────────────────────────────────────
  if (loading) return (
    <>
      <Navbar />
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">⏳ Chargement des patients...</p>
        </div>
      </div>
    </>
  );

  // ─── ERREUR ──────────────────────────────────────────────────
  if (error) return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-300 rounded-lg p-6">
          <p className="text-red-700 font-semibold">❌ {error}</p>
          <button
            onClick={fetchPatients}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
          >
            🔄 Réessayer
          </button>
        </div>
      </div>
    </>
  );

  // ─── RENDU ───────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">👥 Les Patients</h1>
              <p className="text-gray-600 mt-2">Liste de tous les patients enregistrés</p>
            </div>
            <button
              onClick={() => navigate('/patients/nouveau')}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              <PlusIcon className="h-5 w-5" />
              Nouveau patient
            </button>
          </div>

          {/* Filtres */}
          <div className="bg-white rounded-lg shadow p-6 space-y-4">

            {/* Recherche */}
            <div>
              <label htmlFor="patient-search" className="block text-sm font-semibold text-gray-700 mb-2">
                🔍 Rechercher
              </label>
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="patient-search"
                  name="patient-search"
                  type="search"
                  autoComplete="off"
                  placeholder="Nom, prénom, email, téléphone ou N° patient..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Filtre Sexe */}
              <div>
                <label htmlFor="patient-sexe" className="block text-sm font-semibold text-gray-700 mb-2">
                  Sexe
                </label>
                <select
                  id="patient-sexe"
                  name="patient-sexe"
                  autoComplete="off"
                  value={sexFilter}
                  onChange={(e) => setSexFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Tous les sexes</option>
                  <option value="Masculin">👨 Masculin</option>
                  <option value="Féminin">👩 Féminin</option>
                </select>
              </div>

              {/* Tri */}
              <div>
                <label htmlFor="patient-tri" className="block text-sm font-semibold text-gray-700 mb-2">
                  Trier par
                </label>
                <select
                  id="patient-tri"
                  name="patient-tri"
                  autoComplete="off"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="recent">📅 Les plus récents</option>
                  <option value="ancien">📅 Les plus anciens</option>
                  <option value="nomAZ">A-Z (Nom)</option>
                  <option value="nomZA">Z-A (Nom)</option>
                </select>
              </div>
            </div>

            <div className="text-sm text-gray-600 font-semibold">
              📊 <strong>{filteredPatients.length}</strong> patient(s) affiché(s)
              {patients.length > 0 && ` (Total: ${patients.length})`}
            </div>
          </div>
        </div>

        {/* TABLE */}
        {filteredPatients.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-5xl mb-4">
              {patients.length === 0 ? '🏥' : '🔍'}
            </p>
            <p className="text-gray-600 text-lg mb-4">
              {patients.length === 0
                ? 'Aucun patient enregistré'
                : 'Aucun patient ne correspond à votre recherche'}
            </p>
            {patients.length === 0 && (
              <button
                onClick={() => navigate('/patients/nouveau')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                ➕ Ajouter le premier patient
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    {['N° Patient', 'Nom Complet', 'Sexe', 'Âge', 'Téléphone', 'Groupe Sanguin', 'Actions'].map(h => (
                      <th key={h} className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPatients.map((patient) => (
                    <tr
                      key={patient._id}
                      className="hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => navigate(`/patients/${patient._id}`)}
                    >
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold font-mono">
                        {patient.numeroPatient || 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          {patient.prenom} {patient.nom}
                        </p>
                        <p className="text-sm text-gray-500">
                          {patient.email || "Pas d'email"}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {['Masculin', 'Homme'].includes(patient.sexe) ? '👨 Masculin' : '👩 Féminin'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {calculateAge(patient.dateNaissance)} ans
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {patient.telephone || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
                        🩸 {patient.groupeSanguin || 'Inconnu'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => navigate(`/patients/${patient._id}`)}
                            className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition"
                            title="Voir détails"
                          >
                            <EyeIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => navigate(`/patients/${patient._id}/edit`)}
                            className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded transition"
                            title="Éditer"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(patient._id)}
                            className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition"
                            title="Supprimer"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}