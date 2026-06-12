import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import API from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { ArrowLeftIcon, QrCodeIcon } from '@heroicons/react/24/outline';

export default function Scanner() {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(true);
  const [scanError, setScanError] = useState('');
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!isScanning || scannerRef.current) return;

    const abortController = new AbortController();

    scannerRef.current = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false // verbose
    );

    const onScanSuccess = async (decodedText) => {
      setIsScanning(false);

      const toastId = toast.loading('🔄 Vérification du QR Code...');

      try {
        // On arrête le scanner ici, juste avant la redirection
        if (scannerRef.current) {
          await scannerRef.current.clear();
          scannerRef.current = null;
        }

        const { data } = await API.post('/patients/scan', { qrData: decodedText }, { signal: abortController.signal });

        if (data.success && data.data?._id) {
          toast.success('✅ Patient trouvé ! Redirection...', { id: toastId });
          navigate(`/patients/${data.data._id}`);
        } else {
          toast.error(data.message || 'QR Code non valide.', { id: toastId });
          setScanError(data.message || 'QR Code non valide ou patient introuvable.');
        }
      } catch (err) {
        if (err.name !== 'CanceledError') {
          const msg = err.response?.data?.message || 'Erreur serveur lors de la vérification.';
          toast.error(`❌ ${msg}`, { id: toastId });
          setScanError(msg);
        }
      }
    };

    const onScanFailure = () => {
      // Ignorer les erreurs de "QR code not found" qui sont fréquentes
    };

    scannerRef.current.render(onScanSuccess, onScanFailure);

    return () => {
      abortController.abort(); // Annule la requête API si elle est en cours
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => {
          console.error("Échec de l'arrêt du scanner", err);
        });
        scannerRef.current = null;
      }
    };
  }, [isScanning, navigate]);

  return (
    <>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)} // Retourne à la page précédente
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 font-semibold transition"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Retour
          </button>
          <h1 className="text-3xl font-bold text-gray-900">📱 Scanner de QR Code</h1>
          <p className="text-gray-600 mt-1">
            Positionnez le QR Code du patient dans le cadre pour un accès rapide.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div id="qr-reader" className="w-full"></div>

          {scanError && (
            <div className="mt-4 bg-red-50 border border-red-300 text-red-700 p-4 rounded-lg text-center">
              <p className="font-semibold">Erreur de Scan</p>
              <p>{scanError}</p>
              <button
                onClick={() => {
                  setScanError(''); // Efface le message d'erreur
                  setIsScanning(true); // Redémarre le processus de scan
                }}
                className="mt-2 bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700 transition"
              >
                Réessayer
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}