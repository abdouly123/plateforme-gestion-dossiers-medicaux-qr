import { useState }      from 'react';
import { useNavigate }   from 'react-router-dom';
import axios             from 'axios';
import toast             from 'react-hot-toast';
import Navbar            from '../components/Navbar';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

// ✅ Champs du formulaire avec id/name/autocomplete
const CHAMPS = [
  { id: 'nom',           label: 'Nom',             type: 'text',   autoComplete: 'family-name',   required: true,  placeholder: 'Nom de famille' },
  { id: 'prenom',        label: 'Prénom',          type: 'text',   autoComplete: 'given-name',    required: true,  placeholder: 'Prénom' },
  { id: 'dateNaissance', label: 'Date naissance',  type: 'date',   autoComplete: 'bday',          required: true  },
  { id: 'telephone',     label: 'Téléphone',       type: 'tel',    autoComplete: 'tel',           required: true,  placeholder: '+213 XX XX XX XX' },
  { id: 'email',         label: 'Email',           type: 'email',  autoComplete: 'email',         required: false, placeholder: 'email@exemple.com' },
  { id: 'adresse',       label: 'Adresse',         type: 'text',   autoComplete: 'street-address',required: false, placeholder: 'Rue, numéro...' },
  { id: 'ville',         label: 'Ville',           type: 'text',   autoComplete: 'address-level2',required: false, placeholder: 'Alger...' },
  { id: 'codePostal',    label: 'Code Postal',     type: 'text',   autoComplete: 'postal-code',   required: false, placeholder: '16000' }
];

const SEXES          = ['Masculin', 'Féminin'];
const GROUPES_SANG   = ['A+','A-','B+','B-','AB+','AB-','O+','O-','Non déterminé'];

export default function AddPatient() {
  const navigate  = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState({});
  const [form,    setForm]    = useState({
    nom: '', prenom: '', dateNaissance: '', sexe: '',
    telephone: '', email: '', adresse: '', ville: '',
    codePostal: '', groupeSanguin: 'Non déterminé'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // ✅ Effacer l'erreur du champ modifié
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.nom.trim())       errs.nom           = 'Le nom est obligatoire';
    if (!form.prenom.trim())    errs.prenom        = 'Le prénom est obligatoire';
    if (!form.dateNaissance)    errs.dateNaissance = 'La date est obligatoire';
    if (!form.sexe)             errs.sexe          = 'Le sexe est obligatoire';
    if (!form.telephone.trim()) errs.telephone     = 'Le téléphone est obligatoire';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = 'Email invalide';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast.error('❌ Veuillez corriger les erreurs');
      return;
    }

    setLoading(true);
    try {
      const token    = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/patients`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('✅ Patient créé avec succès !');
        navigate('/patients', { state: { refresh: true } });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la création';
      toast.error(`❌ ${msg}`);
      if (err.response?.status === 401) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/patients')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 font-semibold transition"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Retour aux patients
          </button>
          <h1 className="text-3xl font-bold text-gray-900">➕ Nouveau Patient</h1>
          <p className="text-gray-600 mt-1">Remplissez les informations du patient</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">

          {/* ── Infos personnelles ── */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 pb-2 border-b">
              👤 Informations personnelles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Champs texte dynamiques */}
              {CHAMPS.slice(0, 2).map(({ id, label, type, autoComplete, required, placeholder }) => (
                <div key={id}>
                  <label
                    htmlFor={id}
                    className="block text-sm font-semibold text-gray-700 mb-1"
                  >
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  <input
                    id={id}
                    name={id}
                    type={type}
                    autoComplete={autoComplete}
                    value={form[id]}
                    onChange={handleChange}
                    required={required}
                    placeholder={placeholder}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500
                      focus:border-transparent transition ${
                        errors[id] ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                  />
                  {errors[id] && (
                    <p className="text-red-500 text-xs mt-1">{errors[id]}</p>
                  )}
                </div>
              ))}

              {/* Date de naissance */}
              <div>
                <label htmlFor="dateNaissance" className="block text-sm font-semibold text-gray-700 mb-1">
                  Date de naissance <span className="text-red-500">*</span>
                </label>
                <input
                  id="dateNaissance"
                  name="dateNaissance"
                  type="date"
                  autoComplete="bday"
                  value={form.dateNaissance}
                  onChange={handleChange}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500
                    focus:border-transparent transition ${
                      errors.dateNaissance ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                />
                {errors.dateNaissance && (
                  <p className="text-red-500 text-xs mt-1">{errors.dateNaissance}</p>
                )}
              </div>

              {/* Sexe */}
              <div>
                <label htmlFor="sexe" className="block text-sm font-semibold text-gray-700 mb-1">
                  Sexe <span className="text-red-500">*</span>
                </label>
                <select
                  id="sexe"
                  name="sexe"
                  autoComplete="sex"
                  value={form.sexe}
                  onChange={handleChange}
                  required
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500
                    focus:border-transparent transition ${
                      errors.sexe ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                >
                  <option value="">Sélectionner le sexe</option>
                  {SEXES.map(s => (
                    <option key={s} value={s}>
                      {s === 'Masculin' ? '👨' : '👩'} {s}
                    </option>
                  ))}
                </select>
                {errors.sexe && (
                  <p className="text-red-500 text-xs mt-1">{errors.sexe}</p>
                )}
              </div>

              {/* Groupe sanguin */}
              <div>
                <label htmlFor="groupeSanguin" className="block text-sm font-semibold text-gray-700 mb-1">
                  Groupe Sanguin
                </label>
                <select
                  id="groupeSanguin"
                  name="groupeSanguin"
                  autoComplete="off"
                  value={form.groupeSanguin}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                >
                  {GROUPES_SANG.map(g => (
                    <option key={g} value={g}>🩸 {g}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Contact ── */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 pb-2 border-b">
              📞 Contact
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CHAMPS.slice(3).map(({ id, label, type, autoComplete, required, placeholder }) => (
                <div key={id}>
                  <label
                    htmlFor={id}
                    className="block text-sm font-semibold text-gray-700 mb-1"
                  >
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  <input
                    id={id}
                    name={id}
                    type={type}
                    autoComplete={autoComplete}
                    value={form[id]}
                    onChange={handleChange}
                    required={required}
                    placeholder={placeholder}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500
                      focus:border-transparent transition ${
                        errors[id] ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                  />
                  {errors[id] && (
                    <p className="text-red-500 text-xs mt-1">{errors[id]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Boutons ── */}
          <div className="flex gap-4 justify-end">
            <button
              type="button"
              onClick={() => navigate('/patients')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg
                         font-semibold hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400
                         text-white rounded-lg font-semibold transition flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Enregistrement...
                </>
              ) : (
                '✅ Créer le patient'
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}