import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const CreateDossier = () => {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const [loading, setLoading] = useState(false);
  const [patientData, setPatientData] = useState(null);

  useEffect(() => {
    if (patientId) {
      fetchPatientInfo();
    }
  }, [patientId]);

  const fetchPatientInfo = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/patients/${patientId}`);
      setPatientData(data.data);
    } catch (error) {
      console.error('Erreur récupération patient:', error);
      toast.error('Impossible de récupérer les infos du patient');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.target);

    const payload = {
      patient: patientId,
      informationsMedicales: form.get('informations') || '',
      allergies: form.get('allergies')
        ? form.get('allergies').split(',').map(s => s.trim()).filter(Boolean)
        : [],
      observations: form.get('observations') || ''
    };

    try {
      const { data } = await API.post('/dossiers', payload);

      toast.success(data.message || 'Dossier créé avec succès');
      navigate(`/patients/${patientId}/dossier-view`);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        'Erreur lors de la création du dossier';
      toast.error(msg);
      console.error('Erreur création:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !patientData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Patient introuvable</h1>
          <button
            onClick={() => navigate('/')}
            className="mt-4 inline-flex items-center text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-1" /> Retour Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Créer un dossier médical
            </h1>
            <p className="text-gray-600 mt-1">
              Informations initiales pour{' '}
              <strong>
                {patientData.prenom} {patientData.nom}
              </strong>
            </p>
          </div>
          <button
            onClick={() => navigate(`/patients/${patientId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 bg-white px-4 py-2 rounded-lg shadow-sm"
          >
            <ArrowLeftIcon className="h-5 w-5" /> Annuler
          </button>
        </div>

        {/* Formulaire */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-md p-6 space-y-6"
        >
          {/* Antécédents médicaux */}
          <div>
            <label
              htmlFor="informations"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Antécédents médicaux
            </label>
            <textarea
              id="informations"
              name="informations"
              rows="4"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              placeholder="Décrivez les antécédents médicaux du patient..."
            />
          </div>

          {/* Allergies */}
          <div>
            <label
              htmlFor="allergies"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Allergies (séparées par des virgules)
            </label>
            <input
              type="text"
              id="allergies"
              name="allergies"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              placeholder="Ex: Pénicilline, Arachides, Pollen..."
            />
          </div>

          {/* Observations générales */}
          <div>
            <label
              htmlFor="observations"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Autres observations
            </label>
            <textarea
              id="observations"
              name="observations"
              rows="3"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              placeholder="Tout commentaire utile..."
            />
          </div>

          {/* Bouton Submit */}
          <div className="flex justify-end pt-4 border-t">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading ? 'Création en cours...' : 'Créer le dossier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateDossier;