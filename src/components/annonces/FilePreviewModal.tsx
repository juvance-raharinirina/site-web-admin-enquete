import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  ExternalLink,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  File,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Table,
} from 'lucide-react';

export interface PreviewFileItem {
  id_fichier?: string;
  nom_fichier: string;
  type_mime?: string;
  taille_octets?: number;
  url?: string;
  data_url?: string;
  chemin_storage?: string;
}

interface FilePreviewModalProps {
  fichier: PreviewFileItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ fichier, isOpen, onClose }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [csvContent, setCsvContent] = useState<string[][] | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [loadingContent, setLoadingContent] = useState<boolean>(false);

  const fileSource = fichier ? fichier.url || fichier.data_url || fichier.chemin_storage || '' : '';
  const ext = fichier?.nom_fichier ? fichier.nom_fichier.split('.').pop()?.toLowerCase() || '' : '';
  const mime = fichier?.type_mime || '';

  const isPdf = mime.includes('pdf') || ext === 'pdf';
  const isImage = mime.includes('image') || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext);
  const isSpreadsheet =
    mime.includes('spreadsheet') ||
    mime.includes('excel') ||
    mime.includes('csv') ||
    ['xls', 'xlsx', 'csv', 'ods'].includes(ext);
  const isCsv = ext === 'csv' || mime.includes('csv');
  const isText = ext === 'txt' || ext === 'log' || mime.includes('text/plain');
  const isWord = ['doc', 'docx', 'rtf', 'odt'].includes(ext) || mime.includes('word');
  const isArchive = ['zip', 'rar', 'tar', 'gz', '7z'].includes(ext) || mime.includes('zip');

  // Reset zoom and content on file change
  useEffect(() => {
    setZoomLevel(1);
    setCsvContent(null);
    setTextContent(null);

    if (!isOpen || !fichier || !fileSource) return;

    // Load CSV or Text content if applicable
    if (isCsv || isText) {
      setLoadingContent(true);
      if (fileSource.startsWith('data:')) {
        try {
          const commaIdx = fileSource.indexOf(',');
          if (commaIdx !== -1) {
            const base64 = fileSource.substring(commaIdx + 1);
            const decoded = decodeURIComponent(escape(atob(base64)));
            if (isCsv) {
              const rows = decoded
                .split('\n')
                .filter((r) => r.trim().length > 0)
                .map((r) => r.split(/[;,\t]/).map((c) => c.replace(/^["']|["']$/g, '').trim()));
              setCsvContent(rows);
            } else {
              setTextContent(decoded);
            }
          }
        } catch {
          // If decoding fails, fallback to download
        } finally {
          setLoadingContent(false);
        }
      } else {
        fetch(fileSource)
          .then((r) => r.text())
          .then((text) => {
            if (isCsv) {
              const rows = text
                .split('\n')
                .filter((r) => r.trim().length > 0)
                .map((r) => r.split(/[;,\t]/).map((c) => c.replace(/^["']|["']$/g, '').trim()));
              setCsvContent(rows);
            } else {
              setTextContent(text);
            }
          })
          .catch(() => {})
          .finally(() => setLoadingContent(false));
      }
    }
  }, [fichier, isOpen, isCsv, isText, fileSource]);

  if (!isOpen || !fichier) return null;

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    return `${Math.round(bytes / 1024)} Ko`;
  };

  const handleDownload = () => {
    if (!fileSource) return;

    if (fileSource.startsWith('/api/')) {
      const link = document.createElement('a');
      link.href = `${fileSource}?download=1`;
      link.download = fichier.nom_fichier || 'fichier_joint';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const link = document.createElement('a');
    link.href = fileSource;
    link.download = fichier.nom_fichier || 'fichier_joint';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenNewTab = () => {
    if (!fileSource) return;
    window.open(fileSource, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900 my-4 max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5 bg-stone-50/80 dark:border-stone-800 dark:bg-stone-950/80 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  isPdf
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                    : isImage
                    ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400'
                    : isSpreadsheet
                    ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                    : 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                }`}
              >
                {isPdf ? (
                  <FileText className="h-5 w-5" />
                ) : isImage ? (
                  <FileImage className="h-5 w-5" />
                ) : isSpreadsheet ? (
                  <FileSpreadsheet className="h-5 w-5" />
                ) : isArchive ? (
                  <FileArchive className="h-5 w-5" />
                ) : (
                  <File className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate" title={fichier.nom_fichier}>
                    {fichier.nom_fichier}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase shrink-0 ${
                      isPdf
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : isImage
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                        : isSpreadsheet
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                    }`}
                  >
                    {isPdf ? 'PDF' : isImage ? 'Image' : isCsv ? 'CSV' : isSpreadsheet ? 'Tableur' : isWord ? 'Word' : ext.toUpperCase()}
                  </span>
                </div>
                {fichier.taille_octets ? (
                  <p className="text-xs text-stone-500 dark:text-stone-400">{formatFileSize(fichier.taille_octets)}</p>
                ) : null}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {isImage && (
                <div className="hidden sm:flex items-center gap-1 border border-stone-200 dark:border-stone-800 rounded-lg p-0.5 bg-white dark:bg-stone-900">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                    className="p-1.5 text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 rounded-md cursor-pointer"
                    title="Zoom arrière"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-[11px] font-mono px-1.5 text-stone-500">{Math.round(zoomLevel * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                    className="p-1.5 text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 rounded-md cursor-pointer"
                    title="Zoom avant"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenNewTab}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
                title="Ouvrir dans un nouvel onglet"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Plein écran</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                title="Télécharger le fichier"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer ml-1"
                aria-label="Fermer la prévisualisation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-4 sm:p-6 bg-stone-100/50 dark:bg-stone-950/50 flex items-center justify-center min-h-[350px]">
            {/* 1. PDF Viewer */}
            {isPdf ? (
              <div className="w-full h-[70vh] rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white shadow-xs">
                <iframe
                  src={fileSource}
                  title={fichier.nom_fichier}
                  className="w-full h-full border-0"
                />
              </div>
            ) : null}

            {/* 2. Image Viewer */}
            {isImage ? (
              <div className="w-full h-[68vh] flex items-center justify-center overflow-auto p-4">
                <img
                  src={fileSource}
                  alt={fichier.nom_fichier}
                  style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease-out' }}
                  className="max-h-full max-w-full object-contain rounded-xl shadow-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900"
                />
              </div>
            ) : null}

            {/* 3. CSV Table Viewer */}
            {isCsv && csvContent ? (
              <div className="w-full max-h-[68vh] overflow-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 sticky top-0 border-b border-emerald-200 dark:border-emerald-900">
                    <tr>
                      {csvContent[0]?.map((col, idx) => (
                        <th key={idx} className="p-3 font-semibold border-r border-emerald-100 dark:border-emerald-900 last:border-r-0">
                          {col || `Colonne ${idx + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-mono text-[11px]">
                    {csvContent.slice(1, 100).map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-stone-50 dark:hover:bg-stone-800/40">
                        {row.map((val, cIdx) => (
                          <td key={cIdx} className="p-2.5 border-r border-stone-100 dark:border-stone-800 last:border-r-0 truncate max-w-xs">
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {csvContent.length > 101 && (
                  <div className="p-3 text-center text-xs text-stone-500 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950">
                    Affichage des 100 premières lignes sur {csvContent.length - 1} enregistrements. Téléchargez le fichier complet pour tout consulter.
                  </div>
                )}
              </div>
            ) : null}

            {/* 4. Text Viewer */}
            {isText && textContent ? (
              <div className="w-full max-h-[68vh] overflow-auto p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 font-mono text-xs whitespace-pre-wrap text-stone-800 dark:text-stone-200 shadow-xs">
                {textContent}
              </div>
            ) : null}

            {/* 5. Spreadsheet (Excel / ODS) or Word Document Card */}
            {(!isPdf && !isImage && !(isCsv && csvContent) && !(isText && textContent)) && (
              <div className="w-full max-w-lg p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-lg text-center space-y-4">
                <div
                  className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${
                    isSpreadsheet
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
                      : isWord
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                  }`}
                >
                  {isSpreadsheet ? (
                    <FileSpreadsheet className="h-10 w-10" />
                  ) : (
                    <FileText className="h-10 w-10" />
                  )}
                </div>

                <div>
                  <h4 className="text-base font-bold text-stone-900 dark:text-stone-100">
                    {fichier.nom_fichier}
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {isSpreadsheet
                      ? 'Feuille de calcul / Tableur prêt pour consultation (Microsoft Excel, LibreOffice, Google Sheets)'
                      : isWord
                      ? 'Document bureautique format Word (Microsoft Word, LibreOffice Writer)'
                      : 'Document joint opérationnel pour les équipes terrain.'}
                  </p>
                  {fichier.taille_octets ? (
                    <p className="text-xs font-semibold text-stone-700 dark:text-stone-300 mt-2">
                      Taille du fichier : {formatFileSize(fichier.taille_octets)}
                    </p>
                  ) : null}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Télécharger le fichier</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenNewTab}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 font-semibold text-xs transition-all cursor-pointer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Ouvrir dans le navigateur</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
