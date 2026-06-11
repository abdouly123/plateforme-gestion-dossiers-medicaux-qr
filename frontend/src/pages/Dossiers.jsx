import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  CalendarIcon,
  PencilIcon,
  DocumentTextIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function PatientDossier() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dossier, setDossier] = useState(null);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('consultations');

  // Formulaires
  const [showConsultationForm, setShowConsultationForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showExamenForm, setShowExamenForm] = useState(false);
  const [showInfoForm, setShowInfoForm] = useState(false);

  // État des formulaires
  const [consultationData, setConsultationData] = useState({
    motif: '',
    diagnostic: '',
    traitement: '',
    notes: '',
    medecin: ''
  });

  const [prescriptionData, setPrescriptionData] = useState({
    medicaments: [{ nom: '', dosage: '', duree: '', instructions: '' }],
    notes: '',
    medecin: ''
  });

  const [examenData, setExamenData] = useState({
    type: '',
    resultat: '',
    notes: ''
  });

  const [infoData, setInfoData] = useState({
    antecedents: '',
    allergies: '',
    groupeSanguin: ''
  });

  useEffect(() => {
    fetchDossier();
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_URL}/patients/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatient(data.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const fetchDossier = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_URL}/dossiers/patient/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDossier(data.data);
      setInfoData({
        antecedents: data.data.antecedents || '',
        allergies: data.data.allergies || '',
        groupeSanguin: data.data.groupeSanguin || ''
      });
      setLoading(false);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Dossier médical non trouvé');
      setLoading(false);
    }
  };

  // Ajouter une consultation
  const handleAddConsultation = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/dossiers/${dossier._id}/consultations`,
        consultationData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Consultation ajoutée');
      setShowConsultationForm(false);
      setConsultationData({
        motif: '',
        diagnostic: '',
        traitement: '',
        notes: '',
        medecin: ''
      });
      fetchDossier();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'ajout');
    }
  };

  // Ajouter une prescription
  const handleAddPrescription = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/dossiers/${dossier._id}/prescriptions`,
        prescriptionData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Prescription ajoutée');
      setShowPrescriptionForm(false);
      setPrescriptionData({
        medicaments: [{ nom: '', dosage: '', duree: '', instructions: '' }],
        notes: '',
        medecin: ''
      });
      fetchDossier();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'ajout');
    }
  };

  // Ajouter un examen
  const handleAddExamen = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/dossiers/${dossier._id}/examens`,
        examenData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Examen ajouté');
      setShowExamenForm(false);
      setExamenData({
        type: '',
        resultat: '',
        notes: ''
      });
      fetchDossier();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'ajout');
    }
  };

  // Mettre à jour infos
  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/dossiers/${dossier._id}/infos`,
        infoData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Informations mises à jour');
      setShowInfoForm(false);
      fetchDossier();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  // Supprimer une consultation
  const handleDeleteConsultation = async (consultationId) => {
    if (!window.confirm('Supprimer cette consultation ?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${API_URL}/dossiers/${dossier._id}/consultations/${consultationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Consultation supprimée');
      fetchDossier();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la suppression');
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

  if (!dossier || !patient) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <p>Dossier non trouvé</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/patients/${id}`)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Retour
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            Dossier Médical : {patient.nom} {patient.prenom}
          </h1>
        </div>

        {/* Infos principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Infos médicales */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Infos Médicales</h2>
              <button
                onClick={() => setShowInfoForm(!showInfoForm)}
                className="text-indigo-600 hover:text-indigo-900"
              >
                <PencilIcon className="h-5 w-5" />
              </button>
            </div>

            {!showInfoForm ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Antécédents</p>
                  <p className="font-medium">
                    {dossier.antecedents || 'Non renseigné'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Allergies</p>
                  <p className="font-medium">
                    {dossier.allergies || 'Aucune déclarée'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Groupe sanguin</p>
                  <span className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full font-semibold">
                    {dossier.groupeSanguin}
                  </span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateInfo} className="space-y-4">
                <textarea
                  placeholder="Antécédents"
                  value={infoData.antecedents}
                  onChange={(e) =>
                    setInfoData({ ...infoData, antecedents: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  rows="2"
                />
                <textarea
                  placeholder="Allergies"
                  value={infoData.allergies}
                  onChange={(e) =>
                    setInfoData({ ...infoData, allergies: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  rows="2"
                />
                <select
                  value={infoData.groupeSanguin}
                  onChange={(e) =>
                    setInfoData({ ...infoData, groupeSanguin: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 text-sm font-semibold"
                >
                  Sauvegarder
                </button>
              </form>
            )}
          </div>

          {/* Stats */}
          <div className="bg-blue-50 rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Résumé</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-gray-600">Consultations :</span>
                <span className="font-bold ml-2">{dossier.consultations.length}</span>
              </p>
              <p>
                <span className="text-gray-600">Prescriptions :</span>
                <span className="font-bold ml-2">{dossier.prescriptions.length}</span>
              </p>
              <p>
                <span className="text-gray-600">Examens :</span>
                <span className="font-bold ml-2">{dossier.examens.length}</span>
              </p>
            </div>
          </div>

          {/* Dernière consultation */}
          {dossier.consultations.length > 0 && (
            <div className="bg-green-50 rounded-lg shadow p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Dernière consultation
              </h3>
              <div className="text-sm space-y-2">
                <p className="text-gray-600">
                  {new Date(
                    dossier.consultations[dossier.consultations.length - 1].date
                  ).toLocaleDateString('fr-FR')}
                </p>
                <p className="font-medium">
                  {dossier.consultations[dossier.consultations.length - 1].motif}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('consultations')}
                className={`px-6 py-4 font-semibold ${
                  activeTab === 'consultations'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600'
                }`}
              >
                <CalendarIcon className="h-5 w-5 inline mr-2" />
                Consultations
              </button>
              <button
                onClick={() => setActiveTab('prescriptions')}
                className={`px-6 py-4 font-semibold ${
                  activeTab === 'prescriptions'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600'
                }`}
              >
                <DocumentTextIcon className="h-5 w-5 inline mr-2" />
                Prescriptions
              </button>
              <button
                onClick={() => setActiveTab('examens')}
                className={`px-6 py-4 font-semibold ${
                  activeTab === 'examens'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600'
                }`}
              >
                <BeakerIcon className="h-5 w-5 inline mr-2" />
                Examens
              </button>
            </div>
          </div>

          {/* Consultations Tab */}
          {activeTab === 'consultations' && (
            <div className="p-6">
              <button
                onClick={() => setShowConsultationForm(!showConsultationForm)}
                className="mb-6 flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <PlusIcon className="h-5 w-5" />
                Nouvelle consultation
              </button>

              {showConsultationForm && (
                <form onSubmit={handleAddConsultation} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Motif"
                      value={consultationData.motif}
                      onChange={(e) =>
                        setConsultationData({
                          ...consultationData,
                          motif: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                    <textarea
                      placeholder="Diagnostic"
                      value={consultationData.diagnostic}
                      onChange={(e) =>
                        setConsultationData({
                          ...consultationData,
                          diagnostic: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="3"
                    />
                    <textarea
                      placeholder="Traitement"
                      value={consultationData.traitement}
                      onChange={(e) =>
                        setConsultationData({
                          ...consultationData,
                          traitement: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="3"
                    />
                    <textarea
                      placeholder="Notes"
                      value={consultationData.notes}
                      onChange={(e) =>
                        setConsultationData({
                          ...consultationData,
                          notes: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="2"
                    />
                    <input
                      type="text"
                      placeholder="Médecin"
                      value={consultationData.medecin}
                      onChange={(e) =>
                        setConsultationData({
                          ...consultationData,
                          medecin: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
                    >
                      Ajouter
                    </button>
                  </div>
                </form>
              )}

              {/* Liste consultations */}
              <div className="space-y-4">
                {dossier.consultations.length === 0 ? (
                  <p className="text-gray-600">Aucune consultation</p>
                ) : (
                  dossier.consultations.map((consultation) => (
                    <div
                      key={consultation._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {consultation.motif}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(consultation.date).toLocaleDateString('fr-FR')}
                            {consultation.medecin && ` - Dr. ${consultation.medecin}`}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteConsultation(consultation._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>

                      {consultation.diagnostic && (
                        <div className="mb-2">
                          <p className="text-sm text-gray-600">Diagnostic :</p>
                          <p className="text-gray-900">{consultation.diagnostic}</p>
                        </div>
                      )}

                      {consultation.traitement && (
                        <div className="mb-2">
                          <p className="text-sm text-gray-600">Traitement :</p>
                          <p className="text-gray-900">{consultation.traitement}</p>
                        </div>
                      )}

                      {consultation.notes && (
                        <div>
                          <p className="text-sm text-gray-600">Notes :</p>
                          <p className="text-gray-900">{consultation.notes}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && (
            <div className="p-6">
              <button
                onClick={() => setShowPrescriptionForm(!showPrescriptionForm)}
                className="mb-6 flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <PlusIcon className="h-5 w-5" />
                Nouvelle prescription
              </button>

              {showPrescriptionForm && (
                <form onSubmit={handleAddPrescription} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="space-y-4">
                    {prescriptionData.medicaments.map((med, idx) => (
                      <div key={idx} className="border border-gray-200 p-4 rounded-lg">
                        <input
                          type="text"
                          placeholder="Nom du médicament"
                          value={med.nom}
                          onChange={(e) => {
                            const newMeds = [...prescriptionData.medicaments];
                            newMeds[idx].nom = e.target.value;
                            setPrescriptionData({
                              ...prescriptionData,
                              medicaments: newMeds
                            });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                        />
                        <input
                          type="text"
                          placeholder="Dosage"
                          value={med.dosage}
                          onChange={(e) => {
                            const newMeds = [...prescriptionData.medicaments];
                            newMeds[idx].dosage = e.target.value;
                            setPrescriptionData({
                              ...prescriptionData,
                              medicaments: newMeds
                            });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                        />
                        <input
                          type="text"
                          placeholder="Durée"
                          value={med.duree}
                          onChange={(e) => {
                            const newMeds = [...prescriptionData.medicaments];
                            newMeds[idx].duree = e.target.value;
                            setPrescriptionData({
                              ...prescriptionData,
                              medicaments: newMeds
                            });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                        />
                        <textarea
                          placeholder="Instructions"
                          value={med.instructions}
                          onChange={(e) => {
                            const newMeds = [...prescriptionData.medicaments];
                            newMeds[idx].instructions = e.target.value;
                            setPrescriptionData({
                              ...prescriptionData,
                              medicaments: newMeds
                            });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          rows="2"
                        />
                      </div>
                    ))}

                    <textarea
                      placeholder="Notes"
                      value={prescriptionData.notes}
                      onChange={(e) =>
                        setPrescriptionData({
                          ...prescriptionData,
                          notes: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="2"
                    />

                    <input
                      type="text"
                      placeholder="Médecin"
                      value={prescriptionData.medecin}
                      onChange={(e) =>
                        setPrescriptionData({
                          ...prescriptionData,
                          medecin: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
                    >
                      Ajouter prescription
                    </button>
                  </div>
                </form>
              )}

              {/* Liste prescriptions */}
              <div className="space-y-4">
                {dossier.prescriptions.length === 0 ? (
                  <p className="text-gray-600">Aucune prescription</p>
                ) : (
                  dossier.prescriptions.map((prescription) => (
                    <div
                      key={prescription._id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <p className="font-semibold mb-2">
                        {new Date(prescription.date).toLocaleDateString('fr-FR')}
                        {prescription.medecin && ` - Dr. ${prescription.medecin}`}
                      </p>
                      <div className="space-y-2">
                        {prescription.medicaments.map((med, idx) => (
                          <div key={idx} className="text-sm">
                            <p className="font-medium">{med.nom} - {med.dosage}</p>
                            <p className="text-gray-600">{med.instructions}</p>
                          </div>
                        ))}
                      </div>
                      {prescription.notes && (
                        <p className="mt-2 text-sm text-gray-600">Notes : {prescription.notes}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Examens Tab */}
          {activeTab === 'examens' && (
            <div className="p-6">
              <button
                onClick={() => setShowExamenForm(!showExamenForm)}
                className="mb-6 flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <PlusIcon className="h-5 w-5" />
                Nouvel examen
              </button>

              {showExamenForm && (
                <form onSubmit={handleAddExamen} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Type d'examen (Radio, Scanner, IRM, etc.)"
                      value={examenData.type}
                      onChange={(e) =>
                        setExamenData({ ...examenData, type: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                    <textarea
                      placeholder="Résultat"
                      value={examenData.resultat}
                      onChange={(e) =>
                        setExamenData({ ...examenData, resultat: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="3"
                    />
                    <textarea
                      placeholder="Notes"
                      value={examenData.notes}
                      onChange={(e) =>
                        setExamenData({ ...examenData, notes: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows="2"
                    />
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
                    >
                      Ajouter examen
                    </button>
                  </div>
                </form>
              )}

              {/* Liste examens */}
              <div className="space-y-4">
                {dossier.examens.length === 0 ? (
                  <p className="text-gray-600">Aucun examen</p>
                ) : (
                  dossier.examens.map((examen) => (
                    <div
                      key={examen._id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <p className="font-semibold mb-2">
                        {examen.type} - {new Date(examen.date).toLocaleDateString('fr-FR')}
                      </p>
                      <p className="text-gray-900 mb-2">{examen.resultat}</p>
                      {examen.notes && (
                        <p className="text-sm text-gray-600">Notes : {examen.notes}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}