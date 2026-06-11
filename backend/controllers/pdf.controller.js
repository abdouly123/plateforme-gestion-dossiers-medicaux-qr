// backend/controllers/pdf.controller.js
import PDFDocument from 'pdfkit';
import Patient from '../models/Patient.js'; // Note l'extension .js à la fin pour l'import ESM

export const generatePDF = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient introuvable" });
    }

    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=dossier.pdf");

    doc.pipe(res);

    doc.fontSize(20).text("Dossier Médical");
    doc.moveDown();

    doc.text(`Nom: ${patient.nom}`);
    doc.text(`Prénom: ${patient.prenom}`);
    doc.text(`Téléphone: ${patient.telephone}`);
    doc.text(`Adresse: ${patient.adresse}`);

    doc.end();
  } catch (error) {
    console.error("Erreur PDF:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};