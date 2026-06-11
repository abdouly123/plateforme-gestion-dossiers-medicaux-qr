import { useState, useRef } from 'react';
import { CloudArrowUpIcon, XMarkIcon, DocumentIcon, PhotoIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

export default function FileUpload({ dossierId, onFileUploaded, maxFiles = 10 }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
  };

  const handleFiles = (selectedFiles) => {
    // Vérifier le nombre de fichiers
    if (files.length + selectedFiles.length > maxFiles) {
      const msg = `Maximum ${maxFiles} fichiers autorisés`;
      setError(msg);
      toast.error(`❌ ${msg}`);
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Vérifier la taille (max 50MB par fichier)
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/tiff',
      'application/dicom'
    ];

    const validFiles = selectedFiles.filter(file => {
      // Vérifier la taille
      if (file.size > 50 * 1024 * 1024) {
        const msg = `${file.name} dépasse 50MB`;
        setError(msg);
        toast.error(`❌ ${msg}`);
        return false;
      }

      // Vérifier le type
      if (!allowedMimes.includes(file.type)) {
        const msg = `${file.name} : format non autorisé`;
        setError(msg);
        toast.error(`❌ ${msg}`);
        return false;
      }

      return true;
    });

    if (validFiles.length > 0) {
      setFiles([...files, ...validFiles]);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      const msg = 'Sélectionnez au least un fichier';
      setError(msg);
      toast.error(`❌ ${msg}`);
      return;
    }

    if (!dossierId) {
      const msg = 'Dossier ID manquant';
      setError(msg);
      toast.error(`❌ ${msg}`);
      return;
    }

    setUploading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Token manquant');
      }

      let uploadedCount = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('fichier', file);
        formData.append('dossierId', dossierId);
        formData.append('type', file.type);
        formData.append('description', file.name);

        await axios.post(`${API_URL}/fichiers`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (e) => {
            const percent = Math.round((uploadedCount / files.length) * 100 + ((e.loaded / e.total) * (100 / files.length)));
            setProgress(percent);
          }
        });

        uploadedCount++;
        setProgress(Math.round((uploadedCount / files.length) * 100));
      }

      toast.success('✅ Fichiers uploadés avec succès !');
      setFiles([]);
      setProgress(0);
      onFileUploaded();
    } catch (error) {
      console.error('❌ Erreur upload:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Erreur lors de l\'upload';
      setError(errorMsg);
      toast.error(`❌ ${errorMsg}`);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <CloudArrowUpIcon className="h-6 w-6 text-blue-600" />
        Ajouter des fichiers médicaux
      </h3>

      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-indigo-300 rounded-lg p-8 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition"
      >
        <CloudArrowUpIcon className="h-12 w-12 text-indigo-600 mx-auto mb-3" />
        <p className="text-gray-900 font-semibold">
          Glissez-déposez vos fichiers ici
        </p>
        <p className="text-gray-600 text-sm">
          ou cliquez pour sélectionner
        </p>
        <p className="text-gray-500 text-xs mt-2">
          Formats acceptés : JPG, PNG, PDF, TIFF, DICOM • Max : 50MB chacun
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.pdf,.tiff,.dcm"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="text-red-700 font-semibold">⚠️ {error}</p>
        </div>
      )}

      {/* Files List */}
      {files.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-gray-900 mb-3">
            Fichiers sélectionnés ({files.length}/{maxFiles})
          </h4>

          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {file.type.startsWith('image/') ? (
                    <PhotoIcon className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  ) : (
                    <DocumentIcon className="h-5 w-5 text-red-600 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  disabled={uploading}
                  className="text-red-500 hover:text-red-700 flex-shrink-0 disabled:opacity-50"
                  title="Retirer"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div className="mb-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2 text-center font-semibold">
                ⏳ Upload en cours... {progress}%
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleUpload}
              disabled={uploading || files.length === 0}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {uploading ? `⏳ Upload ${progress}%` : `✅ Uploader ${files.length} fichier(s)`}
            </button>
            <button
              onClick={() => {
                setFiles([]);
                setProgress(0);
                setError('');
              }}
              disabled={uploading}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50 transition"
            >
              ❌ Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}