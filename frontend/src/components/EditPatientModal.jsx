import { useState } from 'react';
import { updatePatient } from '../services/patient.service';
import toast from 'react-hot-toast';

function EditPatientModal({ patient, closeModal, refreshPatients }) {
  const [formData, setFormData] = useState({
    nom:            patient.nom            || '',
    prenom:         patient.prenom         || '',
    telephone:      patient.telephone      || '',
    sexe:           patient.sexe           || '',
    adresse:        patient.adresse        || '',
    dateNaissance:  patient.dateNaissance
      ? patient.dateNaissance.substring(0, 10)
      : ''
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
      await updatePatient(patient._id, formData);
      refreshPatients();
      closeModal();
    } catch (error) {
      const message = error.response?.data?.message || 'Une erreur est survenue lors de la modification.';
      toast.error(`❌ ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full border border-gray-300 px-3 py-2 rounded-lg ' +
                   'focus:ring-2 focus:ring-blue-500 focus:border-transparent';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl w-[500px] shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">✏️ Modifier Patient</h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* ✅ Nom */}
          <div>
            <label htmlFor="edit-nom" className="block text-sm font-semibold text-gray-700 mb-1">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-nom"
              name="nom"
              type="text"
              autoComplete="family-name"
              value={formData.nom}
              onChange={handleChange}
              required
              className={inputCls}
            />
          </div>

          {/* ✅ Prénom */}
          <div>
            <label htmlFor="edit-prenom" className="block text-sm font-semibold text-gray-700 mb-1">
              Prénom <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-prenom"
              name="prenom"
              type="text"
              autoComplete="given-name"
              value={formData.prenom}
              onChange={handleChange}
              required
              className={inputCls}
            />
          </div>

          {/* ✅ Téléphone */}
          <div>
            <label htmlFor="edit-telephone" className="block text-sm font-semibold text-gray-700 mb-1">
              Téléphone <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-telephone"
              name="telephone"
              type="tel"
              autoComplete="tel"
              value={formData.telephone}
              onChange={handleChange}
              required
              className={inputCls}
            />
          </div>

          {/* ✅ Sexe */}
          <div>
            <label htmlFor="edit-sexe" className="block text-sm font-semibold text-gray-700 mb-1">
              Sexe <span className="text-red-500">*</span>
            </label>
            <select
              id="edit-sexe"
              name="sexe"
              autoComplete="sex"
              value={formData.sexe}
              onChange={handleChange}
              className={inputCls}
            >
              <option value="">Sélectionner</option>
              <option value="Masculin">👨 Masculin</option>
              <option value="Féminin">👩 Féminin</option>
            </select>
          </div>

          {/* ✅ Adresse */}
          <div>
            <label htmlFor="edit-adresse" className="block text-sm font-semibold text-gray-700 mb-1">
              Adresse
            </label>
            <input
              id="edit-adresse"
              name="adresse"
              type="text"
              autoComplete="street-address"
              value={formData.adresse}
              onChange={handleChange}
              className={inputCls}
            />
          </div>

          {/* ✅ Date de naissance */}
          <div>
            <label htmlFor="edit-dateNaissance" className="block text-sm font-semibold text-gray-700 mb-1">
              Date de naissance
            </label>
            <input
              id="edit-dateNaissance"
              name="dateNaissance"
              type="date"
              autoComplete="bday"
              value={formData.dateNaissance}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={inputCls}
            />
          </div>

          {/* Boutons */}
          <div className="flex gap-4 pt-2 justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="px-6 py-2 bg-gray-500 hover:bg-gray-600
                         text-white font-semibold rounded-lg transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold rounded-lg transition"
            >
              {loading ? '⏳ Modification...' : '✅ Modifier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPatientModal;