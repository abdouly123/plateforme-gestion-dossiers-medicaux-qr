import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate }                    from 'react-router-dom';
import axios                                          from 'axios';
import toast                                          from 'react-hot-toast';
import Navbar                                         from '../components/Navbar';
import { ArrowLeftIcon }                              from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function CreateDossier() {
  const { patientId } = useParams();
  const navigate      = useNavigate();
  const fetchedRef    = useRef(false);

  const [patient,  setPatient]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    antecedentsPersonnels:  '',
    antecedentsFamiliaux:   '',
    medicamentsActuels:     [],
    notes:                  ''
  });

  const [newMed, setNewMed] = useState({
    nom: '', dosage: '', frequence: ''
  });

  // ============================================================
  // ✅ Charger patient + vérifier dossier (une seule fois)
  // ============================================================
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }
      if (!patientId) { setError('ID patient manquant'); setLoading(false); return; }

      const headers = { Authorization: `Bearer ${token}` };

      // ✅ Les 2 requêtes en parallèle
      const [patientRes, dossierRes] = await Promise.allSettled([
        axios.get(`${API_URL}/patients/${patientId}`,         { headers }),
        axios.get(`${API_URL}/dossiers/patient/${patientId}`, { headers })
      ]);

      // ✅ Patient
      if (patientRes.status === 'rejected' || !patientRes.value.data?.success) {
        setError('Patient non trouvé');
        setLoading(false);
        return;
      }
      setPatient(patientRes.value.data.data);

      // ✅ Dossier existant → rediriger
      if (
        dossierRes.status === 'fulfilled' &&
        dossierRes.value.data?.success &&
        dossierRes.value.data?.data
      ) {
        toast.error('⚠️ Ce patient a déjà un dossier');
        navigate(`/patients/${patientId}/dossier`);
        return;
      }

    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Erreur lors du chargement');
      }
    } finally {
      setLoading(false);
    }
  }, [patientId, navigate]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchData();
  }, [fetchData]);

  // ============================================================
  // ✅ Handlers
  // ============================================================
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleMedChange = (e) => {
    const { name, value } = e.target;
    setNewMed(prev => ({ ...prev, [name]: value }));
  };

  const handleAddMed = (e) => {
    e.preventDefault();
    if (!newMed.nom.trim()) {
      toast.error('❌ Entrez le nom du médicament');
      return;
    }
    setFormData(prev => ({
      ...prev,
      medicamentsActuels: [...prev.medicamentsActuels, { ...newMed }]
    }));
    setNewMed({ nom: '', dosage: '', frequence: '' });
    toast.success('✅ Médicament ajouté');
  };

  const handleRemoveMed = (idx) => {
    setFormData(prev => ({
      ...prev,
      medicamentsActuels: prev.medicamentsActuels.filter((_, i) => i !== idx)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.antecedentsPersonnels.trim() &&
        !formData.antecedentsFamiliaux.trim()) {
      toast.error('❌ Veuillez entrer au moins un antécédent');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(
        `${API_URL}/dossiers`,
        { patient: patientId, ...formData },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success('✅ Dossier créé avec succès !');
        navigate(`/patients/${patientId}/dossier`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
      } else if (err.response?.status === 409) {
        toast.error('⚠️ Ce patient a déjà un dossier');
        navigate(`/patients/${patientId}/dossier`);
      } else {
        toast.error(err.response?.data?.message || '❌ Erreur création dossier');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ─── ÉTATS ───────────────────────────────────────────────────
  if (loading) return (
    <>
      <Navbar />
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12
                          border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">⏳ Chargement...</p>
        </div>
      </div>
    </>
  );

  if (error) return (
    <>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => navigate('/patients')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 font-semibold">
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Retour
        </button>
        <div className="bg-red-50 border border-red-300 rounded-lg p-6">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    </>
  );

  if (!patient) return null;

  // ─── FORMULAIRE ──────────────────────────────────────────────
  const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg ' +
                   'focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent';

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Retour */}
        <button
          onClick={() => navigate(`/patients/${patientId}`)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-semibold"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Retour au patient
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-500 px-6 py-8">
            <h1 className="text-3xl font-bold text-white">📋 Créer un Dossier Médical</h1>
            <p className="text-indigo-100 mt-2">
              {patient.prenom} {patient.nom}
            </p>
            <p className="text-indigo-200 text-sm">N° {patient.numeroPatient}</p>
          </div>

          <div className="p-6 md:p-8">

            {/* Résumé patient */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-5 bg-gray-50 rounded-lg">
              {[
                { label: 'Groupe sanguin', value: patient.groupeSanguin || 'Inconnu' },
                { label: 'Sexe',           value: patient.sexe },
                { label: 'Téléphone',      value: patient.telephone },
                { label: 'Naissance',      value: new Date(patient.dateNaissance).toLocaleDateString('fr-FR') }
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-gray-500 font-semibold uppercase">{label}</p>
                  <p className="text-gray-900 font-medium mt-1">{value}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">

              {/* ✅ Antécédents personnels */}
              <div>
                <label
                  htmlFor="antecedentsPersonnels"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  📝 Antécédents Personnels <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="antecedentsPersonnels"
                  name="antecedentsPersonnels"
                  value={formData.antecedentsPersonnels}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Ex: Diabète, Hypertension, Allergies..."
                  className={inputCls}
                />
              </div>

              {/* ✅ Antécédents familiaux */}
              <div>
                <label
                  htmlFor="antecedentsFamiliaux"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  👨‍👩‍👧‍👦 Antécédents Familiaux
                </label>
                <textarea
                  id="antecedentsFamiliaux"
                  name="antecedentsFamiliaux"
                  value={formData.antecedentsFamiliaux}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Ex: Cancer chez un parent, Maladie cardiaque..."
                  className={inputCls}
                />
              </div>

              {/* ✅ Médicaments */}
              <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-600">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">💊 Médicaments Actuels</h3>

                {/* Ajouter médicament */}
                <div className="mb-4 p-4 bg-white rounded-lg border border-blue-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">

                    {/* ✅ Nom médicament */}
                    <div>
                      <label
                        htmlFor="med-nom"
                        className="block text-xs font-semibold text-gray-600 mb-1"
                      >
                        Nom du médicament
                      </label>
                      <input
                        id="med-nom"
                        name="nom"
                        type="text"
                        autoComplete="off"
                        value={newMed.nom}
                        onChange={handleMedChange}
                        placeholder="Ex: Paracétamol"
                        className={inputCls}
                      />
                    </div>

                    {/* ✅ Dosage */}
                    <div>
                      <label
                        htmlFor="med-dosage"
                        className="block text-xs font-semibold text-gray-600 mb-1"
                      >
                        Dosage
                      </label>
                      <input
                        id="med-dosage"
                        name="dosage"
                        type="text"
                        autoComplete="off"
                        value={newMed.dosage}
                        onChange={handleMedChange}
                        placeholder="Ex: 500mg"
                        className={inputCls}
                      />
                    </div>

                    {/* ✅ Fréquence */}
                    <div>
                      <label
                        htmlFor="med-frequence"
                        className="block text-xs font-semibold text-gray-600 mb-1"
                      >
                        Fréquence
                      </label>
                      <input
                        id="med-frequence"
                        name="frequence"
                        type="text"
                        autoComplete="off"
                        value={newMed.frequence}
                        onChange={handleMedChange}
                        placeholder="Ex: 2x/jour"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddMed}
                    className="bg-blue-600 hover:bg-blue-700 text-white
                               px-4 py-2 rounded-lg font-semibold transition"
                  >
                    ➕ Ajouter
                  </button>
                </div>

                {/* Liste médicaments */}
                {formData.medicamentsActuels.length > 0 ? (
                  <div className="space-y-2">
                    {formData.medicamentsActuels.map((med, idx) => (
                      <div key={idx}
                           className="flex justify-between items-center
                                      bg-white p-3 rounded-lg border border-gray-200">
                        <div>
                          <p className="font-semibold text-gray-900">{med.nom}</p>
                          <p className="text-sm text-gray-500">
                            {med.dosage}{med.frequence ? ` — ${med.frequence}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveMed(idx)}
                          className="text-red-500 hover:text-red-700 font-bold text-lg"
                          title="Supprimer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-3 text-sm">
                    Aucun médicament ajouté
                  </p>
                )}
              </div>

              {/* ✅ Notes */}
              <div>
                <label
                  htmlFor="notes"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  📌 Notes Générales
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Autres informations importantes..."
                  className={inputCls}
                />
              </div>

              {/* Boutons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-400
                             text-white px-8 py-3 rounded-lg font-semibold transition
                             flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4
                                      border-b-2 border-white" />
                      Création...
                    </>
                  ) : '✅ Créer le Dossier'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/patients/${patientId}`)}
                  className="bg-gray-400 hover:bg-gray-500 text-white
                             px-8 py-3 rounded-lg font-semibold transition"
                >
                  ❌ Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}