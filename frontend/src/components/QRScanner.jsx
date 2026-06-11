import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import { XMarkIcon, CheckCircleIcon, CameraIcon } from '@heroicons/react/24/outline';

export default function QRScanner({ onClose }) {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(true);

  const handleScan = (result) => {
    if (result && result[0]) {
      try {
        const decodedText = result[0].rawValue;
        console.log('✅ QR Code détecté:', decodedText);

        // Vérifier si c'est une URL de patient
        if (decodedText.includes('/patients/')) {
          setSuccess(true);
          setScanning(false);

          // Extraire l'ID du patient
          const patientId = decodedText.split('/patients/')[1];

          // Rediriger après animation
          setTimeout(() => {
            navigate(`/patients/${patientId}`);
            onClose();
          }, 1500);
        } else {
          setError('❌ QR Code invalide - Doit être un QR Code patient');
          setTimeout(() => setError(''), 3000);
        }
      } catch (err) {
        console.error('❌ Erreur lecture QR:', err);
        setError('❌ Erreur de lecture du QR Code');
        setTimeout(() => setError(''), 2000);
      }
    }
  };

  const handleError = (error) => {
    console.error('❌ Erreur caméra:', error);
    setError('❌ Impossible d\'accéder à la caméra. Vérifiez les permissions.');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <CameraIcon className="h-8 w-8 text-indigo-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Scanner QR Code
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <XMarkIcon className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Scanner */}
        <div className="relative">
          {scanning && !success ? (
            <div className="relative rounded-xl overflow-hidden">
              <Scanner
                onScan={handleScan}
                onError={handleError}
                constraints={{
                  facingMode: 'environment'
                }}
                styles={{
                  container: {
                    width: '100%',
                  }
                }}
              />
              
              {/* Animation de scan */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Ligne de scan animée */}
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-green-500 animate-pulse shadow-lg shadow-green-500/50"></div>
                
                {/* Coins du cadre */}
                <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-green-500"></div>
                <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-green-500"></div>
                <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-green-500"></div>
                <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-green-500"></div>
              </div>

              {/* Indicateur de scan */}
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                🎯 Scanning...
              </div>
            </div>
          ) : success ? (
            <div className="h-80 flex items-center justify-center bg-green-50 rounded-xl">
              <div className="text-center">
                <CheckCircleIcon className="h-24 w-24 text-green-500 mx-auto mb-4 animate-bounce" />
                <p className="text-2xl font-bold text-green-700">
                  ✅ QR Code détecté !
                </p>
                <p className="text-gray-600 mt-2 text-lg">
                  Redirection en cours...
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-800 font-bold mb-2">
            📍 Instructions :
          </p>
          <ul className="text-sm text-blue-700 space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Placez le QR Code devant la caméra</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Attendez la détection automatique</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Vous serez redirigé vers le patient</span>
            </li>
          </ul>
        </div>

        {/* Erreur */}
        {error && (
          <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded animate-pulse">
            <p className="text-red-700 font-semibold">{error}</p>
          </div>
        )}

        {/* Info permissions */}
        <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <p className="text-yellow-800 text-xs">
            💡 <strong>Note :</strong> Autorisez l'accès à la caméra dans votre navigateur pour utiliser cette fonctionnalité.
          </p>
        </div>
      </div>
    </div>
  );
}