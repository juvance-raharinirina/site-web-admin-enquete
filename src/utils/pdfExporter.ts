import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Enquete } from '../types';
import { formatRespondentName } from './formatters';

export interface PdfExportFilters {
  searchQuery?: string;
  selectedQuestionnaire?: string;
  selectedRegion?: string;
  selectedEnqueteur?: string;
  selectedSync?: string;
  selectedDateRange?: string;
  filterDuplicatesOnly?: boolean;
}

/**
 * Generates an executive, professional PDF field survey report
 * based on the current filtered enquêtes view.
 */
export const exportEnquetesToPdf = (
  enquetes: Enquete[],
  filters: PdfExportFilters = {},
  reportTitle = 'Rapport des Enquêtes de Terrain'
): void => {
  // Landscape A4 for optimal tabular display
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const exportDate = new Date();
  const formattedDate = exportDate.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const formattedTime = exportDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Calculate summary statistics
  const totalCount = enquetes.length;
  const syncCount = enquetes.filter((e) => e.sync_status === 'SYNCHRONISEE').length;
  const pendingCount = enquetes.filter((e) => e.sync_status === 'EN_ATTENTE').length;
  const failedCount = enquetes.filter((e) => e.sync_status === 'ECHEC' || e.sync_status === 'ERREUR').length;
  const uniqueRegions = Array.from(new Set(enquetes.map((e) => e.region).filter(Boolean)));
  const uniqueEnqueteurs = Array.from(new Set(enquetes.map((e) => e.enqueteur_nom).filter(Boolean)));
  const syncRate = totalCount > 0 ? Math.round((syncCount / totalCount) * 100) : 0;

  // 1. Top Decorative Brand Bar
  doc.setFillColor(0, 56, 130); // Deep Royal Navy (#003882)
  doc.rect(0, 0, pageWidth, 5, 'F');

  // Cyan gradient-like highlight accent
  doc.setFillColor(0, 163, 255); // Cyan Accent (#00A3FF)
  doc.rect(pageWidth - 65, 0, 65, 5, 'F');

  // 2. Header Title & Brand Meta
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(0, 43, 102); // Deep Navy (#002B66)
  doc.text('wecollect Enquêtes de Terrain', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Direction des Opérations & Collecte de Données Terrain', 14, 20);

  // Document main title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.text(reportTitle.toUpperCase(), 14, 28);

  // Right-aligned Metadata (Export Date & Scope)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Date d'exportation : ${formattedDate} à ${formattedTime}`, pageWidth - 14, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(`Volume exporté : ${totalCount} dossier(s) d'enquêtes`, pageWidth - 14, 20, { align: 'right' });
  doc.text(`Taux de synchronisation : ${syncRate}% (${syncCount}/${totalCount})`, pageWidth - 14, 25, { align: 'right' });

  // Soft divider line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 32, pageWidth - 14, 32);

  // 3. Active Filters Context Strip
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 34, pageWidth - 28, 14, 1.5, 1.5, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 34, pageWidth - 28, 14, 1.5, 1.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('Périmètre de la vue actuelle :', 17, 39);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);

  const filterItems = [
    `Région: ${filters.selectedRegion && filters.selectedRegion !== 'TOUS' ? filters.selectedRegion : 'Toutes (' + uniqueRegions.length + ')'}`,
    `Questionnaire: ${filters.selectedQuestionnaire && filters.selectedQuestionnaire !== 'TOUS' ? filters.selectedQuestionnaire : 'Tous'}`,
    `Agent Enquêteur: ${filters.selectedEnqueteur && filters.selectedEnqueteur !== 'TOUS' ? filters.selectedEnqueteur : 'Tous (' + uniqueEnqueteurs.length + ')'}`,
    `Synchronisation: ${filters.selectedSync && filters.selectedSync !== 'TOUS' ? filters.selectedSync : 'Tous les statuts'}`,
  ];

  if (filters.searchQuery && filters.searchQuery.trim()) {
    filterItems.push(`Recherche: "${filters.searchQuery.trim()}"`);
  }
  if (filters.filterDuplicatesOnly) {
    filterItems.push('Filtre: Doublons uniquement');
  }

  doc.text(filterItems.join('   |   '), 17, 44);

  // Quick summary badges inside strip on right
  doc.setFont('helvetica', 'bold');
  doc.text(`SYNCHRONISÉES: ${syncCount}  •  EN ATTENTE: ${pendingCount}${failedCount > 0 ? `  •  ÉCHECS: ${failedCount}` : ''}`, pageWidth - 18, 41.5, { align: 'right' });

  // 4. Data Table
  const tableHeaders = [
    ['N°', 'Code Unique', 'Répondant (Nom & Prénom)', 'Sexe/Âge', 'Localisation (Région, Commune)', 'Questionnaire', 'Enquêteur Terrain', 'Date Enquête', 'Statut Sync'],
  ];

  const tableRows = enquetes.map((item, index) => {
    const formattedName = formatRespondentName(item.nom, item.prenom);
    const code = item.code_unique || item.id || `ENQ-${index + 1}`;
    const ageSex = [item.sexe, item.age ? `${item.age} ans` : ''].filter(Boolean).join(' • ') || '—';
    const location = [item.region, item.commune].filter(Boolean).join(' / ') || 'Non renseigné';
    const questionnaire = item.questionnaire_titre || 'Enquête standard';
    const enqueteur = item.enqueteur_nom || 'Non assigné';

    let dateFormatted = item.date_enquete || '—';
    if (item.date_enquete && item.date_enquete.includes('T')) {
      const d = new Date(item.date_enquete);
      if (!isNaN(d.getTime())) {
        dateFormatted = d.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });
      }
    }

    const syncLabel =
      item.sync_status === 'SYNCHRONISEE'
        ? 'Synchronisée'
        : item.sync_status === 'EN_ATTENTE'
        ? 'En attente'
        : 'Non synchronisée';

    return [
      String(index + 1),
      code,
      formattedName,
      ageSex,
      location,
      questionnaire,
      enqueteur,
      dateFormatted,
      syncLabel,
    ];
  });

  autoTable(doc, {
    startY: 51,
    head: tableHeaders,
    body: tableRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [0, 56, 130], // Orion SARL Navy
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' }, // N°
      1: { cellWidth: 26, fontStyle: 'bold' }, // Code Unique
      2: { cellWidth: 46 }, // Répondant
      3: { cellWidth: 20 }, // Sexe/Âge
      4: { cellWidth: 42 }, // Localisation
      5: { cellWidth: 42 }, // Questionnaire
      6: { cellWidth: 32 }, // Enquêteur
      7: { cellWidth: 24, halign: 'center' }, // Date
      8: { cellWidth: 27, halign: 'center' }, // Statut
    },
    didParseCell: (data) => {
      // Highlight status cells
      if (data.section === 'body' && data.column.index === 8) {
        const text = String(data.cell.raw);
        if (text === 'Synchronisée') {
          data.cell.styles.textColor = [16, 122, 87]; // Emerald
          data.cell.styles.fontStyle = 'bold';
        } else if (text === 'En attente') {
          data.cell.styles.textColor = [180, 83, 9]; // Amber
          data.cell.styles.fontStyle = 'bold';
        } else {
          data.cell.styles.textColor = [225, 29, 72]; // Rose
        }
      }
    },
    didDrawPage: (data) => {
      // Professional Footer on every page
      const currentYear = exportDate.getFullYear();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);

      // Top line of footer
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(14, pageHeight - 11, pageWidth - 14, pageHeight - 11);

      // Left footer
      doc.text(
        `wecollect © ${currentYear} • Système Officiel de Gestion & Reporting des Enquêtes de Terrain • Madagascar`,
        14,
        pageHeight - 6.5
      );

      // Center confidentiality mark
      doc.text('Document Confidentiel de Synthèse Opérationnelle', pageWidth / 2, pageHeight - 6.5, { align: 'center' });

      // Right page number
      const pageNumber = data.pageNumber || 1;
      doc.text(`Page ${pageNumber}`, pageWidth - 14, pageHeight - 6.5, { align: 'right' });
    },
    margin: { top: 51, bottom: 14, left: 14, right: 14 },
  });

  // Filename formatting
  const cleanDate = exportDate.toISOString().slice(0, 10);
  const cleanTime = exportDate.toTimeString().slice(0, 5).replace(':', 'h');
  const sanitizedRegion =
    filters.selectedRegion && filters.selectedRegion !== 'TOUS'
      ? `_${filters.selectedRegion.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
      : '';
  const filename = `Rapport_Enquetes_Orion_${cleanDate}_${cleanTime}${sanitizedRegion}.pdf`;

  // Trigger browser download
  doc.save(filename);
};

export interface SingleEnquetePdfData {
  enquete: Enquete;
  questionnaires?: Array<{
    title: string;
    indexNumber?: number;
    version?: string;
    responses: Array<{
      id_question?: number;
      question_libelle: string;
      type: string;
      valeur: string;
    }>;
  }>;
}

/**
 * Generates an executive, official single survey dossier PDF (A4 Portrait)
 * containing full respondent details, questionnaire answers, media references,
 * and surveyor signature block.
 */
export const exportSingleEnqueteDossierPdf = (
  enquete: Enquete,
  questionnaireSections?: Array<{
    title: string;
    indexNumber?: number;
    version?: string;
    responses: Array<{
      id_question?: number;
      question_libelle: string;
      type: string;
      valeur: string;
    }>;
  }>
): void => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const exportDate = new Date();
  const formattedDate = exportDate.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const formattedTime = exportDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const codeUnique = enquete.code_unique || enquete.id || 'ENQ-TERRAIN';
  const respondentName = formatRespondentName(enquete.nom, enquete.prenom);

  // 1. Top Decorative Brand Bar
  doc.setFillColor(0, 56, 130); // Deep Royal Navy (#003882)
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.setFillColor(0, 163, 255); // Cyan Accent (#00A3FF)
  doc.rect(pageWidth - 50, 0, 50, 5, 'F');

  // 2. Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(0, 43, 102);
  doc.text('wecollect • DIRECTION DES ENQUÊTES DE TERRAIN', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Système Centralisé de Collecte & Intégrité des Données • Madagascar', 14, 20);

  // Main Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`FICHE OFFICIELLE D'ENQUÊTE : ${codeUnique}`, 14, 28);

  // Right-aligned Export Meta
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Exporté le : ${formattedDate} à ${formattedTime}`, pageWidth - 14, 20, { align: 'right' });
  doc.text(`Statut Sync : ${enquete.sync_status || 'SYNCHRONISEE'}`, pageWidth - 14, 25, { align: 'right' });

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 32, pageWidth - 14, 32);

  // 3. Respondent & Surveyor Meta Box (2 columns)
  const metaBoxY = 35;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, metaBoxY, pageWidth - 28, 36, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, metaBoxY, pageWidth - 28, 36, 2, 2, 'S');

  // Column 1: Respondent info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 56, 130);
  doc.text('IDENTITÉ DU RÉPONDANT', 18, metaBoxY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  const col1Labels = [
    `Nom & Prénom : ${respondentName}`,
    `CIN : ${enquete.cin || 'Non renseigné'}`,
    `Genre & Âge : ${enquete.sexe || '—'} • ${enquete.age ? `${enquete.age} ans` : 'Âge non spécifié'}`,
    `Téléphone : ${enquete.telephone || 'Non renseigné'}`,
    `Localisation : ${[enquete.region, enquete.district, enquete.commune].filter(Boolean).join(' • ') || 'Non spécifié'}`,
  ];

  col1Labels.forEach((line, idx) => {
    doc.text(line, 18, metaBoxY + 12 + idx * 4.6);
  });

  // Column 2: Surveyor & Collection info
  const col2X = pageWidth / 2 + 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 56, 130);
  doc.text('CADRE DE COLLECTE & OPÉRATIONS', col2X, metaBoxY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  const col2Labels = [
    `Agent Enquêteur : ${enquete.enqueteur_nom || 'Non assigné'}`,
    `Date de Collecte : ${enquete.date_enquete || '—'}`,
    `Statut Dossier : ${enquete.statut || 'TERMINEE'}`,
    `Appareil / Terminal : ${enquete.device_name || 'Terminal Mobile Android'}`,
    `Fokontany / Village : ${(enquete as any).fokontany || enquete.village || 'Non spécifié'}`,
  ];

  col2Labels.forEach((line, idx) => {
    doc.text(line, col2X, metaBoxY + 12 + idx * 4.6);
  });

  // 4. Questions & Responses Tables
  let currentY = metaBoxY + 41;

  if (questionnaireSections && questionnaireSections.length > 0) {
    questionnaireSections.forEach((sec, sIdx) => {
      // Check if page overflow
      if (currentY > pageHeight - 50) {
        doc.addPage();
        currentY = 20;
      }

      // Section Header
      doc.setFillColor(241, 245, 249);
      doc.rect(14, currentY, pageWidth - 28, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      const secTitle = sec.title ? `${sIdx + 1}. ${sec.title.toUpperCase()}` : `QUESTIONNAIRE ${sIdx + 1}`;
      doc.text(secTitle, 17, currentY + 5);

      const tableRows = sec.responses.map((r, rIdx) => [
        String(rIdx + 1),
        r.question_libelle,
        r.type || 'Texte',
        r.valeur || '—',
      ]);

      autoTable(doc, {
        startY: currentY + 8,
        head: [['N°', 'Intitulé de la question', 'Type', 'Réponse enregistrée']],
        body: tableRows,
        theme: 'grid',
        styles: {
          font: 'helvetica',
          fontSize: 7.5,
          cellPadding: 2,
          textColor: [30, 41, 59],
          lineColor: [226, 232, 240],
          lineWidth: 0.2,
          overflow: 'linebreak',
        },
        headStyles: {
          fillColor: [0, 56, 130],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 7.5,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { cellWidth: 10, halign: 'center' },
          1: { cellWidth: 80 },
          2: { cellWidth: 26 },
          3: { cellWidth: 66 },
        },
        margin: { top: 20, bottom: 20, left: 14, right: 14 },
      });

      const lastAutoTable = (doc as any).lastAutoTable;
      currentY = (lastAutoTable ? lastAutoTable.finalY : currentY + 30) + 6;
    });
  } else if (Array.isArray(enquete.reponses) && enquete.reponses.length > 0) {
    const tableRows = enquete.reponses.map((r: any, rIdx: number) => [
      String(rIdx + 1),
      r.question_libelle || r.questions?.libelle || `Question ${rIdx + 1}`,
      r.type || r.questions?.type || 'Texte',
      r.valeur || r.options?.libelle || '—',
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [['N°', 'Question', 'Type', 'Réponse enregistrée']],
      body: tableRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 7.5,
        cellPadding: 2,
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [0, 56, 130],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 85 },
        2: { cellWidth: 25 },
        3: { cellWidth: 62 },
      },
      margin: { top: 20, bottom: 20, left: 14, right: 14 },
    });

    const lastAutoTable = (doc as any).lastAutoTable;
    currentY = (lastAutoTable ? lastAutoTable.finalY : currentY + 30) + 6;
  }

  // 5. Signatures Block
  if (currentY > pageHeight - 35) {
    doc.addPage();
    currentY = 20;
  }

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(14, currentY, pageWidth - 14, currentY);

  currentY += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("VISA & SIGNATURE DE L'ENQUÊTEUR", 20, currentY);
  doc.text('VALIDATION SUPERVISION & AUDIT QUALITÉ', pageWidth - 20, currentY, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Agent : ${enquete.enqueteur_nom || 'Enquêteur terrain'}`, 20, currentY + 5);
  doc.text('Direction Opérationnelle Orion SARL', pageWidth - 20, currentY + 5, { align: 'right' });

  // Page numbering and footer for all pages
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, pageHeight - 11, pageWidth - 14, pageHeight - 11);
    doc.text(
      `wecollect • Fiche Dossier #${codeUnique} • Certifiée conforme pour Madagascar`,
      14,
      pageHeight - 6.5
    );
    doc.text(`Page ${i} / ${totalPages}`, pageWidth - 14, pageHeight - 6.5, { align: 'right' });
  }

  // Save PDF
  const cleanCode = codeUnique.replace(/[^a-zA-Z0-9-_]/g, '_');
  doc.save(`Fiche_Enquete_${cleanCode}_${formattedDate.replace(/\//g, '-')}.pdf`);
};
