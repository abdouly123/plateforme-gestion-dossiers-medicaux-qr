import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function PatientsList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.get(
        `${API_URL}/patients`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setPatients(response.data.data || []);
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
      
      if (error.response?.status === 401) {
        toast.error('❌ Session expirée');
        navigate('/login');
      } else {
        toast.error('❌ Erreur lors du chargement');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewPatient = (patientId) => {
    if (!patientId) {
      toast.error('❌ ID patient invalide');
      return;
    }
    navigate(`/patients/${patientId}`);
  };

  const handleCreateDossier = (patientId) => {
    if (!patientId) {
      toast.error('❌ ID patient invalide');
      return;
    }
    navigate(`/patients/${patientId}/dossier/new`);
  };

  const handleDeletePatient = async (patientId) => {
    if (!window.confirm('Êtes-vous sûr ?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${API_URL}/patients/${patientId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      toast.success('✅ Patient supprimé');
      fetchPatients();
    } catch (error) {
      toast.error('❌ Erreur lors de la suppression');
    }
  };

  const filteredPatients = patients.filter(patient =>
    `${patient.prenom} ${patient.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.numeroPatient?.includes(searchTerm)
  );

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
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">👥 Patients</h1>
          <button
            onClick={() => navigate('/patients/new')}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold transition"
          >
            <PlusIcon className="h-5 w-5" />
            Nouveau Patient
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="🔍 Rechercher par nom ou N°..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-600"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Nom</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">N° Patient</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Téléphone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPatients.length > 0 ? (
                filteredPatients.map(patient => (
                  <tr key={patient._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {patient.prenom} {patient.nom}
                        </p>
                        <p className="text-sm text-gray-600">{patient.email || '-'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900">{patient.numeroPatient}</td>
                    <td className="px-6 py-4 text-gray-900">{patient.telephone}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewPatient(patient._id)}
                          className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition"
                          title="Voir détails"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleCreateDossier(patient._id)}
                          className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition"
                          title="Créer dossier"
                        >
                          📋
                        </button>
                        <button
                          onClick={() => handleDeletePatient(patient._id)}
                          className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition"
                          title="Supprimer"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    Aucun patient trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Stats */}
        <div className="mt-8 text-center text-gray-600">
          Total: <span className="font-bold">{patients.length}</span> patient(s)
        </div>
      </div>
    </>
  );
}