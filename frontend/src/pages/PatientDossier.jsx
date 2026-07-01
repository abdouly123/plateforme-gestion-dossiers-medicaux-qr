import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate }                    from 'react-router-dom';
import axios                                          from 'axios';
import toast                                          from 'react-hot-toast';
import Navbar                                         from '../components/Navbar';
import { exportDossierPDF, exportConsultationPDF }   from '../utils/pdfGenerator';
import {
  ArrowLeftIcon, PlusIcon,
  TrashIcon, DocumentArrowDownIcon
} from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

const FORM_INITIAL = {
  motif: '', symtomes: '', examenClinique: '',
  diagnostic: '', ordonnance: '', prochainRDV: '', notes: ''
};

export default function PatientDossier() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const fetchedRef  = useRef(false);

  const [patient,     setPatient]     = useState(null);
  const [dossier,     setDossier]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [submitting,  setSubmitting]  = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [formData,    setFormData]    = useState(FORM_INITIAL);

  // ============================================================
  // ✅ Chargement — une seule fois, 2 requêtes parallèles
  // ============================================================
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token   = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      const headers = { Authorization: `Bearer ${token}` };

      const [patientRes, dossierRes] = await Promise.allSettled([
        axios.get(`${API_URL}/patients/${id}`,          { headers }),
        axios.get(`${API_URL}/dossiers/patient/${id}`,  { headers })
      ]);

      if (patientRes.status === 'fulfilled' && patientRes.value.data?.success) {
        setPatient(patientRes.value.data.data);
      } else {
        toast.error('❌ Patient non trouvé');
        navigate('/patients');
        return;
      }

      if (
        dossierRes.status === 'fulfilled' &&
        dossierRes.value.data?.success &&
        dossierRes.value.data?.data
      ) {
        setDossier(dossierRes.value.data.data);
      } else {
        setDossier(null);
      }

    } catch (err) {
      if (err.response?.status === 401) navigate('/login');
      else toast.error('❌ Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchData();
  }, [fetchData]);

  // ============================================================
  // ✅ Handlers
  // ============================================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddConsultation = async (e) => {
    e.preventDefault();
    if (!formData.motif.trim()) {
      toast.error('❌ Le motif est obligatoire');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const user  = JSON.parse(localStorage.getItem('user') || '{}');

      await axios.post(
        `${API_URL}/consultations`,
        {
          patient:        id,
          dossier:        dossier?._id,
          motif:          formData.motif,
          symtomes:       formData.symtomes,
          examenClinique: formData.examenClinique,
          diagnostic:     formData.diagnostic,
          ordonnance:     formData.ordonnance,
          prochainRDV:    formData.prochainRDV,
          notes:          formData.notes,
          medecin:        user?.nom || 'Dr. Inconnu'
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('✅ Consultation ajoutée !');
      setFormData(FORM_INITIAL);
      setFormVisible(false);
      fetchedRef.current = false;
      fetchData();

    } catch (err) {
      if (err.response?.status === 401) navigate('/login');
      else toast.error("❌ Erreur lors de l'ajout");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConsultation = async (consultationId) => {
    if (!window.confirm('Supprimer cette consultation ?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/consultations/${consultationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('✅ Consultation supprimée');
      fetchedRef.current = false;
      fetchData();
    } catch {
      toast.error('❌ Erreur lors de la suppression');
    }
  };

  const handleExportDossier = async () => {
    try {
      await exportDossierPDF(patient, dossier);
      toast.success('✅ PDF généré !');
    } catch {
      toast.error("❌ Erreur export PDF");
    }
  };

  const handleExportConsultation = async (consultation) => {
    try {
      await exportConsultationPDF(patient, consultation);
      toast.success('✅ PDF généré !');
    } catch {
      toast.error("❌ Erreur export PDF");
    }
  };

  // ─── LOADER ──────────────────────────────────────────────────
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

  if (!patient) return null;

  // ─── CLASSE COMMUNE ──────────────────────────────────────────
  const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg ' +
                   'focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
                   'focus:border-transparent';

  // ─── RENDU ───────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Retour */}
        <button
          onClick={() => navigate(`/patients/${id}`)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-semibold"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Retour au patient
        </button>

        {/* Card principale */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">

          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-500 px-6 py-8">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white">📋 Dossier Médical</h1>
                <p className="text-indigo-100 mt-2">{patient.prenom} {patient.nom}</p>
                <p className="text-indigo-200 text-sm">N° {patient.numeroPatient}</p>
              </div>
              {dossier && (
                <button
                  onClick={handleExportDossier}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-3
                             rounded-lg flex items-center gap-2 font-semibold transition"
                >
                  <DocumentArrowDownIcon className="h-5 w-5" />
                  Exporter PDF
                </button>
              )}
            </div>
          </div>

          {/* Contenu */}
          <div className="p-6 md:p-8">
            {!dossier ? (
              /* Pas de dossier */
              <div className="text-center py-12">
                <p className="text-5xl mb-4">📋</p>
                <p className="text-gray-600 text-lg mb-6">
                  Aucun dossier médical pour ce patient.
                </p>
                <button
                  onClick={() => navigate(`/patients/${id}/dossier/new`)}
                  className="bg-green-600 hover:bg-green-700 text-white
                             px-6 py-3 rounded-lg font-semibold transition"
                >
                  ➕ Créer un dossier
                </button>
              </div>
            ) : (
              <>
                {/* Infos médicales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">⚕️ Infos Médicales</h2>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500 font-semibold">Groupe sanguin</p>
                        <p className="text-gray-900 font-medium">{patient.groupeSanguin || '—'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 font-semibold">Allergies</p>
                        <p className="text-gray-900">
                          {patient.allergies?.length > 0
                            ? patient.allergies.join(', ')
                            : 'Aucune'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">📜 Antécédents</h2>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500 font-semibold">Personnels</p>
                        <p className="text-gray-900">
                          {dossier.antecedentsPersonnels || 'Aucun enregistré'}
                        </p>
                      </div>
                      {dossier.antecedentsFamiliaux && (
                        <div>
                          <p className="text-sm text-gray-500 font-semibold">Familiaux</p>
                          <p className="text-gray-900">{dossier.antecedentsFamiliaux}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Médicaments */}
                {dossier.medicamentsActuels?.length > 0 && (
                  <div className="bg-blue-50 rounded-lg p-6 mb-8 border-l-4 border-blue-600">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">💊 Médicaments Actuels</h3>
                    <div className="space-y-2">
                      {dossier.medicamentsActuels.map((med, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-blue-100">
                          <p className="font-semibold text-gray-900">{med.nom}</p>
                          <p className="text-sm text-gray-500">{med.dosage} — {med.frequence}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Examens */}
                {dossier.examensComplementaires?.length > 0 && (
                  <div className="bg-purple-50 rounded-lg p-6 mb-8 border-l-4 border-purple-600">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">🔬 Examens</h3>
                    <div className="space-y-3">
                      {dossier.examensComplementaires.map((exam, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg">
                          <p className="font-semibold">{exam.type}</p>
                          <p className="text-sm text-gray-500">
                            📅 {new Date(exam.date).toLocaleDateString('fr-FR')}
                          </p>
                          {exam.resultats && <p className="text-gray-700 mt-1">{exam.resultats}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Diagnostics */}
                {dossier.diagnostics?.length > 0 && (
                  <div className="bg-red-50 rounded-lg p-6 mb-8 border-l-4 border-red-600">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">🩺 Diagnostics</h3>
                    <div className="space-y-2">
                      {dossier.diagnostics.map((diag, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg">
                          <p className="font-semibold">{diag.diagnostic}</p>
                          <p className="text-sm text-gray-500">
                            📅 {new Date(diag.date).toLocaleDateString('fr-FR')}
                            {diag.cim10 && ` — CIM-10: ${diag.cim10}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ══════════════════════════════════════════════ */}
                {/* Consultations */}
                {/* ══════════════════════════════════════════════ */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6 pb-3 border-b-2 border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-900">
                      📅 Consultations ({dossier.consultations?.length || 0})
                    </h3>
                    <button
                      onClick={() => setFormVisible(v => !v)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2
                                 rounded-lg flex items-center gap-2 font-semibold transition"
                    >
                      <PlusIcon className="h-5 w-5" />
                      {formVisible ? 'Fermer' : 'Ajouter'}
                    </button>
                  </div>

                  {/* ✅ Formulaire nouvelle consultation */}
                  {formVisible && (
                    <form
                      onSubmit={handleAddConsultation}
                      noValidate
                      className="bg-blue-50 rounded-lg p-6 mb-6 border-2 border-blue-300"
                    >
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">
                        ➕ Nouvelle Consultation
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

                        {/* ✅ Motif */}
                        <div>
                          <label
                            htmlFor="consult-motif"
                            className="block text-sm font-semibold text-gray-700 mb-1"
                          >
                            Motif <span className="text-red-500">*</span>
                          </label>
                          <input
                            id="consult-motif"
                            name="motif"
                            type="text"
                            autoComplete="off"
                            value={formData.motif}
                            onChange={handleInputChange}
                            required
                            placeholder="Ex: Consultation générale"
                            className={inputCls}
                          />
                        </div>

                        {/* ✅ Prochain RDV */}
                        <div>
                          <label
                            htmlFor="consult-rdv"
                            className="block text-sm font-semibold text-gray-700 mb-1"
                          >
                            Prochain RDV
                          </label>
                          <input
                            id="consult-rdv"
                            name="prochainRDV"
                            type="date"
                            autoComplete="off"
                            value={formData.prochainRDV}
                            onChange={handleInputChange}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      {/* ✅ Symptômes */}
                      <div className="mb-4">
                        <label
                          htmlFor="consult-symtomes"
                          className="block text-sm font-semibold text-gray-700 mb-1"
                        >
                          Symptômes
                        </label>
                        <textarea
                          id="consult-symtomes"
                          name="symtomes"
                          autoComplete="off"
                          value={formData.symtomes}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="Décrivez les symptômes..."
                          className={inputCls}
                        />
                      </div>

                      {/* ✅ Examen clinique */}
                      <div className="mb-4">
                        <label
                          htmlFor="consult-examen"
                          className="block text-sm font-semibold text-gray-700 mb-1"
                        >
                          Examen Clinique
                        </label>
                        <textarea
                          id="consult-examen"
                          name="examenClinique"
                          autoComplete="off"
                          value={formData.examenClinique}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="Résultats de l'examen..."
                          className={inputCls}
                        />
                      </div>

                      {/* ✅ Diagnostic */}
                      <div className="mb-4">
                        <label
                          htmlFor="consult-diagnostic"
                          className="block text-sm font-semibold text-gray-700 mb-1"
                        >
                          Diagnostic
                        </label>
                        <textarea
                          id="consult-diagnostic"
                          name="diagnostic"
                          autoComplete="off"
                          value={formData.diagnostic}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="Diagnostic..."
                          className={inputCls}
                        />
                      </div>

                      {/* ✅ Ordonnance */}
                      <div className="mb-4">
                        <label
                          htmlFor="consult-ordonnance"
                          className="block text-sm font-semibold text-gray-700 mb-1"
                        >
                          Ordonnance
                        </label>
                        <textarea
                          id="consult-ordonnance"
                          name="ordonnance"
                          autoComplete="off"
                          value={formData.ordonnance}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="Ordonnance..."
                          className={inputCls}
                        />
                      </div>

                      {/* ✅ Notes */}
                      <div className="mb-4">
                        <label
                          htmlFor="consult-notes"
                          className="block text-sm font-semibold text-gray-700 mb-1"
                        >
                          Notes
                        </label>
                        <textarea
                          id="consult-notes"
                          name="notes"
                          autoComplete="off"
                          value={formData.notes}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="Notes complémentaires..."
                          className={inputCls}
                        />
                      </div>

                      {/* Boutons */}
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="bg-green-600 hover:bg-green-700 disabled:bg-green-400
                                     text-white px-6 py-2 rounded-lg font-semibold transition
                                     flex items-center gap-2"
                        >
                          {submitting ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4
                                              border-b-2 border-white" />
                              Enregistrement...
                            </>
                          ) : '✅ Enregistrer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setFormVisible(false); setFormData(FORM_INITIAL); }}
                          className="bg-gray-400 hover:bg-gray-500 text-white
                                     px-6 py-2 rounded-lg font-semibold transition"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Liste des consultations */}
                  {dossier.consultations?.length > 0 ? (
                    <div className="space-y-4">
                      {dossier.consultations.map((c) => (
                        <div
                          key={c._id}
                          className="border border-gray-200 rounded-lg p-6
                                     hover:shadow-md transition"
                        >
                          <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
                            <div>
                              <p className="font-semibold text-lg text-gray-900">{c.motif}</p>
                              <p className="text-sm text-gray-500 mt-1">
                                📅 {new Date(c.date).toLocaleDateString('fr-FR')}
                                {c.medecin && ` — Dr. ${c.medecin}`}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleExportConsultation(c)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                                title="Exporter PDF"
                              >
                                <DocumentArrowDownIcon className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteConsultation(c._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                                title="Supprimer"
                              >
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </div>
                          </div>

                          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                            {[
                              { label: 'Symptômes',       value: c.symtomes       },
                              { label: 'Examen clinique', value: c.examenClinique  },
                              { label: 'Diagnostic',      value: c.diagnostic      },
                              { label: 'Ordonnance',      value: c.ordonnance      },
                              { label: 'Notes',           value: c.notes           }
                            ].filter(f => f.value).map(({ label, value }) => (
                              <div key={label}>
                                <p className="text-sm text-gray-500 font-semibold">{label}</p>
                                <p className="text-gray-900">{value}</p>
                              </div>
                            ))}

                            {c.prochainRDV && (
                              <div>
                                <p className="text-sm text-gray-500 font-semibold">Prochain RDV</p>
                                <p className="text-gray-900">
                                  📅 {new Date(c.prochainRDV).toLocaleDateString('fr-FR')}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <p className="text-4xl mb-2">📅</p>
                      <p>Aucune consultation enregistrée</p>
                    </div>
                  )}
                </div>

                {/* Notes générales */}
                {dossier.notes && (
                  <div className="bg-yellow-50 rounded-lg p-6 border-l-4 border-yellow-500">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">📝 Notes Générales</h3>
                    <p className="text-gray-900 whitespace-pre-wrap">{dossier.notes}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        {dossier && (
          <div className="bg-gray-100 rounded-lg p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {[
                { label: 'Créé le',    value: new Date(dossier.createdAt).toLocaleDateString('fr-FR') },
                { label: 'Modifié le', value: new Date(dossier.updatedAt).toLocaleDateString('fr-FR') },
                { label: 'Médecin',    value: dossier.medecin
                    ? `${dossier.medecin.prenom} ${dossier.medecin.nom}`
                    : 'Non assigné' }
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-gray-500 font-semibold">{label}</p>
                  <p className="text-gray-900">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}