import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import toast from 'react-hot-toast';
import API from '../services/api';
import Navbar from '../components/Navbar';
import {
  ArrowLeftIcon,
  CameraIcon,
  QrCodeIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const SCANNER_ID = 'qr-reader';

export default function Scanner() {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const html5QrCodeRef = useRef(null);
  const containerRef = useRef(null);

  // ✅ Démarrage du scanner SEULEMENT quand le div est dans le DOM
  useEffect(() => {
    if (!scanning) return;

    // Vérifier que l'élément existe avant de démarrer
    const startScanner = async () => {
      // Attendre que le DOM soit prêt
      await new Promise(resolve => setTimeout(resolve, 100));

      const element = document.getElementById(SCANNER_ID);
      if (!element) {
        console.error('❌ Élément qr-reader introuvable');
        setError("Erreur d'initialisation");
        setScanning(false);
        return;
      }

      try {
        const html5QrCode = new Html5Qrcode(SCANNER_ID);
        html5QrCodeRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          async (decodedText) => {
            console.log('📸 QR scanné:', decodedText);

            try {
              await html5QrCode.stop();
              html5QrCodeRef.current = null;
            } catch (e) {
              console.warn('Stop warning:', e);
            }

            setScanning(false);
            setLoading(true);

            try {
              let data;
              try {
                data = JSON.parse(decodedText);
              } catch {
                data = { id: decodedText };
              }

              const res = await API.post('/patients/scan', { qrData: data });

              if (res.data?.success) {
                setScanResult(res.data.data);
                toast.success(`Patient trouvé : ${res.data.data.prenom} ${res.data.data.nom}`);
              } else {
                throw new Error('Patient introuvable');
              }
            } catch (err) {
              const msg = err.response?.data?.message || 'QR Code invalide';
              setError(msg);
              toast.error(msg);
            } finally {
              setLoading(false);
            }
          },
          () => {} // ignore erreurs continues
        );
      } catch (err) {
        console.error('❌ Erreur caméra:', err);
        setError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
        setScanning(false);
        toast.error('Erreur caméra');
      }
    };

    startScanner();

    // Cleanup
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {});
        html5QrCodeRef.current = null;
      }
    };
  }, [scanning]);

  const handleStart = () => {
    setError(null);
    setScanResult(null);
    setScanning(true);
  };

  const handleStop = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (e) {
        console.warn(e);
      }
      html5QrCodeRef.current = null;
    }
    setScanning(false);
  };

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="h-5 w-5" /> Retour
        </button>

        <h1 className="text-4xl font-bold flex items-center gap-3 mb-8 text-gray-900">
          <QrCodeIcon className="h-10 w-10 text-blue-500" />
          Scanner QR Code
        </h1>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* État initial */}
          {!scanning && !scanResult && !loading && !error && (
            <div className="text-center py-12">
              <CameraIcon className="h-24 w-24 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Prêt à scanner</h3>
              <p className="text-gray-500 mb-6">Cliquez pour activer la caméra</p>
              <button
                onClick={handleStart}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow transition"
              >
                📷 Démarrer le scan
              </button>
            </div>
          )}

          {/* ✅ Le div qr-reader DOIT toujours exister quand scanning=true */}
          {scanning && (
            <div>
              <div
                id={SCANNER_ID}
                ref={containerRef}
                className="w-full rounded-lg overflow-hidden border-2 border-blue-300"
                style={{ minHeight: '300px' }}
              />
              <div className="mt-4 text-center">
                <p className="text-gray-600 mb-3">📱 Positionnez le QR Code dans le cadre</p>
                <button
                  onClick={handleStop}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg"
                >
                  ⛔ Arrêter
                </button>
              </div>
            </div>
          )}

          {/* Chargement */}
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Recherche du patient...</p>
            </div>
          )}

          {/* Erreur */}
          {error && !scanning && !loading && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">❌</div>
              <h3 className="text-xl font-bold text-red-700 mb-2">Erreur</h3>
              <p className="text-gray-700 mb-6">{error}</p>
              <button
                onClick={handleStart}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-lg"
              >
                🔄 Réessayer
              </button>
            </div>
          )}

          {/* Résultat */}
          {scanResult && !scanning && !loading && (
            <div className="text-center py-8">
              <CheckCircleIcon className="h-20 w-20 mx-auto text-green-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Patient trouvé !</h3>

              <div className="bg-gray-50 rounded-lg p-6 my-6 text-left max-w-md mx-auto">
                <p className="text-lg font-bold">{scanResult.prenom} {scanResult.nom}</p>
                {scanResult.numeroPatient && <p className="text-sm text-gray-600 mt-1">🆔 {scanResult.numeroPatient}</p>}
                {scanResult.telephone && <p className="text-sm text-gray-600 mt-1">📞 {scanResult.telephone}</p>}
                {scanResult.email && <p className="text-sm text-gray-600 mt-1">✉️ {scanResult.email}</p>}
              </div>

              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={() => navigate(`/patients/${scanResult._id}`)}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow"
                >
                  📋 Voir le dossier
                </button>
                <button
                  onClick={() => {
                    setScanResult(null);
                    handleStart();
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg"
                >
                  🔄 Scanner un autre
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-sm text-blue-900">
            💡 <strong>Astuce :</strong> Autorisez l'accès à la caméra. Le QR Code doit être bien éclairé et net.
          </p>
        </div>
      </div>
    </>
  );
}