import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { ArrowLeftIcon, CameraIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function Scanner() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  const [qrText, setQrText] = useState('');
  const [streamActive, setStreamActive] = useState(false);

  // ✅ DÉMARRER LA CAMÉRA
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
        setUseCamera(true);
      }
    } catch (error) {
      console.error('❌ Erreur caméra:', error);
      toast.error('❌ Impossible d\'accéder à la caméra');
    }
  };

  // ✅ ARRÊTER LA CAMÉRA
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setStreamActive(false);
      setUseCamera(false);
    }
  };

  // ✅ CAPTURER DEPUIS CAMÉRA
  const captureFromCamera = async () => {
    try {
      if (!canvasRef.current || !videoRef.current) return;

      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);

      const imageData = canvasRef.current.toDataURL('image/png');
      await scanQRImage(imageData);
    } catch (error) {
      console.error('❌ Erreur capture:', error);
      toast.error('❌ Erreur lors de la capture');
    }
  };

  // ✅ SÉLECTIONNER FICHIER
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          await scanQRImage(event.target.result);
        } catch (error) {
          console.error('❌ Erreur scan:', error);
          toast.error('❌ Impossible de scanner le QR Code');
        }
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('❌ Erreur fichier:', error);
      toast.error('❌ Erreur lors du traitement du fichier');
    } finally {
      setLoading(false);
    }
  };

  // ✅ SCANNER IMAGE QR
  const scanQRImage = async (imageData) => {
    try {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        // Dynamically import jsQR
        try {
          const jsQR = (await import('jsqr')).default;
          const imageDataQR = ctx.getImageData(0, 0, canvas.width, canvas.height);
          
          const decodedQR = jsQR(
            imageDataQR.data,
            imageDataQR.width,
            imageDataQR.height
          );

          if (decodedQR) {
            await processQRData(decodedQR.data);
          } else {
            toast.error('❌ Impossible de décoder le QR Code');
          }
        } catch (importError) {
          console.error('❌ Erreur import jsQR:', importError);
          toast.error('❌ Lecteur QR non disponible');
        }
      };
      
      img.src = imageData;
    } catch (error) {
      console.error('❌ Erreur scan image:', error);
      toast.error('❌ Erreur lors du scan');
    }
  };

  // ✅ TRAITER DONNÉES QR
  const processQRData = async (qrData) => {
    try {
      setQrText(qrData);

      // Essayer de parser les données
      let donnees = {};
      try {
        donnees = JSON.parse(qrData);
      } catch {
        // Si pas JSON, traiter comme texte simple
        if (qrData.startsWith('PAT-')) {
          donnees.numeroPatient = qrData;
        } else {
          donnees.numeroPatient = qrData;
        }
      }

      if (donnees.numeroPatient) {
        const token = localStorage.getItem('token');

        if (!token) {
          toast.error('❌ Vous devez vous connecter');
          navigate('/login');
          return;
        }

        // Récupérer tous les patients et chercher
        const response = await axios.get(
          `${API_URL}/patients`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const patient = response.data.data.find(
          p => p.numeroPatient === donnees.numeroPatient
        );

        if (patient) {
          toast.success('✅ Patient trouvé !');
          stopCamera();
          navigate(`/patients/${patient._id}`);
        } else {
          toast.error('❌ Patient non trouvé');
        }
      } else {
        toast.error('❌ QR Code invalide');
      }
    } catch (error) {
      console.error('❌ Erreur traitement:', error);
      toast.error('❌ Erreur lors du traitement des données');
    }
  };

  // ✅ NETTOYER À LA FERMETURE
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button
          onClick={() => {
            stopCamera();
            navigate('/');
          }}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-semibold"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Retour
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            📱 Scanner QR Code
          </h1>

          <div className="space-y-6">
            {/* Mode Caméra */}
            {useCamera ? (
              <div className="bg-indigo-50 border-2 border-indigo-300 rounded-lg p-6 space-y-4">
                <h2 className="font-semibold text-gray-900">
                  📷 Caméra Active
                </h2>
                
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-lg border-2 border-indigo-300 bg-black"
                  style={{ maxHeight: '400px' }}
                />

                <div className="flex gap-2">
                  <button
                    onClick={captureFromCamera}
                    disabled={loading || !streamActive}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
                  >
                    {loading ? '⏳ Scan...' : '📸 Capturer'}
                  </button>
                  <button
                    onClick={stopCamera}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                  >
                    ❌ Fermer
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Mode Fichier ou Caméra */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Upload Fichier */}
                  <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
                    <h2 className="font-semibold text-gray-900 mb-4">
                      📤 Importer une image
                    </h2>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-lg font-semibold transition disabled:opacity-50"
                    >
                      {loading ? '⏳ Traitement...' : '📁 Choisir fichier'}
                    </button>
                  </div>

                  {/* Caméra */}
                  <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
                    <h2 className="font-semibold text-gray-900 mb-4">
                      📷 Utiliser la caméra
                    </h2>

                    <button
                      onClick={startCamera}
                      className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                    >
                      <CameraIcon className="h-5 w-5" />
                      Démarrer caméra
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Résultat */}
            {qrText && (
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
                <h3 className="font-semibold text-green-900 mb-2">✅ Données scannées:</h3>
                <p className="text-green-800 break-all font-mono">{qrText}</p>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">💡 Instructions:</h3>
              <ul className="text-gray-700 space-y-2">
                <li>✓ Choisissez une image QR Code depuis votre appareil</li>
                <li>✓ Ou utilisez la caméra pour scanner en direct</li>
                <li>✓ Le patient correspondant s'affichera automatiquement</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Canvas caché */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </>
  );
}