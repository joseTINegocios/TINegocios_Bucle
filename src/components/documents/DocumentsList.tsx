'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { documentsApi, ApiDocument, DocumentType, getFullUploadUrl } from '@/lib/endpoints/documents';
import { FileText, Image, File, Link2, StickyNote, Plus, X, Upload, ExternalLink } from 'lucide-react';

interface DocumentsListProps {
  blockId?: string;
  entityId?: string;
  onDocumentCreated?: (doc: ApiDocument) => void;
  onDocumentDeleted?: (docId: string) => void;
}

export default function DocumentsList({
  blockId,
  entityId,
  onDocumentCreated,
  onDocumentDeleted,
}: DocumentsListProps) {
  const [documents, setDocuments] = useState<ApiDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDocType, setNewDocType] = useState<DocumentType>('file');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');
  const [newDocContent, setNewDocContent] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      const docs = await documentsApi.getAll(blockId, entityId);
      setDocuments(docs);
    } catch (e) {
      console.error('Failed to load documents:', e);
    }
  }, [blockId, entityId]);

  useEffect(() => {
    let cancelled = false;
    if (blockId || entityId) {
      (async () => {
        setLoading(true);
        if (!cancelled) {
          await loadDocuments();
          if (!cancelled) setLoading(false);
        }
      })();
    }
    return () => { cancelled = true; };
  }, [blockId, entityId, loadDocuments]);

  const getTypeIcon = (type: DocumentType) => {
    switch (type) {
      case 'image':
        return <Image className="w-4 h-4" aria-label="imagen" />;
      case 'pdf':
        return <FileText className="w-4 h-4" />;
      case 'link':
        return <Link2 className="w-4 h-4" />;
      case 'note':
        return <StickyNote className="w-4 h-4" />;
      default:
        return <File className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: DocumentType) => {
    switch (type) {
      case 'image':
        return 'Imagen';
      case 'pdf':
        return 'PDF';
      case 'link':
        return 'Enlace';
      case 'note':
        return 'Nota';
      default:
        return 'Archivo';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadRes = await documentsApi.upload(file);
      const type: DocumentType = file.type.startsWith('image/')
        ? 'image'
        : file.type === 'application/pdf'
        ? 'pdf'
        : 'file';

      const doc = await documentsApi.create({
        blockId,
        entityId,
        title: file.name,
        type,
        url: uploadRes.url,
      });

      setDocuments((prev) => [...prev, doc]);
      onDocumentCreated?.(doc);
      setShowAddForm(false);
    } catch (e) {
      console.error('Upload failed:', e);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddDocument = async () => {
    if (!newDocTitle.trim()) return;

    try {
      const doc = await documentsApi.create({
        blockId,
        entityId,
        title: newDocTitle.trim(),
        type: newDocType,
        url: newDocType === 'link' ? newDocUrl.trim() : undefined,
        content: newDocType === 'note' ? newDocContent.trim() : undefined,
      });

      setDocuments((prev) => [...prev, doc]);
      onDocumentCreated?.(doc);
      setShowAddForm(false);
      setNewDocTitle('');
      setNewDocUrl('');
      setNewDocContent('');
    } catch (e) {
      console.error('Failed to create document:', e);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      await documentsApi.delete(docId);
      setDocuments((prev) => prev.filter((d) => d._id !== docId));
      onDocumentDeleted?.(docId);
    } catch (e) {
      console.error('Failed to delete document:', e);
    }
  };

  if (!blockId && !entityId) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          Documentos
        </h4>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          Agregar
        </button>
      </div>

      {showAddForm && (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex gap-2">
            {(['file', 'note', 'link'] as DocumentType[]).map((type) => (
              <button
                key={type}
                onClick={() => setNewDocType(type)}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                  newDocType === type
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {type === 'file' && <Upload className="w-3.5 h-3.5" />}
                {type === 'note' && <StickyNote className="w-3.5 h-3.5" />}
                {type === 'link' && <Link2 className="w-3.5 h-3.5" />}
                {type === 'file' ? 'Archivo' : type === 'note' ? 'Nota' : 'Enlace'}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Título"
            value={newDocTitle}
            onChange={(e) => setNewDocTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          {newDocType === 'file' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.txt"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full py-2 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                {uploading ? 'Subiendo...' : 'Seleccionar archivo'}
              </button>
            </div>
          ) : newDocType === 'link' ? (
            <input
              type="url"
              placeholder="URL (https://...)"
              value={newDocUrl}
              onChange={(e) => setNewDocUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          ) : (
            <textarea
              placeholder="Contenido de la nota..."
              value={newDocContent}
              onChange={(e) => setNewDocContent(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancelar
            </button>
            <button
              onClick={handleAddDocument}
              disabled={!newDocTitle.trim() || (newDocType === 'link' && !newDocUrl.trim())}
              className="flex-1 py-2 px-3 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-400 text-center py-2">Cargando...</div>
      ) : documents.length > 0 ? (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 hover:border-slate-200 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                {getTypeIcon(doc.type)}
              </div>
              <div className="flex-1 min-w-0">
                {doc.url && doc.type !== 'note' ? (
                  <a
                    href={getFullUploadUrl(doc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-slate-700 hover:text-indigo-600 flex items-center gap-1 truncate"
                  >
                    {doc.title}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-sm font-medium text-slate-700 truncate">{doc.title}</p>
                )}
                <p className="text-xs text-slate-400">{getTypeLabel(doc.type)}</p>
              </div>
              <button
                onClick={() => handleDeleteDocument(doc._id)}
                className="p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-slate-400 text-center py-4">
          No hay documentos
        </div>
      )}
    </div>
  );
}