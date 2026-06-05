import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Upload, FolderPlus, Search, Lock, Download, Trash2, Eye,
  File, Shield, Clock, X, Loader2, FolderOpen, AlertCircle,
  ShieldCheck, ShieldAlert, ShieldOff, BadgeCheck,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { motion, AnimatePresence } from 'framer-motion'

// ── Types ─────────────────────────────────────────────────────────────────────
interface VaultFolder {
  id: string
  name: string
  created_at: string
}

interface VaultDocument {
  id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  folder_id: string | null
  description: string | null
  uploaded_at: string
  digilocker_verification_id?: string | null
  digilocker_status?: 'verified' | 'pending_review' | 'failed' | null
  digilocker_submitted_at?: string | null
  digilocker_note?: string | null
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getFileIcon(type: string): string {
  switch (type.toLowerCase()) {
    case 'pdf': return '📕'
    case 'docx':
    case 'doc': return '📘'
    case 'txt': return '📄'
    case 'png':
    case 'jpg':
    case 'jpeg': return '🖼️'
    default: return '📄'
  }
}

// ── DigiLocker status badge ───────────────────────────────────────────────────
function DigiLockerBadge({ status }: { status?: string | null }) {
  if (!status) return null
  if (status === 'verified') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
      <BadgeCheck className="w-3 h-3" /> DigiLocker Verified
    </span>
  )
  if (status === 'pending_review') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
      <ShieldCheck className="w-3 h-3" /> Pending Review
    </span>
  )
  if (status === 'failed') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
      <ShieldOff className="w-3 h-3" /> Verification Failed
    </span>
  )
  return null
}

// ── New Folder Modal ──────────────────────────────────────────────────────────
function NewFolderModal({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (folder: VaultFolder) => void
}) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      const res = await api.post('/vault/folders', { name: name.trim() })
      onCreated(res.data.data)
      toast.success(`Folder "${name.trim()}" created`)
      onClose()
    } catch {
      // error toast handled by api interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">New Folder</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Folder Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Certificates"
              className="input w-full"
              maxLength={100}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={loading || !name.trim()}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Folder
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Upload Document Modal ─────────────────────────────────────────────────────
function UploadModal({
  folders,
  onClose,
  onUploaded,
}: {
  folders: VaultFolder[]
  onClose: () => void
  onUploaded: (doc: VaultDocument) => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [folderId, setFolderId] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      if (folderId) formData.append('folder_id', folderId)
      if (description) formData.append('description', description)

      const res = await api.post('/vault/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onUploaded(res.data.data)
      toast.success(`"${file.name}" uploaded successfully`)
      onClose()
    } catch {
      // error toast handled by api interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              dragOver
                ? 'border-primary-500 bg-primary-50'
                : file
                ? 'border-green-400 bg-green-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg"
              onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
            />
            {file ? (
              <div className="space-y-1">
                <p className="text-2xl">{getFileIcon(file.name.split('.').pop() || '')}</p>
                <p className="font-medium text-gray-900 truncate">{file.name}</p>
                <p className="text-sm text-gray-500">{formatBytes(file.size)}</p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  className="text-xs text-red-500 hover:underline mt-1"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-10 h-10 text-gray-400 mx-auto" />
                <p className="text-sm font-medium text-gray-700">
                  Drag & drop or click to select
                </p>
                <p className="text-xs text-gray-500">PDF, DOCX, DOC, TXT, PNG, JPG (max 25 MB)</p>
              </div>
            )}
          </div>

          {/* Folder select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Save to Folder <span className="text-gray-400">(optional)</span>
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="input w-full"
            >
              <option value="">— No folder —</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this document"
              className="input w-full"
              maxLength={200}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={loading || !file}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Upload
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function DocumentVault() {
  const [folders, setFolders] = useState<VaultFolder[]>([])
  const [documents, setDocuments] = useState<VaultDocument[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [loadingFolders, setLoadingFolders] = useState(true)
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)

  // Fetch folders
  useEffect(() => {
    setLoadingFolders(true)
    api.get('/vault/folders')
      .then((res) => setFolders(res.data.data))
      .catch(() => toast.error('Failed to load folders'))
      .finally(() => setLoadingFolders(false))
  }, [])

  // Fetch documents (re-fetch when folder changes)
  useEffect(() => {
    setLoadingDocs(true)
    const params = selectedFolderId !== 'all' ? { folder_id: selectedFolderId } : {}
    api.get('/vault/documents', { params })
      .then((res) => setDocuments(res.data.data))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoadingDocs(false))
  }, [selectedFolderId])

  const handleDeleteDocument = async (doc: VaultDocument) => {
    if (!confirm(`Delete "${doc.file_name}"? This cannot be undone.`)) return
    setDeletingId(doc.id)
    try {
      await api.delete(`/vault/documents/${doc.id}`)
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
      toast.success('Document deleted')
    } catch {
      // handled by interceptor
    } finally {
      setDeletingId(null)
    }
  }

  const handleVerify = async (doc: VaultDocument) => {
    if (doc.digilocker_status === 'verified') {
      toast('This document is already verified.', { icon: '✅' }); return
    }
    if (doc.digilocker_status === 'pending_review') {
      toast('Verification already submitted — pending admin review.', { icon: '⏳' }); return
    }
    setVerifyingId(doc.id)
    try {
      const res = await api.post(`/vault/documents/${doc.id}/verify`)
      const { verificationId, status, note } = res.data.data
      setDocuments(prev => prev.map(d =>
        d.id === doc.id
          ? { ...d, digilocker_verification_id: verificationId, digilocker_status: status, digilocker_note: note }
          : d
      ))
      toast.success(`"${doc.file_name}" submitted for DigiLocker verification.\nRef: ${verificationId}`, { duration: 5000 })
    } catch {
      // handled by interceptor
    } finally {
      setVerifyingId(null)
    }
  }

  const handleDeleteFolder = async (folder: VaultFolder) => {
    if (!confirm(`Delete folder "${folder.name}"? Documents inside will be unassigned.`)) return
    try {
      await api.delete(`/vault/folders/${folder.id}`)
      setFolders((prev) => prev.filter((f) => f.id !== folder.id))
      if (selectedFolderId === folder.id) setSelectedFolderId('all')
      toast.success('Folder deleted')
    } catch {
      // handled by interceptor
    }
  }

  const filteredDocs = documents.filter((d) =>
    d.file_name.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  )

  const totalSize = documents.reduce((sum, d) => sum + d.file_size, 0)

  return (
    <div className="space-y-6">
      {/* Modals */}
      {showNewFolder && (
        <NewFolderModal
          onClose={() => setShowNewFolder(false)}
          onCreated={(f) => setFolders((prev) => [...prev, f])}
        />
      )}
      {showUpload && (
        <UploadModal
          folders={folders}
          onClose={() => setShowUpload(false)}
          onUploaded={(doc) => {
            setDocuments((prev) => [doc, ...prev])
            // If uploaded to current folder filter, keep it; otherwise switch to all
            if (selectedFolderId !== 'all' && doc.folder_id !== selectedFolderId) {
              setSelectedFolderId('all')
            }
          }}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Document Vault</h1>
          <p className="text-gray-600 mt-1">Securely store and manage your sensitive documents</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowNewFolder(true)}
            className="btn-secondary flex items-center"
          >
            <FolderPlus className="w-4 h-4 mr-2" />
            New Folder
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="btn-primary flex items-center"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Document
          </button>
        </div>
      </div>

      {/* Security Banner */}
      <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">🔒 Secure Storage</h3>
            <p className="text-sm text-gray-700">
              Your documents are stored securely on the server. Only you can access them via your authenticated session.
            </p>
          </div>
        </div>
      </div>

      {/* Storage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Storage Used</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatBytes(totalSize)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Total Documents</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{documents.length}</p>
          <p className="text-xs text-green-600 mt-2">All secured</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Folders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{folders.length}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Folders Sidebar */}
        <div className="card lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Folders</h2>
          {loadingFolders ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-1">
              {/* All Documents */}
              <button
                onClick={() => setSelectedFolderId('all')}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                  selectedFolderId === 'all'
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <FolderOpen className="w-5 h-5" />
                  <span className="text-sm">All Documents</span>
                </div>
                <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full">
                  {documents.length}
                </span>
              </button>

              {/* User folders */}
              {folders.map((folder) => {
                const count = documents.filter((d) => d.folder_id === folder.id).length
                return (
                  <div key={folder.id} className="group relative">
                    <button
                      onClick={() => setSelectedFolderId(folder.id)}
                      className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors pr-10 ${
                        selectedFolderId === folder.id
                          ? 'bg-primary-50 text-primary-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">📁</span>
                        <span className="text-sm truncate">{folder.name}</span>
                      </div>
                      <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full flex-shrink-0">
                        {count}
                      </span>
                    </button>
                    <button
                      onClick={() => handleDeleteFolder(folder)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })}

              {folders.length === 0 && (
                <p className="text-xs text-gray-400 px-4 py-2">
                  No folders yet. Create one to organise your documents.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Documents List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search */}
          <div className="card">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="input pl-10 w-full"
              />
            </div>
          </div>

          {/* Documents */}
          {loadingDocs ? (
            <div className="card flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="card flex flex-col items-center py-16 text-center">
              <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">
                {search ? 'No documents match your search' : 'No documents here yet'}
              </p>
              {!search && (
                <button
                  onClick={() => setShowUpload(true)}
                  className="btn-primary mt-4 flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload your first document
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocs.map((doc) => (
                <div key={doc.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4">
                    {/* File Icon */}
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 text-2xl">
                      {getFileIcon(doc.file_type)}
                    </div>

                    {/* Document Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-gray-900 truncate">{doc.file_name}</h3>
                        <Lock className="w-4 h-4 text-green-600 flex-shrink-0" aria-label="Secured" />
                        <DigiLockerBadge status={doc.digilocker_status} />
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                        <span className="flex items-center">
                          <File className="w-3 h-3 mr-1" />
                          {formatBytes(doc.file_size)}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {new Date(doc.uploaded_at).toLocaleDateString()}
                        </span>
                        {doc.folder_id && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                            {folders.find((f) => f.id === doc.folder_id)?.name ?? 'Folder'}
                          </span>
                        )}
                        {doc.description && (
                          <span className="text-xs text-gray-400 truncate max-w-xs">
                            {doc.description}
                          </span>
                        )}
                      </div>
                      {doc.digilocker_note && doc.digilocker_status && (
                        <p className="text-xs text-gray-400 mt-1 italic">{doc.digilocker_note}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                      {/* DigiLocker Verify Button */}
                      <button
                        onClick={() => handleVerify(doc)}
                        disabled={verifyingId === doc.id || doc.digilocker_status === 'verified'}
                        title={
                          doc.digilocker_status === 'verified' ? 'Already verified' :
                          doc.digilocker_status === 'pending_review' ? 'Pending admin review' :
                          'Verify via DigiLocker'
                        }
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 ${
                          doc.digilocker_status === 'verified'
                            ? 'bg-green-100 text-green-700 cursor-default'
                            : doc.digilocker_status === 'pending_review'
                            ? 'bg-yellow-100 text-yellow-700 cursor-default'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {verifyingId === doc.id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : doc.digilocker_status === 'verified'
                          ? <BadgeCheck className="w-3.5 h-3.5" />
                          : <ShieldAlert className="w-3.5 h-3.5" />
                        }
                        {verifyingId === doc.id
                          ? 'Submitting...'
                          : doc.digilocker_status === 'verified'
                          ? 'Verified'
                          : doc.digilocker_status === 'pending_review'
                          ? 'Under Review'
                          : 'Verify Document'
                        }
                      </button>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="w-5 h-5" />
                      </a>
                      <a
                        href={doc.file_url}
                        download={doc.file_name}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="Download"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                      <button
                        onClick={() => handleDeleteDocument(doc)}
                        disabled={deletingId === doc.id}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        {deletingId === doc.id
                          ? <Loader2 className="w-5 h-5 animate-spin" />
                          : <Trash2 className="w-5 h-5" />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
