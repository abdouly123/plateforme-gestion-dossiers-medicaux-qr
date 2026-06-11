import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate }                   from 'react-router-dom';
// ✅ CHANGEMENT 1 : Utiliser l'instance API configurée (token auto)
import API                                           from '../services/api';
import toast                                         from 'react-hot-toast';
import Navbar                                        from '../components/Navbar';
import { exportPatientPDF }                          from '../utils/pdfGenerator';
import {
  ArrowLeftIcon, PencilIcon, TrashIcon, QrCodeIcon,
  DocumentDuplicateIcon, DocumentTextIcon,
  DocumentArrowDownIcon, PhoneIcon, EnvelopeIcon, MapPinIcon
} from '@heroicons/react/24/outline';

export default function PatientDetail() {
  const { id }                          = useParams();
  const navigate                        = useNavigate();
  const [patient, setPatient]           = useState(null);
  const [dossier, setDossier]           = useState(null);
  const [hasDossier, setHasDossier]     = useState(false);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  
  // ✅ CHANGEMENT 2 : États dédiés au QR Code
  const [qrCode, setQrCode]             = useState(null);
  const [qrLoading, setQrLoading]       = useState(false);

  const abortRef     = useRef(null);
  const hasFetchedRef = useRef(false);

  // ============================================================
  // ✅ Fetch Patient & Dossier
  // ============================================================
  const fetchPatientData = useCallback(async () => {
    if (!id) {
      setError('ID patient manquant');
      setLoading(false);
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);
      setQrCode(null); // Reset QR

      // ✅ CHANGEMENT 3 : Utiliser API (token injecté via intercepteur)
      const signal = abortRef.current.signal;
      const [patientRes, dossierRes] = await Promise.allSettled([
        API.get(`/patients/${id}`, { signal }),
        API.get(`/dossiers/patient/${id}`, { signal })
      ]);

      if (patientRes.status === 'fulfilled' && patientRes.value.data?.success) {
        const p = patientRes.value.data.data;
        setPatient(p);
        // Si le QR est déjà dans la réponse, on l'utilise
        if (p?.qrCode) setQrCode(p.qrCode);
      } else {
        setError('Patient non trouvé');
        setLoading(false);
        return;
      }

      if (
        dossierRes.status === 'fulfilled' &&
        dossierRes.value.data?.success &&
        dossierRes.value.data?.data
      ) {
        setDossier(dossierRes.value.data.data);
        setHasDossier(true);
      } else {
        setDossier(null);
        setHasDossier(false);
      }

    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err.response?.status === 401) {
        toast.error('❌ Session expirée');
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Erreur lors du chargement');
      }
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  // ✅ Fetch QR Code séparément s'il manque
  const fetchQrCode = useCallback(async () => {
    if (qrLoading || !id) return;
    setQrLoading(true);
    try {
      const { data } = await API.get(`/patients/${id}/qrcode`);
      if (data?.success && data?.data?.qrCode) {
        setQrCode(data.data.qrCode);
      } else {
        toast.error('⚠️ QR Code non généré par le serveur');
      }
    } catch {
      toast.error('❌ Impossible de charger le QR Code');
    } finally {
      setQrLoading(false);
    }
  }, [id, qrLoading]);

  // ✅ Montage unique
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchPatientData();
    return () => abortRef.current?.abort();
  }, [fetchPatientData]);

  // ✅ Si le patient est chargé mais sans QR, on le fetch
  useEffect(() => {
    if (patient && !qrCode && !qrLoading) {
      fetchQrCode();
    }
  }, [patient, qrCode, qrLoading, fetchQrCode]);

  // ✅ Recalcul si l'ID change
  useEffect(() => {
    hasFetchedRef.current = false;
  }, [id]);

  // ============================================================
  // ✅ Handlers
  // ============================================================
  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) return;
    try {
      await API.delete(`/patients/${id}`);
      toast.success('✅ Patient supprimé avec succès');
      navigate('/patients');
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('❌ Session expirée');
        navigate('/login');
      } else {
        toast.error(err.response?.data?.message || '❌ Erreur lors de la suppression');
      }
    }
  };

  const downloadQR = () => {
    if (!qrCode) { toast.error('❌ QR Code non disponible'); return; }
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `qr-${patient?.numeroPatient || 'patient'}.png`;
    link.click();
    toast.success('✅ QR Code téléchargé');
  };

  const copyNumber = () => {
    if (!patient?.numeroPatient) { toast.error('❌ Numéro non disponible'); return; }
    navigator.clipboard.writeText(patient.numeroPatient);
    toast.success('✅ Numéro copié !');
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return 'N/A';
    const today = new Date();
    const birth  = new Date(birthDate);
    let age      = today.getFullYear() - birth.getFullYear();
    const m      = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return isNaN(age) ? 'N/A' : age;
  };

  const handleExportPDF = async () => {
    try {
      await exportPatientPDF(patient);
      toast.success('✅ Fiche PDF générée !');
    } catch {
      toast.error('❌ Erreur lors de la génération du PDF');
    }
  };

  const handleDossierAction = () => {
    if (hasDossier) navigate(`/patients/${patient._id}/dossier`);
    else navigate(`/patients/${patient._id}/dossier/new`);
  };

  // ─── ÉTATS ───────────────────────────────────────────────
  if (loading) return (
    <>
      <Navbar />
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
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
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    </>
  );

  if (!patient) return null;

  // ─── RENDU PRINCIPAL ─────────────────────────────────────
  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <button onClick={() => navigate('/patients')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-semibold">
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Retour aux patients
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-500 px-6 py-8">
            <div className="flex items-start justify-between flex-col md:flex-row gap-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center shadow-lg">
                  <span className="text-3xl font-bold text-indigo-600">
                    {patient.nom?.charAt(0)}{patient.prenom?.charAt(0)}
                  </span>
                </div>
                <div className="text-white">
                  <h1 className="text-3xl font-bold">{patient.prenom} {patient.nom}</h1>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-indigo-100 font-mono text-sm">{patient.numeroPatient}</span>
                    <button onClick={copyNumber} className="text-indigo-100 hover:text-white transition">
                      <DocumentDuplicateIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    hasDossier ? 'bg-green-400 text-white' : 'bg-yellow-400 text-gray-800'
                  }`}>
                    {hasDossier ? '✅ Dossier médical créé' : '⚠️ Aucun dossier médical'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap justify-end">
                <button onClick={handleDossierAction}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition ${
                    hasDossier ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}>
                  <DocumentTextIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">{hasDossier ? 'Voir Dossier' : 'Créer Dossier'}</span>
                </button>
                <button onClick={() => navigate(`/patients/${patient._id}/edit`)}
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition">
                  <PencilIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Modifier</span>
                </button>
                <button onClick={handleDelete}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition">
                  <TrashIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Supprimer</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">👤 Infos Personnelles</h2>
                <div className="space-y-4">
                  {[
                    { label: 'Sexe', value: patient.sexe === 'Masculin' ? '👨 Masculin' : '👩 Féminin' },
                    { label: 'Âge', value: `${calculateAge(patient.dateNaissance)} ans` },
                    { label: 'Date de naissance', value: new Date(patient.dateNaissance).toLocaleDateString('fr-FR') },
                    { label: 'Groupe sanguin', value: `🩸 ${patient.groupeSanguin || 'Inconnu'}` }
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-sm text-gray-600 font-semibold">{label}</p>
                      <p className="text-gray-900 font-medium mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">📞 Contact</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <PhoneIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">Téléphone</p>
                      <p className="text-gray-900 font-medium mt-1">{patient.telephone || '-'}</p>
                    </div>
                  </div>
                  {patient.email && (
                    <div className="flex items-start gap-3">
                      <EnvelopeIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Email</p>
                        <p className="text-gray-900 font-medium mt-1 break-all">{patient.email}</p>
                      </div>
                    </div>
                  )}
                  {patient.adresse && (
                    <div className="flex items-start gap-3">
                      <MapPinIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Adresse</p>
                        <p className="text-gray-900 font-medium mt-1">{patient.adresse}</p>
                        <p className="text-gray-600 text-sm">{patient.codePostal} {patient.ville}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {hasDossier && dossier && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">📋 Résumé du Dossier Médical</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white rounded p-3 text-center"><p className="text-2xl font-bold text-blue-600">{dossier.consultations?.length || 0}</p><p className="text-gray-600">Consultations</p></div>
                  <div className="bg-white rounded p-3 text-center"><p className="text-2xl font-bold text-purple-600">{dossier.medicamentsActuels?.length || 0}</p><p className="text-gray-600">Médicaments</p></div>
                  <div className="bg-white rounded p-3 text-center"><p className="text-2xl font-bold text-orange-600">{dossier.examensComplementaires?.length || 0}</p><p className="text-gray-600">Examens</p></div>
                  <div className="bg-white rounded p-3 text-center"><p className="text-2xl font-bold text-red-600">{dossier.diagnostics?.length || 0}</p><p className="text-gray-600">Diagnostics</p></div>
                </div>
                <button onClick={() => navigate(`/patients/${patient._id}/dossier`)}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition">
                  📋 Voir le dossier complet
                </button>
              </div>
            )}

            {!hasDossier && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">⚠️ Aucun dossier médical</h2>
                <p className="text-gray-600 mb-4">Ce patient n'a pas encore de dossier médical.</p>
                <button onClick={() => navigate(`/patients/${patient._id}/dossier/new`)}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition">
                  ➕ Créer le dossier médical
                </button>
              </div>
            )}

            {/* ✅ CHANGEMENT 4 : Section QR Code toujours visible + fallback */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-8 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">📱 Code QR Patient</h2>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center min-h-[12rem] min-w-[12rem]">
                  {qrLoading ? (
                    <div className="flex flex-col items-center text-gray-400">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-2" />
                      <span className="text-sm">Chargement...</span>
                    </div>
                  ) : qrCode ? (
                    <img src={qrCode} alt="QR Code" className="h-48 w-48 object-contain" />
                  ) : (
                    <div className="text-center text-gray-400">
                      <QrCodeIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">QR Code indisponible</p>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-gray-700 mb-4">
                    Ce code QR permet un accès rapide aux informations de ce patient.
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <button onClick={downloadQR} disabled={!qrCode}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold transition">
                      <QrCodeIcon className="h-5 w-5" /> Télécharger QR
                    </button>
                    <button onClick={handleExportPDF}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold transition">
                      <DocumentArrowDownIcon className="h-5 w-5" /> Exporter PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">⚡ Actions rapides</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { emoji: '📋', label: 'Dossier', sub: 'Médical',    action: handleDossierAction,                            color: 'green'  },
              { emoji: '✏️', label: 'Modifier', sub: 'Infos',     action: () => navigate(`/patients/${patient._id}/edit`), color: 'indigo' },
              { emoji: '📱', label: 'Scanner',  sub: 'QR Code',   action: () => navigate('/scanner'),                     color: 'orange' },
              { emoji: '📄', label: 'PDF',      sub: 'Exporter',  action: handleExportPDF,                                color: 'red'    }
            ].map(({ emoji, label, sub, action, color }) => (
              <button key={label} onClick={action}
                className={`bg-${color}-50 border-2 border-${color}-300 hover:border-${color}-500
                           hover:shadow-lg p-6 rounded-lg transition text-center`}>
                <p className="text-3xl mb-2">{emoji}</p>
                <p className="font-semibold text-gray-900 text-sm">{label}</p>
                <p className="text-xs text-gray-600 mt-1">{sub}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-gray-100 rounded-lg p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {[
              { label: 'Créé le', value: new Date(patient.createdAt).toLocaleDateString('fr-FR') },
              { label: 'Modifié le', value: new Date(patient.updatedAt).toLocaleDateString('fr-FR') },
              { label: 'N° Patient', value: patient.numeroPatient, mono: true },
              { label: 'ID', value: patient._id, mono: true, truncate: true }
            ].map(({ label, value, mono, truncate }) => (
              <div key={label}>
                <p className="text-gray-600 font-semibold">{label}</p>
                <p className={`text-gray-900 ${mono ? 'font-mono text-xs' : ''} ${truncate ? 'truncate' : ''}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}