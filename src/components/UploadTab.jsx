import { useState, useRef } from 'react'
import { Upload, FileSpreadsheet, Check, AlertCircle, Trash2 } from 'lucide-react'
import Papa from 'papaparse'
import { useContacts } from '../context/ContactContext'

export default function UploadTab() {
  const { originalContacts, setOriginalContacts, setCleanedContacts, setStandardizedContacts } = useContacts()
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [parseErrors, setParseErrors] = useState([])
  const fileInputRef = useRef(null)

  const requiredFields = ['email']
  const optionalFields = ['firstname', 'lastname', 'phone', 'company', 'jobtitle', 'city', 'state', 'country']

  const handleFile = (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setUploadStatus({ type: 'error', message: 'Please upload a valid CSV file' })
      return
    }

    setUploading(true)
    setParseErrors([])

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const { data, errors } = results
        
        if (errors.length > 0) {
          setParseErrors(errors.slice(0, 5))
        }

        // Normalize headers to lowercase
        const normalizedData = data.map(row => {
          const normalized = {}
          Object.keys(row).forEach(key => {
            normalized[key.toLowerCase().trim()] = row[key]
          })
          return normalized
        })

        // Check for required fields
        const headers = Object.keys(normalizedData[0] || {})
        const missingRequired = requiredFields.filter(f => !headers.includes(f))

        if (missingRequired.length > 0) {
          setUploadStatus({ 
            type: 'error', 
            message: `Missing required fields: ${missingRequired.join(', ')}` 
          })
          setUploading(false)
          return
        }

        // Filter out empty rows
        const validData = normalizedData.filter(row => row.email && row.email.trim())

        setOriginalContacts(validData)
        setCleanedContacts([])
        setStandardizedContacts([])
        setUploadStatus({ 
          type: 'success', 
          message: `Successfully loaded ${validData.length} contacts` 
        })
        setUploading(false)
      },
      error: (error) => {
        setUploadStatus({ type: 'error', message: error.message })
        setUploading(false)
      }
    })
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    handleFile(file)
  }

  const clearContacts = () => {
    setOriginalContacts([])
    setCleanedContacts([])
    setStandardizedContacts([])
    setUploadStatus(null)
    setParseErrors([])
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Upload size={24} />
            Upload Contacts CSV
          </h2>
          {originalContacts.length > 0 && (
            <button className="btn btn-secondary" onClick={clearContacts}>
              <Trash2 size={16} />
              Clear
            </button>
          )}
        </div>

        <div
          className={`upload-area ${dragOver ? 'dragover' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleClick}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInput}
            accept=".csv"
            style={{ display: 'none' }}
          />
          
          {uploading ? (
            <div className="spinner" />
          ) : (
            <>
              <div className="upload-icon">📁</div>
              <p className="upload-text">
                Drag and drop your CSV file here, or click to browse
              </p>
              <p className="upload-hint">
                Required: email | Optional: firstname, lastname, phone, company, jobtitle, city, state, country
              </p>
            </>
          )}
        </div>

        {uploadStatus && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            borderRadius: '8px',
            background: uploadStatus.type === 'success' ? '#e5f9f6' : '#fde8e9',
            color: uploadStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {uploadStatus.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
            {uploadStatus.message}
          </div>
        )}

        {parseErrors.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <p style={{ color: 'var(--warning)', fontWeight: 500, marginBottom: '0.5rem' }}>
              ⚠️ Parse warnings:
            </p>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              {parseErrors.map((err, i) => (
                <li key={i}>Row {err.row}: {err.message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {originalContacts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <FileSpreadsheet size={24} />
              Uploaded Contacts Preview
            </h2>
            <span className="badge badge-info">{originalContacts.length} contacts</span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Email</th>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Phone</th>
                  <th>Company</th>
                </tr>
              </thead>
              <tbody>
                {originalContacts.slice(0, 10).map((contact, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{contact.email}</td>
                    <td>{contact.firstname || '-'}</td>
                    <td>{contact.lastname || '-'}</td>
                    <td>{contact.phone || '-'}</td>
                    <td>{contact.company || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {originalContacts.length > 10 && (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '1rem' }}>
              Showing 10 of {originalContacts.length} contacts
            </p>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>📋 CSV Format Guide</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Your CSV should have headers in the first row. Here's an example:
        </p>
        <div style={{ 
          background: 'var(--bg-secondary)', 
          padding: '1rem', 
          borderRadius: '8px',
          fontFamily: 'monospace',
          fontSize: '0.875rem',
          overflowX: 'auto'
        }}>
          email,firstname,lastname,phone,company,jobtitle,city,state,country<br/>
          john@example.com,John,Doe,+1-555-123-4567,Acme Inc,Developer,New York,NY,USA<br/>
          jane@example.com,Jane,Smith,(555) 987-6543,Tech Corp,Manager,San Francisco,CA,USA
        </div>
      </div>
    </div>
  )
}
