import jsPDF from 'jspdf';

/**
 * ✅ FONCTION UTILITAIRE - Calcul âge
 */
const calculateAge = (birthDate) => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

/**
 * ============================================
 * 📥 EXPORTER FICHE PATIENT EN PDF
 * ============================================
 */
export const exportPatientPDF = async (patient) => {
  try {
    if (!patient) {
      throw new Error('Aucun patient fourni');
    }

    const doc = new jsPDF();
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const leftMargin = 15;
    const rightMargin = 195;
    const contentWidth = rightMargin - leftMargin;

    // ✅ HEADER
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('🏥 FICHE PATIENT', leftMargin, 25);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    
    let y = 50;

    // ✅ INFOS PERSONNELLES
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('👤 INFORMATIONS PERSONNELLES', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 12;

    const personalInfo = [
      { 
        label: 'Nom complet :', 
        value: `${patient.nom} ${patient.prenom}` 
      },
      { 
        label: 'Numéro patient :', 
        value: patient.numeroPatient 
      },
      { 
        label: 'Sexe :', 
        value: patient.sexe === 'Homme' ? '👨 Homme' : '👩 Femme' 
      },
      { 
        label: 'Date de naissance :', 
        value: new Date(patient.dateNaissance).toLocaleDateString('fr-FR') 
      },
      { 
        label: 'Âge :', 
        value: `${calculateAge(patient.dateNaissance)} ans` 
      },
      { 
        label: 'Groupe sanguin :', 
        value: `🩸 ${patient.groupeSanguin || 'Inconnu'}` 
      },
    ];

    personalInfo.forEach(({ label, value }) => {
      doc.setFont(undefined, 'bold');
      doc.text(label, leftMargin, y);
      doc.setFont(undefined, 'normal');
      doc.text(value.toString(), 80, y);
      y += 7;
    });

    // ✅ CONTACT
    y += 5;
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('📞 CONTACT', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 12;

    const contactInfo = [
      { 
        label: 'Téléphone :', 
        value: patient.telephone || '-'
      },
      { 
        label: 'Email :', 
        value: patient.email || '-' 
      },
      { 
        label: 'Adresse :', 
        value: patient.adresse || '-' 
      },
      { 
        label: 'Code postal :', 
        value: patient.codePostal || '-' 
      },
      { 
        label: 'Ville :', 
        value: patient.ville || '-' 
      },
    ];

    contactInfo.forEach(({ label, value }) => {
      doc.setFont(undefined, 'bold');
      doc.text(label, leftMargin, y);
      doc.setFont(undefined, 'normal');
      
      const lines = doc.splitTextToSize(value.toString(), 100);
      doc.text(lines, 80, y);
      y += lines.length * 5;
    });

    // ✅ INFOS MÉDICALES
    if (patient.allergies || patient.antecedents || patient.observations) {
      y += 5;
      
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('⚕️ INFORMATIONS MÉDICALES', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 12;

      if (patient.allergies && patient.allergies.length > 0) {
        doc.setFont(undefined, 'bold');
        doc.text('Allergies :', leftMargin, y);
        doc.setFont(undefined, 'normal');
        y += 5;
        const allergiesText = patient.allergies.join(', ');
        const allergiesLines = doc.splitTextToSize(allergiesText, 170);
        doc.text(allergiesLines, leftMargin, y);
        y += allergiesLines.length * 5 + 3;
      }

      if (patient.observations) {
        doc.setFont(undefined, 'bold');
        doc.text('Observations :', leftMargin, y);
        doc.setFont(undefined, 'normal');
        y += 5;
        const obsLines = doc.splitTextToSize(patient.observations, 170);
        doc.text(obsLines, leftMargin, y);
        y += obsLines.length * 5 + 3;
      }

      if (patient.antecedents) {
        doc.setFont(undefined, 'bold');
        doc.text('Antécédents :', leftMargin, y);
        doc.setFont(undefined, 'normal');
        y += 5;
        const antecedentsLines = doc.splitTextToSize(patient.antecedents, 170);
        doc.text(antecedentsLines, leftMargin, y);
      }
    }

    // ✅ FOOTER
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.line(leftMargin, 275, rightMargin, 275);
    doc.text(
      `Généré le : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
      leftMargin,
      280
    );
    doc.text('Page 1 / 1', rightMargin - 20, 280);

    // ✅ TÉLÉCHARGER
    doc.save(`Fiche_${patient.numeroPatient || 'Patient'}.pdf`);

    return true;
  } catch (error) {
    console.error('❌ Erreur export PDF:', error);
    throw new Error('Impossible de générer le PDF: ' + error.message);
  }
};

/**
 * ============================================
 * 📋 EXPORTER DOSSIER MÉDICAL EN PDF
 * ============================================
 */
export const exportDossierPDF = async (patient, dossier) => {
  try {
    if (!patient || !dossier) {
      throw new Error('Patient ou dossier manquant');
    }

    const doc = new jsPDF();
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const leftMargin = 15;
    const rightMargin = 195;
    const contentWidth = rightMargin - leftMargin;

    // ✅ HEADER
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('📋 DOSSIER MÉDICAL', leftMargin, 25);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`${patient.nom} ${patient.prenom}`, leftMargin, 50);
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`N° Patient : ${patient.numeroPatient}`, leftMargin, 58);
    doc.text(`Sexe : ${patient.sexe}`, leftMargin, 65);
    doc.text(`Groupe sanguin : ${patient.groupeSanguin}`, leftMargin, 72);
    doc.text(`Date d'ouverture : ${new Date().toLocaleDateString('fr-FR')}`, leftMargin, 79);

    let y = 90;

    // ✅ ANTÉCÉDENTS PERSONNELS
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('📜 ANTÉCÉDENTS PERSONNELS', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    if (dossier.antecedentsPersonnels) {
      const antecedentLines = doc.splitTextToSize(
        dossier.antecedentsPersonnels,
        170
      );
      doc.text(antecedentLines, leftMargin, y);
      y += antecedentLines.length * 5 + 5;
    } else {
      doc.text('Aucun antécédent personnel enregistré', leftMargin, y);
      y += 10;
    }

    // ✅ ANTÉCÉDENTS FAMILIAUX
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('👨‍👩‍👧‍👦 ANTÉCÉDENTS FAMILIAUX', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    if (dossier.antecedentsFamiliaux) {
      const familialLines = doc.splitTextToSize(
        dossier.antecedentsFamiliaux,
        170
      );
      doc.text(familialLines, leftMargin, y);
      y += familialLines.length * 5 + 5;
    } else {
      doc.text('Aucun antécédent familial enregistré', leftMargin, y);
      y += 10;
    }

    // ✅ MÉDICAMENTS ACTUELS
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('💊 MÉDICAMENTS ACTUELS', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    if (dossier.medicamentsActuels && dossier.medicamentsActuels.length > 0) {
      dossier.medicamentsActuels.forEach((med) => {
        const medText = `${med.nom} - ${med.dosage} (${med.frequence})`;
        doc.text(`• ${medText}`, leftMargin, y);
        y += 5;
      });
    } else {
      doc.text('Aucun médicament enregistré', leftMargin, y);
      y += 5;
    }

    y += 5;

    // ✅ EXAMENS COMPLÉMENTAIRES
    if (dossier.examensComplementaires && dossier.examensComplementaires.length > 0) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('🔬 EXAMENS COMPLÉMENTAIRES', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      dossier.examensComplementaires.forEach((exam) => {
        doc.setFont(undefined, 'bold');
        doc.text(`${exam.type}`, leftMargin, y);
        doc.setFont(undefined, 'normal');
        doc.text(`Date : ${new Date(exam.date).toLocaleDateString('fr-FR')}`, 20, y + 5);
        
        const resultLines = doc.splitTextToSize(`Résultats : ${exam.resultats || '-'}`, 160);
        doc.text(resultLines, 20, y + 10);
        y += 20;
      });
    }

    // ✅ DIAGNOSTICS
    if (dossier.diagnostics && dossier.diagnostics.length > 0) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('🩺 DIAGNOSTICS', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      dossier.diagnostics.forEach((diag) => {
        doc.text(
          `• ${diag.diagnostic} (CIM-10: ${diag.cim10 || '-'})`,
          leftMargin,
          y
        );
        doc.text(
          `  Date : ${new Date(diag.date).toLocaleDateString('fr-FR')}`,
          20,
          y + 5
        );
        y += 12;
      });
    }

    // ✅ NOTES
    if (dossier.notes) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('📝 NOTES GÉNÉRALES', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      const notesLines = doc.splitTextToSize(dossier.notes, 170);
      doc.text(notesLines, leftMargin, y);
    }

    // ✅ FOOTER
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(128, 128, 128);
      doc.line(leftMargin, 280, rightMargin, 280);
      doc.text(
        `Généré le : ${new Date().toLocaleDateString('fr-FR')}`,
        leftMargin,
        285
      );
      doc.text(`Page ${i} / ${totalPages}`, rightMargin - 20, 285);
    }

    // ✅ TÉLÉCHARGER
    doc.save(`Dossier_${patient.numeroPatient || 'Patient'}.pdf`);

    return true;
  } catch (error) {
    console.error('❌ Erreur export dossier:', error);
    throw new Error('Impossible de générer le dossier PDF: ' + error.message);
  }
};

/**
 * ============================================
 * 💬 EXPORTER CONSULTATION EN PDF
 * ============================================
 */
export const exportConsultationPDF = async (patient, consultation) => {
  try {
    if (!patient || !consultation) {
      throw new Error('Patient ou consultation manquant');
    }

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const leftMargin = 15;
    const rightMargin = 195;
    const contentWidth = rightMargin - leftMargin;

    // ✅ HEADER
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text('📄 RAPPORT DE CONSULTATION', leftMargin, 25);

    // ✅ INFO PATIENT
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    
    let y = 50;

    doc.setFont(undefined, 'bold');
    doc.text(`Patient : ${patient.nom} ${patient.prenom}`, leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    y += 7;
    doc.text(`N° Patient : ${patient.numeroPatient}`, leftMargin, y);
    y += 7;
    doc.text(`Âge : ${calculateAge(patient.dateNaissance)} ans - Sexe : ${patient.sexe}`, leftMargin, y);
    y += 7;
    doc.text(`Groupe sanguin : ${patient.groupeSanguin}`, leftMargin, y);
    y += 12;

    // ✅ INFOS CONSULTATION
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('📅 INFOS CONSULTATION', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    doc.setFont(undefined, 'bold');
    doc.text('Date :', leftMargin, y);
    doc.setFont(undefined, 'normal');
    doc.text(new Date(consultation.date).toLocaleDateString('fr-FR'), 80, y);
    y += 7;

    if (consultation.medecin) {
      doc.setFont(undefined, 'bold');
      doc.text('Médecin :', leftMargin, y);
      doc.setFont(undefined, 'normal');
      doc.text(typeof consultation.medecin === 'string' ? consultation.medecin : 'Dr. ' + consultation.medecin, 80, y);
      y += 7;
    }

    y += 5;

    // ✅ MOTIF
    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('🔍 MOTIF DE CONSULTATION', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    const motifLines = doc.splitTextToSize(consultation.motif || '-', 170);
    doc.text(motifLines, leftMargin, y);
    y += motifLines.length * 5 + 10;

    // ✅ SYMPTÔMES
    if (consultation.symtomes) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('🌡️ SYMPTÔMES', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      const symptomsLines = doc.splitTextToSize(consultation.symtomes, 170);
      doc.text(symptomsLines, leftMargin, y);
      y += symptomsLines.length * 5 + 10;
    }

    // ✅ EXAMEN CLINIQUE
    if (consultation.examenClinique) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('🏥 EXAMEN CLINIQUE', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      const examLines = doc.splitTextToSize(consultation.examenClinique, 170);
      doc.text(examLines, leftMargin, y);
      y += examLines.length * 5 + 10;
    }

    // ✅ DIAGNOSTIC
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    doc.setFont(undefined, 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
    doc.setTextColor(79, 70, 229);
    doc.text('🩺 DIAGNOSTIC', leftMargin, y);
    
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 10;

    const diagLines = doc.splitTextToSize(
      consultation.diagnostic || 'À déterminer',
      170
    );
    doc.text(diagLines, leftMargin, y);
    y += diagLines.length * 5 + 10;

    // ✅ TRAITEMENT
    if (consultation.traitement && consultation.traitement.length > 0) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('💊 TRAITEMENT PRESCRIT', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      consultation.traitement.forEach((med) => {
        const medText = `${med.medicament} - ${med.dosage} - Durée : ${med.duree}`;
        doc.text(`• ${medText}`, leftMargin, y);
        y += 5;
      });

      y += 5;
    }

    // ✅ ORDONNANCE
    if (consultation.ordonnance) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('📋 ORDONNANCE', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      const ordLines = doc.splitTextToSize(consultation.ordonnance, 170);
      doc.text(ordLines, leftMargin, y);
      y += ordLines.length * 5 + 10;
    }

    // ✅ SUIVI
    if (consultation.prochainRDV) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.text('Prochain RDV :', leftMargin, y);
      doc.setFont(undefined, 'normal');
      doc.text(
        new Date(consultation.prochainRDV).toLocaleDateString('fr-FR'),
        80,
        y
      );
      y += 10;
    }

    // ✅ NOTES
    if (consultation.notes) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, 'bold');
      doc.setFillColor(240, 240, 240);
      doc.rect(leftMargin, y - 5, contentWidth, 7, 'F');
      doc.setTextColor(79, 70, 229);
      doc.text('📝 NOTES', leftMargin, y);
      
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 10;

      const notesLines = doc.splitTextToSize(consultation.notes, 170);
      doc.text(notesLines, leftMargin, y);
    }

    // ✅ FOOTER
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(128, 128, 128);
      doc.line(leftMargin, 280, rightMargin, 280);
      doc.text(
        `Généré le : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
        leftMargin,
        285
      );
      doc.text('Confidentiel - Document médical', 100, 285);
    }

    // ✅ TÉLÉCHARGER
    doc.save(`Consultation_${patient.numeroPatient || 'Patient'}.pdf`);

    return true;
  } catch (error) {
    console.error('❌ Erreur export consultation:', error);
    throw new Error('Impossible de générer la consultation PDF: ' + error.message);
  }
};

/**
 * ============================================
 * 📊 EXPORTER LISTE DES PATIENTS EN PDF
 * ============================================
 */
export const exportListePatientsPDF = async (patients) => {
  try {
    if (!patients || !Array.isArray(patients) || patients.length === 0) {
      throw new Error('Aucun patient à exporter');
    }

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const leftMargin = 15;
    const rightMargin = 195;
    const contentWidth = rightMargin - leftMargin;

    // ✅ HEADER
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text('📋 LISTE DES PATIENTS', leftMargin, 20);

    // ✅ TABLE
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    
    let y = 45;

    // En-têtes
    doc.setFillColor(79, 70, 229);
    doc.setTextColor(255, 255, 255);
    const columns = ['N°', 'Nom', 'Prénom', 'Téléphone', 'Sexe', 'Groupe'];
    const columnWidths = [15, 40, 40, 45, 30, 30];
    let x = leftMargin;

    columns.forEach((col, idx) => {
      doc.text(col, x, y);
      x += columnWidths[idx];
    });

    // Données
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    y += 8;

    patients.forEach((patient, idx) => {
      // Nouvelle page si nécessaire
      if (y > 270) {
        doc.addPage();
        y = 20;

        // Répéter l'en-tête
        doc.setFont(undefined, 'bold');
        doc.setFillColor(79, 70, 229);
        doc.setTextColor(255, 255, 255);
        x = leftMargin;
        columns.forEach((col, idx) => {
          doc.text(col, x, y);
          x += columnWidths[idx];
        });
        y += 8;
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 0, 0);
      }

      // Ligne alternée
      if (idx % 2 === 0) {
        doc.setFillColor(240, 240, 240);
        doc.rect(leftMargin, y - 6, contentWidth, 7, 'F');
      }

      x = leftMargin;
      doc.text((idx + 1).toString(), x, y);
      x += columnWidths[0];
      doc.text((patient.nom || '-').substring(0, 20), x, y);
      x += columnWidths[1];
      doc.text((patient.prenom || '-').substring(0, 20), x, y);
      x += columnWidths[2];
      doc.text(patient.telephone || '-', x, y);
      x += columnWidths[3];
      doc.text(patient.sexe || '-', x, y);
      x += columnWidths[4];
      doc.text(patient.groupeSanguin || '-', x, y);

      y += 8;
    });

    // ✅ FOOTER
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(128, 128, 128);
      doc.line(leftMargin, 280, rightMargin, 280);
      doc.text(`Total patients : ${patients.length}`, leftMargin, 285);
      doc.text(`Page ${i} / ${totalPages}`, rightMargin - 30, 285);
    }

    // ✅ TÉLÉCHARGER
    doc.save('Liste_Patients.pdf');

    return true;
  } catch (error) {
    console.error('❌ Erreur export liste:', error);
    throw new Error('Impossible de générer la liste PDF: ' + error.message);
  }
};