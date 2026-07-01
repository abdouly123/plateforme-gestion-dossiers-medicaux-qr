import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { exportPatientPDF } from '../utils/pdfGenerator';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  QrCodeIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  DocumentArrowDownIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [qrCode, setQrCode] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);

  const hasFetchedRef = useRef(false);

  // Réinitialiser le flag si l'id change
  useEffect(() => {
    hasFetchedRef.current = false;
  }, [id]);

  // ============================================================
  // Fetch patient + dossier
  // ============================================================
  const fetchPatientData = useCallback(async () => {
    if (!id) {
      setError('ID patient manquant');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setQrCode(null);

      // 1) Essayer de récupérer le dossier
      try {
        const { data } = await API.get(`/dossiers/patient/${id}`);

        if (data?.success && data?.data) {
          setDossier(data.data);

          if (data.data.patient?.qrCode) {
            setQrCode(data.data.patient.qrCode);
          }

          return;
        }
      } catch (dossierErr) {
        // Si le dossier n'existe pas, on charge directement le patient
        if (dossierErr.response?.status !== 404) {
          throw dossierErr;
        }
      }

      // 2) Fallback : charger le patient et marquer dossier vide
      const patientRes = await API.get(`/patients/${id}`);
      const patient = patientRes?.data?.data || patientRes?.data;

      if (!patient) {
        throw new Error('Patient introuvable');
      }

      setDossier({
        isNew: true,
        patient,
        consultations: [],
        medicamentsActuels: [],
        examensComplementaires: [],
        diagnostics: [],
      });

      if (patient.qrCode) {
        setQrCode(patient.qrCode);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('❌ Session expirée');
        navigate('/login');
      } else if (err.response?.status === 404) {
        setError(err.response?.data?.message || 'Patient introuvable');
      } else {
        setError(err.response?.data?.message || 'Erreur lors du chargement');
      }
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  // Charger une seule fois
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchPatientData();
  }, [fetchPatientData]);

  // Charger le QR code si nécessaire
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
    } catch (err) {
      toast.error(
        err.response?.data?.message || '❌ Impossible de charger le QR Code'
      );
    } finally {
      setQrLoading(false);
    }
  }, [id, qrLoading]);

  useEffect(() => {
    if (dossier?.patient && !qrCode && !qrLoading) {
      fetchQrCode();
    }
  }, [dossier, qrCode, qrLoading, fetchQrCode]);

  // ============================================================
  // Handlers
  // ============================================================
  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) {
      return;
    }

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
    if (!qrCode) {
      toast.error('❌ QR Code non disponible');
      return;
    }

    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `qr-${dossier?.patient?.numeroPatient || 'patient'}.png`;
    link.click();

    toast.success('✅ QR Code téléchargé');
  };

  const copyNumber = async () => {
    if (!dossier?.patient?.numeroPatient) {
      toast.error('❌ Numéro non disponible');
      return;
    }

    try {
      await navigator.clipboard.writeText(dossier.patient.numeroPatient);
      toast.success('✅ Numéro copié !');
    } catch {
      toast.error('❌ Impossible de copier');
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return 'N/A';

    const today = new Date();
    const birth = new Date(birthDate);

    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;

    return isNaN(age) ? 'N/A' : age;
  };

  const handleExportPDF = async () => {
    try {
      await exportPatientPDF(dossier.patient);
      toast.success('✅ Fiche PDF générée !');
    } catch {
      toast.error('❌ Erreur lors de la génération du PDF');
    }
  };

  const handleDossierAction = () => {
    if (!dossier?.patient) return;

    if (dossier.isNew) {
      navigate(`/patients/${dossier.patient._id}/dossier`);
    } else {
      navigate(`/patients/${dossier.patient._id}/dossier-view`);
    }
  };

  // ============================================================
  // États
  // ============================================================
  if (loading) {
    return (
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
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <button
            onClick={() => navigate('/patients')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 font-semibold"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" /> Retour
          </button>

          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </>
    );
  }

  if (!dossier || !dossier.patient) return null;

  const patient = dossier.patient;

  // ============================================================
  // Rendu principal
  // ============================================================
  return (
    <>
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/patients')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-semibold"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Retour aux patients
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-500 px-6 py-8">
            <div className="flex items-start justify-between flex-col md:flex-row gap-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center shadow-lg">
                  <span className="text-3xl font-bold text-indigo-600">
                    {patient.nom?.charAt(0)}
                    {patient.prenom?.charAt(0)}
                  </span>
                </div>

                <div className="text-white">
                  <h1 className="text-3xl font-bold">
                    {patient.prenom} {patient.nom}
                  </h1>

                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-indigo-100 font-mono text-sm">
                      {patient.numeroPatient}
                    </span>
                    <button
                      onClick={copyNumber}
                      className="text-indigo-100 hover:text-white transition"
                      title="Copier le numéro"
                    >
                      <DocumentDuplicateIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <span
                    className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                      !dossier.isNew
                        ? 'bg-green-400 text-white'
                        : 'bg-yellow-400 text-gray-800'
                    }`}
                  >
                    {!dossier.isNew
                      ? '✅ Dossier médical créé'
                      : '⚠️ Aucun dossier médical'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap justify-end">
                <button
                  onClick={handleDossierAction}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition ${
                    !dossier.isNew
                      ? 'bg-blue-500 hover:bg-blue-600 text-white'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  <DocumentTextIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">
                    {!dossier.isNew ? 'Voir Dossier' : 'Créer Dossier'}
                  </span>
                </button>

                <button
                  onClick={handleExportPDF}
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition"
                >
                  <DocumentArrowDownIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">PDF</span>
                </button>

                <button
                  onClick={() => navigate(`/patients/${patient._id}/edit`)}
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition"
                >
                  <PencilIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Modifier</span>
                </button>

                <button
                  onClick={handleDelete}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition"
                >
                  <TrashIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Supprimer</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            {/* Infos personnelles + contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  👤 Infos Personnelles
                </h2>

                <div className="space-y-4">
                  {[
                    {
                      label: 'Âge',
                      value: patient.dateNaissance
                        ? `${calculateAge(patient.dateNaissance)} ans`
                        : 'Non renseigné',
                    },
                    {
                      label: 'Sexe',
                      value:
                        ['Masculin', 'Homme'].includes(patient.sexe)
                          ? '👨 Masculin' 
                          : patient.sexe === 'Féminin' || patient.sexe === 'Femme'
                          ? '👩 Féminin'
                          : 'Non renseigné',
                    },
                    {
                      label: 'Date de naissance',
                      value: patient.dateNaissance
                        ? new Date(patient.dateNaissance).toLocaleDateString(
                            'fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }
                          )
                        : 'Non renseigné',
                    },
                    {
                      label: 'Groupe sanguin',
                      value: `🩸 ${patient.groupeSanguin || 'Inconnu'}`,
                    },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-sm text-gray-600 font-semibold">
                        {label}
                      </p>
                      <p className="text-gray-900 font-medium mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  📞 Contact
                </h2>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <PhoneIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">
                        Téléphone
                      </p>
                      <p className="text-gray-900 font-medium mt-1">
                        {patient.telephone || '-'}
                      </p>
                    </div>
                  </div>

                  {patient.email && (
                    <div className="flex items-start gap-3">
                      <EnvelopeIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">
                          Email
                        </p>
                        <p className="text-gray-900 font-medium mt-1 break-all">
                          {patient.email}
                        </p>
                      </div>
                    </div>
                  )}

                  {patient.adresse && (
                    <div className="flex items-start gap-3">
                      <MapPinIcon className="h-5 w-5 text-indigo-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">
                          Adresse
                        </p>
                        <p className="text-gray-900 font-medium mt-1">
                          {patient.adresse}
                        </p>
                        <p className="text-gray-600 text-sm">
                          {patient.codePostal} {patient.ville}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Résumé dossier */}
            {!dossier.isNew && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  📋 Résumé du Dossier Médical
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white rounded p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {dossier.consultations?.length || 0}
                    </p>
                    <p className="text-gray-600">Consultations</p>
                  </div>

                  <div className="bg-white rounded p-3 text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {dossier.medicamentsActuels?.length || 0}
                    </p>
                    <p className="text-gray-600">Médicaments</p>
                  </div>

                  <div className="bg-white rounded p-3 text-center">
                    <p className="text-2xl font-bold text-orange-600">
                      {dossier.examensComplementaires?.length || 0}
                    </p>
                    <p className="text-gray-600">Examens</p>
                  </div>

                  <div className="bg-white rounded p-3 text-center">
                    <p className="text-2xl font-bold text-red-600">
                      {dossier.diagnostics?.length || 0}
                    </p>
                    <p className="text-gray-600">Diagnostics</p>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/patients/${patient._id}/dossier-view`)}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition"
                >
                  📋 Voir le dossier complet
                </button>
              </div>
            )}

            {/* Patient sans dossier */}
            {dossier.isNew && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  ⚠️ Aucun dossier médical
                </h2>
                <p className="text-gray-600 mb-4">
                  Ce patient n'a pas encore de dossier médical.
                </p>
                <button
                  onClick={() => navigate(`/patients/${patient._id}/dossier`)}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition"
                >
                  ➕ Créer le dossier médical
                </button>
              </div>
            )}

            {/* QR Code */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <QrCodeIcon className="h-6 w-6 text-indigo-600" />
                  Code QR Patient
                </h2>

                {qrCode && (
                  <button
                    onClick={downloadQR}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm text-indigo-600 hover:bg-gray-50 font-semibold"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    Télécharger
                  </button>
                )}
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center min-h-[12rem] min-w-[12rem]">
                  {qrLoading ? (
                    <div className="flex flex-col items-center text-gray-400">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-2" />
                      <span className="text-sm">Chargement...</span>
                    </div>
                  ) : qrCode ? (
                    <img
                      src={qrCode}
                      alt="QR Code"
                      className="h-48 w-48 object-contain"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <QrCodeIcon className="h-12 w-12 mx-auto mb-2" />
                      <p className="text-sm">QR Code indisponible</p>
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-gray-700 mb-3">
                    Ce QR Code permet d'accéder rapidement aux informations du
                    patient.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={downloadQR}
                      disabled={!qrCode}
                      className={`px-5 py-2 rounded-lg font-semibold transition ${
                        qrCode
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Télécharger le QR Code
                    </button>

                    <button
                      onClick={handleDossierAction}
                      className="px-5 py-2 rounded-lg font-semibold bg-white text-indigo-600 hover:bg-gray-100 border border-indigo-200"
                    >
                      {!dossier.isNew
                        ? 'Accéder au dossier'
                        : 'Créer le dossier'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Dernières consultations */}
            {!dossier.isNew && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  🩺 Dernières consultations
                </h2>

                {dossier.consultations?.length ? (
                  <div className="space-y-4">
                    {dossier.consultations.map((consultation, index) => (
                      <div
                        key={consultation._id || index}
                        className="border rounded-lg p-4 bg-gray-50"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {consultation.motif || 'Consultation'}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {consultation.date
                                ? new Date(consultation.date).toLocaleString(
                                    'fr-FR'
                                  )
                                : 'Date inconnue'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="font-semibold text-gray-700">
                              Diagnostic
                            </p>
                            <p className="text-gray-600">
                              {consultation.diagnostic || '-'}
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-700">
                              Traitement
                            </p>
                            <p className="text-gray-600">
                              {consultation.traitement || '-'}
                            </p>
                          </div>
                        </div>

                        {consultation.observations && (
                          <div className="mt-3">
                            <p className="font-semibold text-gray-700">
                              Observations
                            </p>
                            <p className="text-gray-600">
                              {consultation.observations}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">
                    Aucune consultation enregistrée.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}