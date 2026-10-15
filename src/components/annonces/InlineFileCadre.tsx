import React, { useState } from 'react';
import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileArchive,
  File,
  Eye,
  Download,
  ExternalLink,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Sparkles,
} from 'lucide-react';
import { AnnonceFichier } from '../../types';

interface InlineFileCadreProps {
  fichier: AnnonceFichier;
  mode?: 'card' | 'detail';
  onPreview?: (f: AnnonceFichier) => void;
  onDownload?: (f: AnnonceFichier) => void;
}

export const InlineFileCadre: React.FC<InlineFileCadreProps> = ({
  fichier,
  mode = 'card',
  onPreview,
  onDownload,
}) => {
  const [imageError, setImageError] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const fileSource = fichier.data_url || fichier.url || fichier.chemin_storage || '';
  const nomFichier = fichier.nom_fichier || 'fichier';
  const ext = nomFichier.split('.').pop()?.toLowerCase() || '';
  const mime = (fichier.type_mime || '').toLowerCase();

  const isPdf = mime.includes('pdf') || ext === 'pdf';
  const isImage = (mime.includes('image') || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext)) && !imageError;
  const isSpreadsheet =
    mime.includes('spreadsheet') ||
    mime.includes('excel') ||
    mime.includes('csv') ||
    ['xls', 'xlsx', 'csv', 'ods'].includes(ext);
  const isCsv = ext === 'csv' || mime.includes('csv');
  const isWord = ['doc', 'docx', 'rtf', 'odt'].includes(ext) || mime.includes('word');
  const isArchive = ['zip', 'rar', 'tar', 'gz', '7z'].includes(ext) || mime.includes('zip');

  const formatFileSize = (bytes?: number): string => {
    if (!bytes || bytes === 0) return '';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    return `${Math.round(bytes / 1024)} Ko`;
  };

  const handleDownload = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onDownload) {
      onDownload(fichier);
      return;
    }
    if (!fileSource) return;

    if (fileSource.startsWith('/api/')) {
      const link = document.createElement('a');
      link.href = `${fileSource}?download=1`;
      link.download = nomFichier;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const link = document.createElement('a');
    link.href = fileSource;
    link.download = nomFichier;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenPreview = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onPreview) {
      onPreview(fichier);
    } else if (fileSource) {
      window.open(fileSource, '_blank');
    }
  };

  const handleOpenNewTab = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (fileSource) {
      window.open(fileSource, '_blank');
    }
  };

  // --------------------------------------------------------------------------
  // MODE: CARD (Direct visual cadre inside the card in the list/grid)
  // --------------------------------------------------------------------------
  if (mode === 'card') {
    // 1. IMAGE IN CARD CADRE
    if (isImage && fileSource) {
      return (
        <div
          onClick={handleOpenPreview}
          className="group/filecadre relative mt-3 w-full overflow-hidden rounded-xl border border-stone-200/90 bg-stone-100 dark:border-stone-800 dark:bg-stone-950 shadow-2xs hover:border-purple-400 dark:hover:border-purple-700 transition-all cursor-pointer"
        >
          <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-stone-900/5 dark:bg-stone-950">
            <img
              src={fileSource}
              alt={nomFichier}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover sm:object-contain transition-transform duration-300 group-hover/filecadre:scale-105"
            />
            {/* Top Badge */}
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-stone-900/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
              <FileImage className="h-3 w-3 text-purple-300" />
              <span>Image</span>
            </div>

            {/* Quick Actions overlay */}
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-90 group-hover/filecadre:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleOpenPreview}
                className="rounded-lg bg-stone-900/80 p-1.5 text-white hover:bg-stone-900 backdrop-blur-xs transition-colors cursor-pointer"
                title="Afficher en plein écran"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="rounded-lg bg-stone-900/80 p-1.5 text-white hover:bg-emerald-600 backdrop-blur-xs transition-colors cursor-pointer"
                title="Télécharger le fichier"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Bottom Caption bar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-transparent p-2.5 pt-6 text-white flex items-center justify-between">
              <span className="truncate text-xs font-medium text-stone-100 max-w-[200px]" title={nomFichier}>
                {nomFichier}
              </span>
              {fichier.taille_octets ? (
                <span className="text-[10px] text-stone-300 font-mono shrink-0">
                  {formatFileSize(fichier.taille_octets)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    // 2. PDF IN CARD CADRE
    if (isPdf) {
      return (
        <div
          onClick={handleOpenPreview}
          className="group/filecadre relative mt-3 w-full overflow-hidden rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 p-3 shadow-2xs hover:border-rose-300 dark:hover:border-rose-800 transition-all cursor-pointer"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-stone-900 dark:text-stone-100" title={nomFichier}>
                  {nomFichier}
                </p>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">
                  {formatFileSize(fichier.taille_octets) || 'Document PDF'} · Document PDF
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-md bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-700 dark:bg-rose-900/70 dark:text-rose-300 font-mono">
              PDF
            </span>
          </div>

          {/* Embedded Visual Frame */}
          <div className="relative h-44 sm:h-48 w-full overflow-hidden rounded-lg border border-rose-200/80 bg-white dark:border-rose-900/40 dark:bg-stone-900 shadow-2xs">
            {fileSource ? (
              <iframe
                src={`${fileSource}#toolbar=0&navpanes=0&scrollbar=0`}
                title={nomFichier}
                className="h-full w-full border-0 pointer-events-none opacity-90 group-hover/filecadre:opacity-100 transition-opacity"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-xs text-stone-400 p-4 text-center">
                <FileText className="h-10 w-10 text-rose-400 mb-2" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">{nomFichier}</span>
                <span className="text-[11px] text-stone-400 mt-1">Document PDF prêt à être consulté</span>
              </div>
            )}

            {/* Hover overlay with Call to Action */}
            <div className="absolute inset-0 bg-stone-900/10 group-hover/filecadre:bg-stone-900/25 transition-colors flex items-center justify-center p-2">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900/90 hover:bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white shadow-md backdrop-blur-xs group-hover/filecadre:scale-105 transition-transform">
                <Eye className="h-3.5 w-3.5 text-rose-300" />
                <span>Consulter le PDF</span>
              </div>
            </div>
          </div>

          {/* Card action bar */}
          <div className="mt-2.5 flex items-center justify-between text-[11px] pt-1.5 border-t border-rose-100 dark:border-rose-950/60 text-stone-600 dark:text-stone-400">
            <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
              <span>Prêt pour consultation</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-stone-600 hover:text-emerald-700 hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer"
                title="Télécharger"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="text-[10px] font-semibold">Télécharger</span>
              </button>
              <button
                type="button"
                onClick={handleOpenNewTab}
                className="p-1 rounded-md text-stone-500 hover:text-blue-600 hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer"
                title="Plein écran"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 3. SPREADSHEET (EXCEL / CSV) IN CARD CADRE
    if (isSpreadsheet) {
      return (
        <div
          onClick={handleOpenPreview}
          className="group/filecadre relative mt-3 w-full overflow-hidden rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 shadow-2xs hover:border-emerald-300 dark:hover:border-emerald-800 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-stone-900 dark:text-stone-100" title={nomFichier}>
                  {nomFichier}
                </p>
                <p className="text-[10px] text-stone-500 dark:text-stone-400">
                  {formatFileSize(fichier.taille_octets) || 'Feuille de calcul'} · {isCsv ? 'Fichier CSV' : 'Tableur Excel'}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300 font-mono">
              {isCsv ? 'CSV' : 'XLS'}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-emerald-100 dark:border-emerald-950/60 text-xs">
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              <span>Consulter les données</span>
            </span>

            <button
              type="button"
              onClick={handleDownload}
              className="p-1 rounded-md text-stone-500 hover:text-emerald-700 hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer"
              title="Télécharger"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      );
    }

    // 4. OTHER DOCUMENTS (Word, Archive, Generic)
    return (
      <div
        onClick={handleOpenPreview}
        className="group/filecadre relative mt-3 w-full overflow-hidden rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 p-3 shadow-2xs hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400">
              {isWord ? <FileText className="h-4 w-4" /> : isArchive ? <FileArchive className="h-4 w-4" /> : <File className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-stone-900 dark:text-stone-100" title={nomFichier}>
                {nomFichier}
              </p>
              <p className="text-[10px] text-stone-500 dark:text-stone-400">
                {formatFileSize(fichier.taille_octets) || 'Fichier joint'} · {ext.toUpperCase()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-white hover:text-blue-600 dark:hover:bg-stone-800 transition-colors shrink-0"
            title="Télécharger"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // MODE: DETAIL (Full-size prominent visual embed inside the modal cadre)
  // --------------------------------------------------------------------------
  return (
    <div className="w-full space-y-2 rounded-2xl border border-stone-200 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-950/50">
      {/* File header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3 dark:border-stone-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isPdf
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400'
                : isImage
                ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400'
                : isSpreadsheet
                ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400'
                : 'bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400'
            }`}
          >
            {isPdf ? (
              <FileText className="h-4 w-4" />
            ) : isImage ? (
              <FileImage className="h-4 w-4" />
            ) : isSpreadsheet ? (
              <FileSpreadsheet className="h-4 w-4" />
            ) : (
              <File className="h-4 w-4" />
            )}
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate" title={nomFichier}>
              {nomFichier}
            </h4>
            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
              {fichier.taille_octets ? <span>{formatFileSize(fichier.taille_octets)}</span> : null}
              {fichier.taille_octets ? <span aria-hidden="true">·</span> : null}
              <span className="font-mono uppercase font-semibold text-[10px]">
                {isPdf ? 'PDF' : isImage ? 'Image' : isCsv ? 'CSV' : isSpreadsheet ? 'Excel' : ext.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-1.5">
          {isImage && (
            <div className="hidden sm:flex items-center gap-1 border border-stone-200 dark:border-stone-800 rounded-lg p-0.5 bg-white dark:bg-stone-900 mr-1">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.2))}
                className="p-1 text-stone-600 hover:text-stone-900 dark:text-stone-300 rounded cursor-pointer"
                title="Zoom arrière"
              >
                <ZoomOut className="h-3 w-3" />
              </button>
              <span className="text-[10px] font-mono px-1 text-stone-500">{Math.round(zoomLevel * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.2))}
                className="p-1 text-stone-600 hover:text-stone-900 dark:text-stone-300 rounded cursor-pointer"
                title="Zoom avant"
              >
                <ZoomIn className="h-3 w-3" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenNewTab}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 dark:border-stone-700 bg-white hover:bg-stone-100 dark:bg-stone-900 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
            title="Ouvrir dans un nouvel onglet"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Plein écran</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
            title="Télécharger le fichier"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Télécharger</span>
          </button>
        </div>
      </div>

      {/* 1. PDF EMBED IN DETAIL MODAL */}
      {isPdf && fileSource && (
        <div className="w-full h-[520px] rounded-xl overflow-hidden border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-stone-900 shadow-inner">
          <object
            data={fileSource}
            type="application/pdf"
            className="w-full h-full"
          >
            <iframe
              src={fileSource}
              title={nomFichier}
              className="w-full h-full border-0"
            />
          </object>
        </div>
      )}

      {/* 2. IMAGE EMBED IN DETAIL MODAL */}
      {isImage && fileSource && (
        <div className="w-full min-h-[280px] max-h-[500px] overflow-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2 flex items-center justify-center">
          <img
            src={fileSource}
            alt={nomFichier}
            style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease-out' }}
            className="max-h-[480px] max-w-full object-contain rounded-lg shadow-sm"
          />
        </div>
      )}

      {/* 3. SPREADSHEET / OTHER DOCUMENT IN DETAIL MODAL */}
      {!isPdf && !isImage && (
        <div className="p-6 rounded-xl border border-dashed border-stone-300 dark:border-stone-800 bg-white dark:bg-stone-900 text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-2xl flex items-center justify-center bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
            {isSpreadsheet ? <FileSpreadsheet className="h-7 w-7" /> : <FileText className="h-7 w-7" />}
          </div>
          <div>
            <h5 className="text-sm font-bold text-stone-900 dark:text-stone-100">{nomFichier}</h5>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Feuille de calcul / Document opérationnel prêt pour consultation ou téléchargement.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Télécharger le fichier</span>
            </button>
            <button
              type="button"
              onClick={handleOpenNewTab}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Ouvrir</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
