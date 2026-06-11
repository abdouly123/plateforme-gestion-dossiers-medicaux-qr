import QRCode from 'qrcode';

/**
 * Génère un QR Code à partir des données fournies
 * @route POST /api/qrcode
 */
export const generateQR = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Le contenu du QR Code (text) est requis"
      });
    }

    // Génère le QR Code sous forme de Data URL (base64)
    const qrCodeImage = await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 300,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    res.json({
      success: true,
      data: qrCodeImage
    });
  } catch (error) {
    console.error("❌ Erreur génération QR:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la génération du QR Code"
    });
  }
};

