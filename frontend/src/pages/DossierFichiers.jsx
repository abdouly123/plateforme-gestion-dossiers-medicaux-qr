import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import FileUpload from '../components/FileUpload';
import FileGallery from '../components/FileGallery';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function DossierFichiers() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [dossier, setDossier] = useState(null);
  const [fichiers, setFichiers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [patientId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('❌ Vous devez vous connecter');
        navigate('/');
        return;
      }

      // Récupérer patient
      const patientRes = await axios.get(
        `${API_URL}/patients/${patientId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!patientRes.data.success || !patientRes.data.data) {
        throw new Error('Patient non trouvé');
      }

      setPatient(patientRes.data.data);

      // Récupérer dossier
      const dossierRes = await axios.get(
        `${API_URL}/dossiers/patient/${patientId}`,
        { 
          headers: { Authorization: `Bearer ${token}` },
          validateStatus: () => true
        }
      );

      if (dossierRes.status === 200 && dossierRes.data?.success && dossierRes.data?.data) {
        setDossier(dossierRes.data.data);

        // Récupérer fichiers du dossier
        try {
          const fichiersRes = await axios.get(
            `${API_URL}/fichiers/dossier/${dossierRes.data.data._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (fichiersRes.data.success && fichiersRes.data.data) {
            setFichiers(fichiersRes.data.data);
          }
        } catch (error) {
          console.log('ℹ️ Aucun fichier pour ce dossier');
          setFichiers([]);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error(error.message || 'Erreur lors du chargement');
      setLoading(false);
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
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4 font-semibold"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Retour au patient
          </button>
          <h1 className="text-4xl font-bold text-gray-900">
            📎 Fichiers Médicaux
          </h1>
          <p className="text-gray-600 mt-2">
            {patient?.prenom} {patient?.nom} • N° {patient?.numeroPatient}
          </p>
        </div>

        {!dossier ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded">
            <p className="text-yellow-800 font-semibold mb-4">
              ⚠️ Aucun dossier médical trouvé
            </p>
            <p className="text-yellow-700 text-sm mb-4">
              Vous devez d'abord créer un dossier médical pour pouvoir ajouter des fichiers.
            </p>
            <button
              onClick={() => navigate(`/patients/${patientId}/dossier`)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded transition"
            >
              + Créer un dossier
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Upload Section */}
            <FileUpload
              dossierId={dossier._id}
              onFileUploaded={fetchData}
            />

            {/* Gallery Section */}
            <FileGallery
              dossierId={dossier._id}
              fichiers={fichiers}
              onFileDeleted={fetchData}
            />
          </div>
        )}
      </div>
    </>
  );
}