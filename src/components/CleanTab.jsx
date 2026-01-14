import { useState } from 'react'
import { Sparkles, Play, Check, AlertTriangle, Info } from 'lucide-react'
import { useContacts } from '../context/ContactContext'

const MOCK_VALUES = {
  firstname: ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery'],
  lastname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'],
  phone: ['+1-555-100-0001', '+1-555-100-0002', '+1-555-100-0003', '+1-555-100-0004'],
  company: ['Acme Corp', 'Tech Solutions', 'Global Industries', 'Innovation Labs', 'Digital Services'],
  jobtitle: ['Manager', 'Developer', 'Analyst', 'Consultant', 'Director', 'Specialist'],
  city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'San Francisco'],
  state: ['NY', 'CA', 'IL', 'TX', 'AZ', 'CA'],
  country: ['USA', 'USA', 'USA', 'USA', 'USA', 'USA'],
}

export default function CleanTab() {
  const { originalContacts, cleanedContacts, setCleanedContacts, cleaningIssues, setCleaningIssues } = useContacts()
  const [cleaning, setCleaning] = useState(false)
  const [progress, setProgress] = useState(0)

  const getRandomMockValue = (field) => {
    const values = MOCK_VALUES[field]
    if (!values) return 'Unknown'
    return values[Math.floor(Math.random() * values.length)]
  }

  const cleanContacts = async () => {
    if (originalContacts.length === 0) return

    setCleaning(true)
    setProgress(0)
    const issues = []
    const cleaned = []

    for (let i = 0; i < originalContacts.length; i++) {
      const contact = { ...originalContacts[i] }
      const contactIssues = []

      // Check and fill missing fields
      const fieldsToCheck = ['firstname', 'lastname', 'phone', 'company', 'jobtitle', 'city', 'state', 'country']
      
      fieldsToCheck.forEach(field => {
        if (!contact[field] || contact[field].trim() === '') {
          const mockValue = getRandomMockValue(field)
          contactIssues.push({
            type: 'missing',
            field,
            email: contact.email,
            action: `Added mock ${field}: "${mockValue}"`
          })
          contact[field] = mockValue
        }
      })

      // Check for invalid email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(contact.email)) {
        contactIssues.push({
          type: 'invalid',
          field: 'email',
          email: contact.email,
          action: 'Invalid email format detected'
        })
      }

      // Trim whitespace from all fields
      Object.keys(contact).forEach(key => {
        if (typeof contact[key] === 'string') {
          const trimmed = contact[key].trim()
          if (trimmed !== contact[key]) {
            contactIssues.push({
              type: 'whitespace',
              field: key,
              email: contact.email,
              action: `Trimmed whitespace from ${key}`
            })
            contact[key] = trimmed
          }
        }
      })

      if (contactIssues.length > 0) {
        issues.push(...contactIssues)
      }

      cleaned.push(contact)
      setProgress(Math.round(((i + 1) / originalContacts.length) * 100))
      
      // Small delay for visual feedback
      if (i % 10 === 0) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }

    setCleanedContacts(cleaned)
    setCleaningIssues(issues)
    setCleaning(false)
  }

  const issuesByType = cleaningIssues.reduce((acc, issue) => {
    acc[issue.type] = (acc[issue.type] || 0) + 1
    return acc
  }, {})

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Sparkles size={24} />
            Clean Bot
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The Clean Bot identifies missing fields in your contacts and fills them with mock values 
          to maintain data consistency. It also trims whitespace and validates email formats.
        </p>

        {originalContacts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p>No contacts uploaded yet. Please upload a CSV file first.</p>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{originalContacts.length}</div>
                <div className="stat-label">Total Contacts</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: cleanedContacts.length > 0 ? 'var(--success)' : 'var(--text-secondary)' }}>
                  {cleanedContacts.length}
                </div>
                <div className="stat-label">Cleaned Contacts</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--warning)' }}>
                  {cleaningIssues.length}
                </div>
                <div className="stat-label">Issues Found & Fixed</div>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              onClick={cleanContacts}
              disabled={cleaning}
              style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}
            >
              {cleaning ? (
                <>Processing...</>
              ) : cleanedContacts.length > 0 ? (
                <><Check size={18} /> Re-run Clean Bot</>
              ) : (
                <><Play size={18} /> Run Clean Bot</>
              )}
            </button>

            {cleaning && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}
          </>
        )}
      </div>

      {cleaningIssues.length > 0 && (
        <>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Info size={24} />
                Issues Summary
              </h2>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--error)' }}>
                  {issuesByType.missing || 0}
                </div>
                <div className="stat-label">Missing Fields Filled</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--warning)' }}>
                  {issuesByType.whitespace || 0}
                </div>
                <div className="stat-label">Whitespace Trimmed</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--error)' }}>
                  {issuesByType.invalid || 0}
                </div>
                <div className="stat-label">Invalid Emails</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <AlertTriangle size={24} />
                Detailed Issues Log
              </h2>
              <span className="badge badge-warning">{cleaningIssues.length} issues</span>
            </div>

            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <ul className="issue-list">
                {cleaningIssues.slice(0, 50).map((issue, index) => (
                  <li key={index} className="issue-item">
                    <div className={`issue-icon ${issue.type === 'invalid' ? 'error' : 'fixed'}`}>
                      {issue.type === 'invalid' ? '!' : '✓'}
                    </div>
                    <div>
                      <strong>{issue.email}</strong>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
                        {issue.action}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              {cleaningIssues.length > 50 && (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem' }}>
                  Showing 50 of {cleaningIssues.length} issues
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {cleanedContacts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Check size={24} />
              Cleaned Contacts Preview
            </h2>
            <span className="badge badge-success">{cleanedContacts.length} contacts</span>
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
                  <th>Job Title</th>
                </tr>
              </thead>
              <tbody>
                {cleanedContacts.slice(0, 10).map((contact, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{contact.email}</td>
                    <td>{contact.firstname}</td>
                    <td>{contact.lastname}</td>
                    <td>{contact.phone}</td>
                    <td>{contact.company}</td>
                    <td>{contact.jobtitle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
