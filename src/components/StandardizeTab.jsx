import { useState } from 'react'
import { Wand2, Play, Check, ArrowRight } from 'lucide-react'
import { useContacts } from '../context/ContactContext'

export default function StandardizeTab() {
  const { cleanedContacts, standardizedContacts, setStandardizedContacts, standardizationChanges, setStandardizationChanges } = useContacts()
  const [standardizing, setStandardizing] = useState(false)
  const [progress, setProgress] = useState(0)

  const capitalizeWords = (str) => {
    if (!str) return str
    return str
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const formatPhoneNumber = (phone) => {
    if (!phone) return phone
    
    // Remove all non-numeric characters except +
    const cleaned = phone.replace(/[^\d+]/g, '')
    
    // Handle different formats
    if (cleaned.startsWith('+1') && cleaned.length === 12) {
      // +1XXXXXXXXXX -> +1 (XXX) XXX-XXXX
      return `+1 (${cleaned.slice(2, 5)}) ${cleaned.slice(5, 8)}-${cleaned.slice(8)}`
    } else if (cleaned.startsWith('1') && cleaned.length === 11) {
      // 1XXXXXXXXXX -> +1 (XXX) XXX-XXXX
      return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
    } else if (cleaned.length === 10) {
      // XXXXXXXXXX -> +1 (XXX) XXX-XXXX
      return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
    } else if (cleaned.startsWith('+') && cleaned.length > 10) {
      // International format - keep as is but format nicely
      const countryCode = cleaned.slice(0, cleaned.length - 10)
      const number = cleaned.slice(-10)
      return `${countryCode} (${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6)}`
    }
    
    return phone // Return original if can't parse
  }

  const standardizeContacts = async () => {
    if (cleanedContacts.length === 0) return

    setStandardizing(true)
    setProgress(0)
    const changes = []
    const standardized = []

    for (let i = 0; i < cleanedContacts.length; i++) {
      const contact = { ...cleanedContacts[i] }
      const contactChanges = []

      // Standardize first name
      if (contact.firstname) {
        const newFirstname = capitalizeWords(contact.firstname)
        if (newFirstname !== contact.firstname) {
          contactChanges.push({
            field: 'firstname',
            email: contact.email,
            original: contact.firstname,
            standardized: newFirstname
          })
          contact.firstname = newFirstname
        }
      }

      // Standardize last name
      if (contact.lastname) {
        const newLastname = capitalizeWords(contact.lastname)
        if (newLastname !== contact.lastname) {
          contactChanges.push({
            field: 'lastname',
            email: contact.email,
            original: contact.lastname,
            standardized: newLastname
          })
          contact.lastname = newLastname
        }
      }

      // Standardize phone number
      if (contact.phone) {
        const newPhone = formatPhoneNumber(contact.phone)
        if (newPhone !== contact.phone) {
          contactChanges.push({
            field: 'phone',
            email: contact.email,
            original: contact.phone,
            standardized: newPhone
          })
          contact.phone = newPhone
        }
      }

      // Standardize company name
      if (contact.company) {
        const newCompany = capitalizeWords(contact.company)
        if (newCompany !== contact.company) {
          contactChanges.push({
            field: 'company',
            email: contact.email,
            original: contact.company,
            standardized: newCompany
          })
          contact.company = newCompany
        }
      }

      // Standardize job title
      if (contact.jobtitle) {
        const newJobtitle = capitalizeWords(contact.jobtitle)
        if (newJobtitle !== contact.jobtitle) {
          contactChanges.push({
            field: 'jobtitle',
            email: contact.email,
            original: contact.jobtitle,
            standardized: newJobtitle
          })
          contact.jobtitle = newJobtitle
        }
      }

      // Standardize city
      if (contact.city) {
        const newCity = capitalizeWords(contact.city)
        if (newCity !== contact.city) {
          contactChanges.push({
            field: 'city',
            email: contact.email,
            original: contact.city,
            standardized: newCity
          })
          contact.city = newCity
        }
      }

      // Standardize state (uppercase)
      if (contact.state) {
        const newState = contact.state.toUpperCase()
        if (newState !== contact.state) {
          contactChanges.push({
            field: 'state',
            email: contact.email,
            original: contact.state,
            standardized: newState
          })
          contact.state = newState
        }
      }

      // Standardize country (uppercase)
      if (contact.country) {
        const newCountry = contact.country.toUpperCase()
        if (newCountry !== contact.country) {
          contactChanges.push({
            field: 'country',
            email: contact.email,
            original: contact.country,
            standardized: newCountry
          })
          contact.country = newCountry
        }
      }

      // Lowercase email
      if (contact.email) {
        const newEmail = contact.email.toLowerCase()
        if (newEmail !== contact.email) {
          contactChanges.push({
            field: 'email',
            email: contact.email,
            original: contact.email,
            standardized: newEmail
          })
          contact.email = newEmail
        }
      }

      if (contactChanges.length > 0) {
        changes.push(...contactChanges)
      }

      standardized.push(contact)
      setProgress(Math.round(((i + 1) / cleanedContacts.length) * 100))

      if (i % 10 === 0) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }

    setStandardizedContacts(standardized)
    setStandardizationChanges(changes)
    setStandardizing(false)
  }

  const changesByField = standardizationChanges.reduce((acc, change) => {
    acc[change.field] = (acc[change.field] || 0) + 1
    return acc
  }, {})

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Wand2 size={24} />
            Standardize Bot
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The Standardize Bot fixes name and phone number formats for consistency:
        </p>

        <ul style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', paddingLeft: '1.5rem' }}>
          <li>Names: Proper case (john doe → John Doe)</li>
          <li>Phone: Standard format (+1 (XXX) XXX-XXXX)</li>
          <li>Email: Lowercase</li>
          <li>State/Country: Uppercase</li>
        </ul>

        {cleanedContacts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🧹</div>
            <p>Please run the Clean Bot first to prepare your contacts.</p>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{cleanedContacts.length}</div>
                <div className="stat-label">Cleaned Contacts</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: standardizedContacts.length > 0 ? 'var(--success)' : 'var(--text-secondary)' }}>
                  {standardizedContacts.length}
                </div>
                <div className="stat-label">Standardized</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--primary)' }}>
                  {standardizationChanges.length}
                </div>
                <div className="stat-label">Fields Updated</div>
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={standardizeContacts}
              disabled={standardizing}
              style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}
            >
              {standardizing ? (
                <>Processing...</>
              ) : standardizedContacts.length > 0 ? (
                <><Check size={18} /> Re-run Standardize Bot</>
              ) : (
                <><Play size={18} /> Run Standardize Bot</>
              )}
            </button>

            {standardizing && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}
          </>
        )}
      </div>

      {standardizationChanges.length > 0 && (
        <>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Changes by Field</h2>
            </div>

            <div className="stats-grid">
              {Object.entries(changesByField).map(([field, count]) => (
                <div key={field} className="stat-card">
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>{count}</div>
                  <div className="stat-label">{field}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Standardization Changes</h2>
              <span className="badge badge-info">{standardizationChanges.length} changes</span>
            </div>

            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {standardizationChanges.slice(0, 30).map((change, index) => (
                <div key={index} className="comparison-row">
                  <div>
                    <span className="badge badge-warning" style={{ marginBottom: '0.25rem' }}>{change.field}</span>
                    <div className="original-value">{change.original}</div>
                  </div>
                  <ArrowRight className="comparison-arrow" size={20} />
                  <div className="new-value">{change.standardized}</div>
                </div>
              ))}
              {standardizationChanges.length > 30 && (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem' }}>
                  Showing 30 of {standardizationChanges.length} changes
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {standardizedContacts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Check size={24} />
              Standardized Contacts Preview
            </h2>
            <span className="badge badge-success">{standardizedContacts.length} contacts</span>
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
                {standardizedContacts.slice(0, 10).map((contact, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{contact.email}</td>
                    <td>{contact.firstname}</td>
                    <td>{contact.lastname}</td>
                    <td>{contact.phone}</td>
                    <td>{contact.company}</td>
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
