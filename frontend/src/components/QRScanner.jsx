import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

const QRScanner = ({ onClose }) => {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let scanner = null;
    let isStopped = false;

    const startScanner = async () => {
      try {
        // On crée un conteneur dédié que React ne gère pas
        const container = document.createElement('div');
        container.id = 'qr-reader';

        // On vide le conteneur actuel et on y injecte notre div
        if (containerRef.current) {
          while (containerRef.current.firstChild) containerRef.current.removeChild(containerRef.current.firstChild);
          containerRef.current.appendChild(container);
        } else {
          console.error('Conteneur QR introuvable');
          return;
        }

        scanner = new Html5Qrcode("qr-reader");
        scannerRef.current = scanner;

        // Utilisation de la caméra arrière par défaut (environment)
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            // Scan réussi
            if (isStopped) return;
            handleScan(decodedText);
          },
          () => {
            // Erreur de scan (ignorée, car arrive souvent)
          }
        );
      } catch (error) {
        console.error('Erreur démarrage caméra:', error);
        toast.error("Impossible d'accéder à la caméra. Vérifiez les permissions.");
        onClose?.();
      }
    };

    startScanner();

    return () => {
      isStopped = true;
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleScan = (data) => {
    // Arrêter le scanner avant la navigation
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
    }

    toast.success('QR Code détecté !');
    
    try {
      let patientId = data;
      
      // Extraction de l'ID depuis différents formats
      if (data.includes('/patients/')) {
        patientId = data.split('/patients/')[1].split(/[/?]/)[0];
      } else if (data.startsWith('{')) {
        const parsed = JSON.parse(data);
        patientId = parsed.id || parsed._id || parsed.patientId;
      } else if (data.match(/^[a-f\d]{24}$/i)) {
        // ID MongoDB direct
        patientId = data;
      }
      
      if (patientId && patientId.match(/^[a-f\d]{24}$/i)) {
        onClose?.();
        navigate(`/patients/${patientId}`);
      } else {
        toast.error('QR Code invalide');
        // Redémarrer le scanner après un court délai
        setTimeout(() => {
          if (scannerRef.current) {
            scannerRef.current.start(
              { facingMode: "environment" },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              () => {},
              () => {}
            ).catch(() => {});
          }
        }, 2000);
      }
    } catch (e) {
      toast.error('Format de QR Code non reconnu');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <h3 className="text-lg font-bold text-gray-900">📱 Scanner un QR Code</h3>
          <button 
            onClick={() => {
              if (scannerRef.current) scannerRef.current.stop().catch(() => {});
              onClose?.();
            }} 
            className="text-gray-500 hover:text-red-500 transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6">
          {/* Conteneur géré manuellement pour éviter les conflits React */}
          <div 
            ref={containerRef} 
            className="w-full rounded-lg overflow-hidden border-2 border-dashed border-gray-300 bg-gray-100" 
            style={{ minHeight: '300px' }}
          >
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                Démarrage de la caméra...
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500 text-center">
            Placez le QR Code du patient devant la caméra
          </p>
        </div>
        
        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <button 
            onClick={() => {
              if (scannerRef.current) scannerRef.current.stop().catch(() => {});
              onClose?.();
            }} 
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
