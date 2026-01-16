import React, { useRef, useState } from 'react'
import { NodeConfig, KnowledgeBaseConfig as KnowledgeBaseConfigType, DocumentInfo } from '../../types'
import { uploadDocument } from '../../services/api'

interface Props {
  config: NodeConfig
  onChange: (config: Partial<NodeConfig>) => void
}

function KnowledgeBaseConfig({ config, onChange }: Props) {
  const kbConfig = config as KnowledgeBaseConfigType
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setUploading(true)
    const uploadedDocs: DocumentInfo[] = [...(kbConfig.documents || [])]

    for (const file of files) {
      try {
        const result = await uploadDocument(file, 'default')
        uploadedDocs.push(result)
      } catch (error) {
        console.error('Failed to upload file:', error)
      }
    }

    onChange({ documents: uploadedDocs })
    setUploading(false)
    e.target.value = ''
  }

  const handleRemoveFile = (docId: string) => {
    const updatedDocs = kbConfig.documents.filter((d) => d.id !== docId)
    onChange({ documents: updatedDocs })
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Upload Documents
        </label>
        <div
          className="border-2 border-dashed border-gray-200 rounded-lg p-5 text-center cursor-pointer transition-all hover:border-primary-500 hover:bg-primary-50/50"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="text-3xl mb-2">📄</div>
          <div className="text-sm text-gray-500">
            {uploading ? 'Uploading...' : 'Click to upload PDF, TXT, MD files'}
          </div>
        </div>
      </div>

      {kbConfig.documents && kbConfig.documents.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Uploaded Files
          </label>
          <div className="space-y-2">
            {kbConfig.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center gap-2">
                  <span>📄</span>
                  <span className="text-xs text-gray-900">{doc.name}</span>
                  <span className="text-[10px] text-gray-500">{formatFileSize(doc.size)}</span>
                </div>
                <button
                  className="text-red-500 text-sm p-1 hover:bg-red-50 rounded"
                  onClick={() => handleRemoveFile(doc.id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Chunk Size
        </label>
        <input
          type="number"
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={kbConfig.chunkSize || 500}
          onChange={(e) => onChange({ chunkSize: parseInt(e.target.value) })}
          min={100}
          max={2000}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Chunk Overlap
        </label>
        <input
          type="number"
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={kbConfig.chunkOverlap || 50}
          onChange={(e) => onChange({ chunkOverlap: parseInt(e.target.value) })}
          min={0}
          max={500}
        />
      </div>

      <div className="flex items-center justify-between py-2">
        <span className="text-sm text-gray-900">Enable Knowledge Base</span>
        <label className="relative inline-flex cursor-pointer">
          <input
            type="checkbox"
            checked={kbConfig.enabled !== false}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
        </label>
      </div>
    </div>
  )
}

export default KnowledgeBaseConfig
