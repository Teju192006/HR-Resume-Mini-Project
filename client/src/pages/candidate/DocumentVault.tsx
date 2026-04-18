import { useState } from 'react'
import { Upload, FolderPlus, Search, Lock, Download, Trash2, Eye, File, Shield, Clock } from 'lucide-react'

export default function DocumentVault() {
  const [selectedFolder, setSelectedFolder] = useState('all')

  const folders = [
    { id: 'all', name: 'All Documents', count: 12, icon: '📁' },
    { id: 'resumes', name: 'Resumes & CVs', count: 5, icon: '📄' },
    { id: 'certificates', name: 'Certificates', count: 3, icon: '🏆' },
    { id: 'transcripts', name: 'Transcripts', count: 2, icon: '🎓' },
    { id: 'personal', name: 'Personal Documents', count: 2, icon: '🔒' },
  ]

  const documents = [
    {
      id: 1,
      name: 'Resume_2024_Senior_Developer.pdf',
      folder: 'resumes',
      size: '245 KB',
      uploadDate: '2024-03-10',
      encrypted: true,
      type: 'pdf',
    },
    {
      id: 2,
      name: 'AWS_Certification.pdf',
      folder: 'certificates',
      size: '1.2 MB',
      uploadDate: '2024-03-08',
      encrypted: true,
      type: 'pdf',
    },
    {
      id: 3,
      name: 'Cover_Letter_TechCorp.docx',
      folder: 'resumes',
      size: '89 KB',
      uploadDate: '2024-03-05',
      encrypted: true,
      type: 'docx',
    },
    {
      id: 4,
      name: 'University_Transcript.pdf',
      folder: 'transcripts',
      size: '567 KB',
      uploadDate: '2024-02-28',
      encrypted: true,
      type: 'pdf',
    },
    {
      id: 5,
      name: 'Passport_Copy.pdf',
      folder: 'personal',
      size: '2.1 MB',
      uploadDate: '2024-02-20',
      encrypted: true,
      type: 'pdf',
    },
  ]

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return '📕'
      case 'docx':
        return '📘'
      case 'xlsx':
        return '📗'
      default:
        return '📄'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Document Vault</h1>
          <p className="text-gray-600 mt-1">Securely store and manage your sensitive documents</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <FolderPlus className="w-4 h-4 mr-2" />
            New Folder
          </button>
          <button className="btn-primary flex items-center">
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
            <h3 className="font-semibold text-gray-900 mb-2">🔒 Bank-Level Security</h3>
            <p className="text-sm text-gray-700">
              All documents are encrypted with AES-256 encryption at rest and in transit. 
              Only you have access to your documents. We use the same security standards as major financial institutions.
            </p>
          </div>
        </div>
      </div>

      {/* Storage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Storage Used</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">4.2 GB / 10 GB</p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div className="bg-primary-600 h-2 rounded-full" style={{ width: '42%' }} />
          </div>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Total Documents</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">12</p>
          <p className="text-xs text-green-600 mt-2">All encrypted</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Last Upload</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">2 days ago</p>
          <p className="text-xs text-gray-500 mt-2">Resume_2024.pdf</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Folders Sidebar */}
        <div className="card lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Folders</h2>
          <div className="space-y-2">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => setSelectedFolder(folder.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                  selectedFolder === folder.id
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{folder.icon}</span>
                  <span className="text-sm">{folder.name}</span>
                </div>
                <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">{folder.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Documents List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search */}
          <div className="card">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search documents..."
                className="input pl-10"
              />
            </div>
          </div>

          {/* Documents */}
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-4">
                  {/* File Icon */}
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 text-2xl">
                    {getFileIcon(doc.type)}
                  </div>

                  {/* Document Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{doc.name}</h3>
                      {doc.encrypted && (
                        <Lock className="w-4 h-4 text-green-600 flex-shrink-0" title="Encrypted" />
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <File className="w-3 h-3 mr-1" />
                        {doc.size}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(doc.uploadDate).toLocaleDateString()}
                      </span>
                      <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                        {folders.find(f => f.id === doc.folder)?.name}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                      <Eye className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                      <Download className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
