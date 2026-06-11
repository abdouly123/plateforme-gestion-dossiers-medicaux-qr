import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import {
  ArrowLeftIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function DossierConsultations() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const [patient, setPatient] = useState(null);
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    motif: '',
    diagnostic: '',
    traitement: '',
    notes: '',
    medecin: ''
  });

  useEffect(() => {
    fetchData();
  }, [patientId]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');

      // Récupérer le patient
      const patientRes = await axios.get(
        `${API_URL}/patients/${patientId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPatient(patientRes.data.data);

      // Récupérer le dossier
      const dossierRes = await axios.get(
        `${API_URL}/dossiers/patient/${patientId}`,
        { 
          headers: { Authorization: `Bearer ${token}` },
          validateStatus: () => true
        }
      );

      if (dossierRes.status === 200 && dossierRes.data?.success) {
        setDossier(dossierRes.data.data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors du chargement');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddConsultation = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      if (!dossier) {
        setError('Créez d\'abord un dossier médical');
        setSaving(false);
        return;
      }

      await axios.post(
        `${API_URL}/dossiers/${dossier._id}/consultations`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Consultation ajoutée avec succès !');
      setFormData({
        date: new Date().toISOString().split('T')[0],
        motif: '',
        diagnostic: '',
        traitement: '',
        notes: '',
        medecin: ''
      });
      setShowForm(false);

      setTimeout(() => {
        setSuccess('');
        fetchData();
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de l\'ajout');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConsultation = async (consultationId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette consultation ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');

      await axios.delete(
        `${API_URL}/dossiers/${dossier._id}/consultations/${consultationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Consultation supprimée !');
      setTimeout(() => {
        setSuccess('');
        fetchData();
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/patients/${patientId}`)}
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Retour
          </button>
          <h1 className="text-4xl font-bold text-gray-900">
            📅 Consultations
          </h1>
          <p className="text-gray-600 mt-2">
            {patient?.prenom} {patient?.nom}
          </p>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded flex items-center gap-3">
            <CheckCircleIcon className="h-6 w-6 text-green-600" />
            <p className="text-green-700 font-semibold">{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-center gap-3">
            <XMarkIcon className="h-6 w-6 text-red-600" />
            <p className="text-red-700 font-semibold">{error}</p>
          </div>
        )}

        {!dossier ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded mb-8">
            <p className="text-yellow-800 font-semibold mb-4">
              ⚠️ Aucun dossier médical trouvé
            </p>
            <button
              onClick={() => navigate(`/patients/${patientId}/dossier`)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded"
            >
              Créer un dossier
            </button>
          </div>
        ) : (
          <>
            {/* Bouton Ajouter Consultation */}
            <div className="mb-8">
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                <PlusIcon className="h-5 w-5" />
                Ajouter une consultation
              </button>
            </div>

            {/* Formulaire */}
            {showForm && (
              <form onSubmit={handleAddConsultation} className="bg-white rounded-lg shadow-lg p-8 mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  ➕ Nouvelle Consultation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Date */}
                  <div>
                    <label className="block text-gray-900 font-semibold mb-2">
                      📅 Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Médecin */}
                  <div>
                    <label className="block text-gray-900 font-semibold mb-2">
                      👨‍⚕️ Médecin
                    </label>
                    <input
                      type="text"
                      name="medecin"
                      value={formData.medecin}
                      onChange={handleChange}
                      placeholder="Nom du médecin"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Motif */}
                <div className="mb-6">
                  <label className="block text-gray-900 font-semibold mb-2">
                    🎯 Motif de la consultation
                  </label>
                  <textarea
                    name="motif"
                    value={formData.motif}
                    onChange={handleChange}
                    placeholder="Ex: Douleur abdominale, Contrôle de routine..."
                    rows="2"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Diagnostic */}
                <div className="mb-6">
                  <label className="block text-gray-900 font-semibold mb-2">
                    🔍 Diagnostic
                  </label>
                  <textarea
                    name="diagnostic"
                    value={formData.diagnostic}
                    onChange={handleChange}
                    placeholder="Diagnostic établi..."
                    rows="2"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Traitement */}
                <div className="mb-6">
                  <label className="block text-gray-900 font-semibold mb-2">
                    💊 Traitement prescrit
                  </label>
                  <textarea
                    name="traitement"
                    value={formData.traitement}
                    onChange={handleChange}
                    placeholder="Médicaments et posologie..."
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Notes */}
                <div className="mb-8">
                  <label className="block text-gray-900 font-semibold mb-2">
                    📝 Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Notes supplémentaires..."
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
                  >
                    {saving ? 'Sauvegarde...' : 'Ajouter la consultation'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}

            {/* Consultations List */}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                📋 Historique ({dossier.consultations?.length || 0})
              </h3>

              {dossier.consultations && dossier.consultations.length > 0 ? (
                <div className="space-y-6">
                  {[...dossier.consultations].reverse().map((consultation, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-indigo-600">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-sm text-gray-500">
                            📅 {new Date(consultation.date).toLocaleDateString('fr-FR')} • 👨‍⚕️ {consultation.medecin}
                          </p>
                          <h4 className="text-lg font-bold text-gray-900 mt-1">
                            {consultation.motif}
                          </h4>
                        </div>
                        <button
                          onClick={() => handleDeleteConsultation(consultation._id)}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Supprimer"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 font-semibold">🔍 Diagnostic :</p>
                          <p className="text-gray-800">{consultation.diagnostic}</p>
                        </div>
                        {consultation.traitement && (
                          <div>
                            <p className="text-sm text-gray-600 font-semibold">💊 Traitement :</p>
                            <p className="text-gray-800">{consultation.traitement}</p>
                          </div>
                        )}
                      </div>

                      {consultation.notes && (
                        <div>
                          <p className="text-sm text-gray-600 font-semibold">📝 Notes :</p>
                          <p className="text-gray-800">{consultation.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <p className="text-gray-600 text-lg">
                    Aucune consultation enregistrée
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}