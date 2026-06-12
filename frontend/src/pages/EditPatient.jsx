import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate }       from 'react-router-dom';
import API                              from '../services/api'; // ✅ Utiliser l'instance API configurée
import toast                            from 'react-hot-toast';
import Navbar                           from '../components/Navbar';
import { ArrowLeftIcon }                from '@heroicons/react/24/outline';

const SEXES        = ['Masculin', 'Féminin'];
const GROUPES_SANG = ['A+','A-','B+','B-','AB+','AB-','O+','O-','Non déterminé'];

export default function EditPatient() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [loading,   setLoading]   = useState(false);
  const [fetching,  setFetching]  = useState(true);
  const [errors,    setErrors]    = useState({});
  const [form,      setForm]      = useState({
    nom: '', prenom: '', dateNaissance: '', sexe: '',
    telephone: '', email: '', adresse: '', ville: '',
    codePostal: '', groupeSanguin: 'Non déterminé'
  });

  // ✅ Charger le patient une seule fois
  useEffect(() => {
    // Le contrôleur d'annulation est local au `useEffect`
    const abortController = new AbortController();

    // ✅ Variable pour suivre si le composant est toujours monté
    let isMounted = true;

    const fetchPatient = async () => {
      try {
        const { data } = await API.get(`/patients/${id}`, {
          signal: abortController.signal
        });

        if (data.success && data.data) {
          // ✅ Ne met à jour l'état que si le composant est monté
          if (!isMounted) return;
          const p = data.data; // Renommer pour plus de clarté
          setForm({
            nom:           p.nom           || '',
            prenom:        p.prenom        || '',
            dateNaissance: p.dateNaissance
              ? new Date(p.dateNaissance).toISOString().split('T')[0]
              : '',
            sexe:          p.sexe          || '',
            telephone:     p.telephone     || '',
            email:         p.email         || '',
            adresse:       p.adresse       || '',
            ville:         p.ville         || '',
            codePostal:    p.codePostal    || '',
            groupeSanguin: p.groupeSanguin || 'Non déterminé'
          });
        }
      } catch (err) {
        // ✅ Ignorer silencieusement l'erreur d'annulation
        if (err.name === 'CanceledError') return;

        // ✅ Ne pas afficher d'erreur si le composant est démonté
        if (isMounted) {
          toast.error('❌ Erreur chargement patient');
          navigate('/patients');
        }
      } finally {
        if (isMounted) {
          setFetching(false);
        }
      }
    };

    fetchPatient();

    // ✅ Fonction de nettoyage qui annule la requête si le composant est démonté
    return () => { isMounted = false; abortController.abort(); };
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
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
      const response = await API.put(`/patients/${id}`, form, {
      });

      if (response.data.success) {
        toast.success('✅ Patient modifié avec succès !');
        navigate(`/patients/${id}`, { state: { refresh: true } });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la modification';
      toast.error(`❌ ${msg}`);
      if (err.response?.status === 401) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  // ─── ÉTATS ─────────────────────────────────────────────────
  if (fetching) return (
    <>
      <Navbar />
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    </>
  );

  // ─── RENDU ─────────────────────────────────────────────────
  const inputClass = (field) =>
    `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500
     focus:border-transparent transition ${
       errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-300'
     }`;

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/patients/${id}`)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 font-semibold"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Retour au patient
          </button>
          <h1 className="text-3xl font-bold text-gray-900">✏️ Modifier le Patient</h1>
          <p className="text-gray-600 mt-1">Modifiez les informations du patient</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">

          {/* ── Infos personnelles ── */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 pb-2 border-b">
              👤 Informations personnelles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Nom */}
              <div>
                <label htmlFor="nom" className="block text-sm font-semibold text-gray-700 mb-1">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  id="nom" name="nom" type="text"
                  autoComplete="family-name"
                  value={form.nom} onChange={handleChange}
                  required placeholder="Nom de famille"
                  className={inputClass('nom')}
                />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              {/* Prénom */}
              <div>
                <label htmlFor="prenom" className="block text-sm font-semibold text-gray-700 mb-1">
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input
                  id="prenom" name="prenom" type="text"
                  autoComplete="given-name"
                  value={form.prenom} onChange={handleChange}
                  required placeholder="Prénom"
                  className={inputClass('prenom')}
                />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>

              {/* Date naissance */}
              <div>
                <label htmlFor="dateNaissance" className="block text-sm font-semibold text-gray-700 mb-1">
                  Date de naissance <span className="text-red-500">*</span>
                </label>
                <input
                  id="dateNaissance" name="dateNaissance" type="date"
                  autoComplete="bday"
                  value={form.dateNaissance} onChange={handleChange}
                  required max={new Date().toISOString().split('T')[0]}
                  className={inputClass('dateNaissance')}
                />
                {errors.dateNaissance && <p className="text-red-500 text-xs mt-1">{errors.dateNaissance}</p>}
              </div>

              {/* Sexe */}
              <div>
                <label htmlFor="sexe" className="block text-sm font-semibold text-gray-700 mb-1">
                  Sexe <span className="text-red-500">*</span>
                </label>
                <select
                  id="sexe" name="sexe"
                  autoComplete="sex"
                  value={form.sexe} onChange={handleChange} required
                  className={inputClass('sexe')}
                >
                  <option value="">Sélectionner le sexe</option>
                  {SEXES.map(s => (
                    <option key={s} value={s}>{s === 'Masculin' ? '👨' : '👩'} {s}</option>
                  ))}
                </select>
                {errors.sexe && <p className="text-red-500 text-xs mt-1">{errors.sexe}</p>}
              </div>

              {/* Groupe sanguin */}
              <div className="md:col-span-2">
                <label htmlFor="groupeSanguin" className="block text-sm font-semibold text-gray-700 mb-1">
                  Groupe Sanguin
                </label>
                <select
                  id="groupeSanguin" name="groupeSanguin"
                  autoComplete="off"
                  value={form.groupeSanguin} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg
                             focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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

              {/* Téléphone */}
              <div>
                <label htmlFor="telephone" className="block text-sm font-semibold text-gray-700 mb-1">
                  Téléphone <span className="text-red-500">*</span>
                </label>
                <input
                  id="telephone" name="telephone" type="tel"
                  autoComplete="tel"
                  value={form.telephone} onChange={handleChange}
                  required placeholder="+213 XX XX XX XX"
                  className={inputClass('telephone')}
                />
                {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email" name="email" type="email"
                  autoComplete="email"
                  value={form.email} onChange={handleChange}
                  placeholder="email@exemple.com"
                  className={inputClass('email')}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Adresse */}
              <div className="md:col-span-2">
                <label htmlFor="adresse" className="block text-sm font-semibold text-gray-700 mb-1">
                  Adresse
                </label>
                <input
                  id="adresse" name="adresse" type="text"
                  autoComplete="street-address"
                  value={form.adresse} onChange={handleChange}
                  placeholder="Rue, numéro..."
                  className={inputClass('adresse')}
                />
              </div>

              {/* Ville */}
              <div>
                <label htmlFor="ville" className="block text-sm font-semibold text-gray-700 mb-1">
                  Ville
                </label>
                <input
                  id="ville" name="ville" type="text"
                  autoComplete="address-level2"
                  value={form.ville} onChange={handleChange}
                  placeholder="Alger..."
                  className={inputClass('ville')}
                />
              </div>

              {/* Code postal */}
              <div>
                <label htmlFor="codePostal" className="block text-sm font-semibold text-gray-700 mb-1">
                  Code Postal
                </label>
                <input
                  id="codePostal" name="codePostal" type="text"
                  autoComplete="postal-code"
                  value={form.codePostal} onChange={handleChange}
                  placeholder="16000"
                  className={inputClass('codePostal')}
                />
              </div>
            </div>
          </div>

          {/* ── Boutons ── */}
          <div className="flex gap-4 justify-end">
            <button
              type="button"
              onClick={() => navigate(`/patients/${id}`)}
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
                '✅ Sauvegarder les modifications'
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}