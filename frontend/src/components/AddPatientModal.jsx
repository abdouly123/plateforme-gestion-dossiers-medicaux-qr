import { useState } from 'react';
import { createPatient } from '../services/patient.service';
import toast from 'react-hot-toast';

function AddPatientModal({ closeModal, refreshPatients }) {
  const [formData, setFormData] = useState({
    nom: '', prenom: '', telephone: '',
    sexe: '', adresse: '', dateNaissance: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createPatient(formData);
      refreshPatients();
      closeModal();
    } catch (error) {
      const message = error.response?.data?.message || 'Une erreur est survenue lors de l\'ajout du patient.';
      toast.error(`❌ ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-xl w-[500px] shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">➕ Ajouter Patient</h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* ✅ Nom */}
          <div>
            <label htmlFor="modal-nom" className="block text-sm font-semibold text-gray-700 mb-1">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              id="modal-nom"
              name="nom"
              type="text"
              autoComplete="family-name"
              value={formData.nom}
              onChange={handleChange}
              required
              placeholder="Nom de famille"
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* ✅ Prénom */}
          <div>
            <label htmlFor="modal-prenom" className="block text-sm font-semibold text-gray-700 mb-1">
              Prénom <span className="text-red-500">*</span>
            </label>
            <input
              id="modal-prenom"
              name="prenom"
              type="text"
              autoComplete="given-name"
              value={formData.prenom}
              onChange={handleChange}
              required
              placeholder="Prénom"
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* ✅ Téléphone */}
          <div>
            <label htmlFor="modal-telephone" className="block text-sm font-semibold text-gray-700 mb-1">
              Téléphone <span className="text-red-500">*</span>
            </label>
            <input
              id="modal-telephone"
              name="telephone"
              type="tel"
              autoComplete="tel"
              value={formData.telephone}
              onChange={handleChange}
              required
              placeholder="+213 XX XX XX XX"
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* ✅ Date de naissance */}
          <div>
            <label htmlFor="modal-dateNaissance" className="block text-sm font-semibold text-gray-700 mb-1">
              Date de naissance <span className="text-red-500">*</span>
            </label>
            <input
              id="modal-dateNaissance"
              name="dateNaissance"
              type="date"
              autoComplete="bday"
              value={formData.dateNaissance}
              onChange={handleChange}
              required
              max={new Date().toISOString().split('T')[0]}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* ✅ Sexe */}
          <div>
            <label htmlFor="modal-sexe" className="block text-sm font-semibold text-gray-700 mb-1">
              Sexe <span className="text-red-500">*</span>
            </label>
            <select
              id="modal-sexe"
              name="sexe"
              autoComplete="sex"
              value={formData.sexe}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner le sexe</option>
              <option value="Masculin">👨 Masculin</option>
              <option value="Féminin">👩 Féminin</option>
            </select>
          </div>

          {/* ✅ Adresse */}
          <div>
            <label htmlFor="modal-adresse" className="block text-sm font-semibold text-gray-700 mb-1">
              Adresse
            </label>
            <input
              id="modal-adresse"
              name="adresse"
              type="text"
              autoComplete="street-address"
              value={formData.adresse}
              onChange={handleChange}
              placeholder="Rue, numéro..."
              className="w-full border border-gray-300 px-3 py-2 rounded-lg
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Boutons */}
          <div className="flex gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold py-2 rounded-lg transition"
            >
              {loading ? '⏳ Ajout...' : '✅ Ajouter'}
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 bg-gray-500 hover:bg-gray-600
                         text-white font-semibold py-2 rounded-lg transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPatientModal;