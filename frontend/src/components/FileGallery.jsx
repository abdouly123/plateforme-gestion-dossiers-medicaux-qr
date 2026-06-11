import { useState } from 'react';
import {
  XMarkIcon,
  TrashIcon,
  PhotoIcon,
  DocumentIcon,
  ArrowDownTrayIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

export default function FileGallery({ dossierId, fichiers = [], onFileDeleted }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (fichier) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${fichier.nom}" ?`)) {
      return;
    }

    setDeleting(fichier._id);
    try {
      const token = localStorage.getItem('token');

      await axios.delete(
        `${API_URL}/fichiers/${fichier._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('✅ Fichier supprimé');
      onFileDeleted();
    } catch (error) {
      console.error('❌ Erreur suppression:', error);
      toast.error(error.response?.data?.message || '❌ Erreur lors de la suppression');
    } finally {
      setDeleting(null);
    }
  };

  const downloadFile = (fichier) => {
    try {
      const link = document.createElement('a');
      link.href = `${API_URL}/${fichier.cheminFichier}`;
      link.download = fichier.nom || 'fichier';
      link.click();
      toast.success('✅ Téléchargement en cours');
    } catch (error) {
      console.error('❌ Erreur téléchargement:', error);
      toast.error('❌ Erreur lors du téléchargement');
    }
  };

  const viewFile = (fichier) => {
    if (fichier.typeMime?.startsWith('image/')) {
      setSelectedFile(fichier);
    } else {
      downloadFile(fichier);
    }
  };

  if (!fichiers || fichiers.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-12 text-center border-2 border-dashed border-gray-300">
        <DocumentIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 font-semibold text-lg">Aucun fichier ajouté</p>
        <p className="text-gray-500 text-sm mt-2">
          Uploadez vos premiers documents médicaux
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
      <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
        <DocumentIcon className="h-6 w-6 text-gray-700" />
        Fichiers médicaux ({fichiers.length})
      </h3>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {fichiers.map((fichier) => (
          <div
            key={fichier._id}
            className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition border border-gray-200"
          >
            {/* Thumbnail */}
            {fichier.typeMime?.startsWith('image/') ? (
              <div
                onClick={() => setSelectedFile(fichier)}
                className="h-40 bg-gray-200 overflow-hidden cursor-pointer group relative"
              >
                <img
                  src={`${API_URL}/${fichier.cheminFichier}`}
                  alt={fichier.nom}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition flex items-center justify-center">
                  <EyeIcon className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition" />
                </div>
              </div>
            ) : (
              <div className="h-40 bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center cursor-pointer group">
                <DocumentIcon className="h-16 w-16 text-red-400 group-hover:scale-110 transition" />
              </div>
            )}

            {/* Info */}
            <div className="p-4">
              <p className="text-sm font-medium text-gray-900 truncate mb-1">
                {fichier.nom}
              </p>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-gray-600">
                  {fichier.tailleFichier 
                    ? `${(fichier.tailleFichier / 1024 / 1024).toFixed(2)} MB`
                    : 'N/A'
                  }
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(fichier.dateUpload).toLocaleDateString('fr-FR')}
                </span>
              </div>

              {fichier.description && (
                <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                  {fichier.description}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => viewFile(fichier)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded flex items-center justify-center gap-1 transition"
                  title={fichier.typeMime?.startsWith('image/') ? 'Voir' : 'Télécharger'}
                >
                  {fichier.typeMime?.startsWith('image/') ? (
                    <>
                      <EyeIcon className="h-4 w-4" />
                      <span>Voir</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownTrayIcon className="h-4 w-4" />
                      <span>Télécharger</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(fichier)}
                  disabled={deleting === fichier._id}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2 rounded flex items-center justify-center gap-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Supprimer"
                >
                  {deleting === fichier._id ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <TrashIcon className="h-4 w-4" />
                      <span>Supprimer</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Preview */}
      {selectedFile && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedFile(null)}
        >
          <div 
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
              <h4 className="font-semibold text-gray-900 truncate">
                {selectedFile.nom}
              </h4>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadFile(selectedFile)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 text-sm"
                >
                  <ArrowDownTrayIcon className="h-4 w-4" />
                  Télécharger
                </button>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="p-6 text-center">
              {selectedFile.typeMime?.startsWith('image/') ? (
                <img
                  src={`${API_URL}/${selectedFile.cheminFichier}`}
                  alt={selectedFile.nom}
                  className="max-w-full max-h-[70vh] mx-auto object-contain"
                  onError={(e) => {
                    e.target.innerHTML = '<p class="text-gray-500">Impossible de charger l\'image</p>';
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <DocumentIcon className="h-20 w-20 text-red-400 mb-4" />
                  <p className="text-gray-600 font-semibold mb-4">
                    {selectedFile.nom}
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    {selectedFile.typeMime || 'Document'}
                  </p>
                  <button
                    onClick={() => downloadFile(selectedFile)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold"
                  >
                    <ArrowDownTrayIcon className="h-5 w-5" />
                    Télécharger le fichier
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}