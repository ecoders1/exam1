'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Department {
  id: string
  name_en: string
}

interface AdminExamUploadProps {
  departments: Department[]
}

export function AdminExamUpload({ departments }: AdminExamUploadProps) {
  const [selectedDept, setSelectedDept] = useState('')
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedDept || !year || !file) {
      toast.error('Please fill all fields and select a file')
      return
    }

    setUploading(true)
    setProgress('Uploading document...')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('department_id', selectedDept)
      formData.append('year', year)

      // Call API route to process document
      const response = await fetch('/api/admin/upload-exam', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const result = await response.json()
      toast.success(`Successfully extracted ${result.questionCount} questions!`)
      
      // Reset form
      setSelectedDept('')
      setYear(new Date().getFullYear().toString())
      setFile(null)
      setProgress('')
    } catch {
      toast.error('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const acceptedFormats = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Exam</h1>
        <p className="text-slate-400 text-sm mt-1">
          Upload documents to automatically extract MCQ questions using AI
        </p>
      </div>

      <div className="glass-card rounded-3xl p-6 space-y-5">
        {/* Department selection */}
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-3">
            Select Department
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full glass-card rounded-2xl px-4 py-3.5 text-white bg-white/5 border border-white/10 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm"
          >
            <option value="" disabled>Choose a department</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name_en}</option>
            ))}
          </select>
        </div>

        {/* Year input */}
        <Input
          label="Exam Year"
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="2024"
          min="2000"
          max="2100"
        />

        {/* File upload */}
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-3">
            Upload Exam Document
          </label>
          <div className="relative">
            <input
              type="file"
              accept={acceptedFormats}
              onChange={handleFileChange}
              className="hidden"
              id="exam-file"
              disabled={uploading}
            />
            <label
              htmlFor="exam-file"
              className={cn(
                'block glass rounded-3xl p-8 border-2 border-dashed border-white/20 hover:border-blue-500/50 cursor-pointer transition-all text-center',
                uploading && 'opacity-50 pointer-events-none'
              )}
            >
              {file ? (
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle className="w-10 h-10 text-green-400" />
                  <div>
                    <p className="text-white font-medium text-sm">{file.name}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <FileText className="w-10 h-10 text-slate-600" />
                  <div>
                    <p className="text-white text-sm font-medium">Click to upload exam document</p>
                    <p className="text-slate-500 text-xs mt-1">
                      PDF, Word, PowerPoint, Excel, or Text files
                    </p>
                  </div>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Upload button */}
        <Button
          onClick={handleUpload}
          disabled={!selectedDept || !year || !file || uploading}
          loading={uploading}
          fullWidth
          size="lg"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {progress || 'Processing...'}
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload & Extract Questions
            </>
          )}
        </Button>

        {/* Info */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4">
          <p className="text-blue-400 text-xs font-medium mb-2">How it works:</p>
          <ul className="text-slate-400 text-xs space-y-1 list-disc list-inside">
            <li>Upload your exam document in any supported format</li>
            <li>AI extracts text content from the document</li>
            <li>Questions are automatically generated with 4 options</li>
            <li>Correct answers and explanations are included</li>
            <li>Questions appear immediately in the selected department</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
