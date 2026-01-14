import { useState } from 'react'
import { Rocket, CheckCircle, AlertCircle, Upload, Download, RefreshCw } from 'lucide-react'
import { useContacts } from '../context/ContactContext'

export default function SummaryTab({ apiKey }) {
  const { originalContacts, cleanedContacts, standardizedContacts, cleaningIssues, standardizationChanges, setHubspotContacts } = useContacts()
  const [pushing, setPushing] = useState(false)
  const [pushStatus, setPushStatus] = useState(null)
  const [pushProgress, setPushProgress] = useState({ current: 0, total: 0 })
  const [fetchingContacts, setFetchingContacts] = useState(false)

  const fetchHubSpotContacts = async () => {
    if (!apiKey) {
      setPushStatus({ type: 'error', message: 'Please set your HubSpot API key first' })
      return
    }

    setFetchingContacts(true)
    setPushStatus(null)

    try {
      const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts?limit=100', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to fetch contacts')
      }

      const data = await response.json()
      setHubspotContacts(data.results || [])
      setPushStatus({ type: 'success', message: `Fetched ${data.results?.length || 0} contacts from HubSpot` })
    } catch (error) {
      setPushStatus({ type: 'error', message: error.message })
    } finally {
      setFetchingContacts(false)
    }
  }

  const pushToHubSpot = async () => {
    if (!apiKey) {
      setPushStatus({ type: 'error', message: 'Please set your HubSpot API key first' })
      return
    }

    if (standardizedContacts.length === 0) {
      setPushStatus({ type: 'error', message: 'No standardized contacts to push. Please run the bots first.' })
      return
    }

    setPushing(true)
    setPushStatus(null)
    setPushProgress({ current: 0, total: standardizedContacts.length })

    const results = { success: 0, failed: 0, errors: [] }

    // Process in batches of 10
    const batchSize = 10
    for (let i = 0; i < standardizedContacts.length; i += batchSize) {
      const batch = standardizedContacts.slice(i, i + batchSize)
      
      const promises = batch.map(async (contact) => {
        try {
          const properties = {
            email: contact.email,
            firstname: contact.firstname,
            lastname: contact.lastname,
            phone: contact.phone,
            company: contact.company,
            jobtitle: contact.jobtitle,
            city: contact.city,
            state: contact.state,
            country: contact.country,
          }

          // Remove undefined/null properties
          Object.keys(properties).forEach(key => {
            if (!properties[key]) delete properties[key]
          })

          const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ properties }),
          })

          if (!response.ok) {
            const error = await response.json()
            // Check if contact already exists (409 conflict)
            if (response.status === 409) {
              // Try to update instead
              const searchResponse = await fetch(
                `https://api.hubapi.com/crm/v3/objects/contacts/search`,
                {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    filterGroups: [{
                      filters: [{
                        propertyName: 'email',
                        operator: 'EQ',
                        value: contact.email,
                      }],
                    }],
                  }),
                }
              )

              if (searchResponse.ok) {
                const searchData = await searchResponse.json()
                if (searchData.results && searchData.results.length > 0) {
                  const contactId = searchData.results[0].id
                  const updateResponse = await fetch(
                    `https://api.hubapi.com/crm/v3/objects/contacts/${contactId}`,
                    {
                      method: 'PATCH',
                      headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ properties }),
                    }
                  )

                  if (updateResponse.ok) {
                    return { success: true, updated: true }
                  }
                }
              }
            }
            throw new Error(error.message || 'Failed to create contact')
          }

          return { success: true }
        } catch (error) {
          return { success: false, email: contact.email, error: error.message }
        }
      })

      const batchResults = await Promise.all(promises)
      
      batchResults.forEach(result => {
        if (result.success) {
          results.success++
        } else {
          results.failed++
          results.errors.push({ email: result.email, error: result.error })
        }
      })

      setPushProgress({ current: Math.min(i + batchSize, standardizedContacts.length), total: standardizedContacts.length })
    }

    setPushing(false)
    
    if (results.failed === 0) {
      setPushStatus({ 
        type: 'success', 
        message: `Successfully pushed ${results.success} contacts to HubSpot!` 
      })
    } else {
      setPushStatus({ 
        type: 'warning', 
        message: `Pushed ${results.success} contacts. ${results.failed} failed.`,
        errors: results.errors
      })
    }
  }

  const downloadCSV = () => {
    if (standardizedContacts.length === 0) return

    const headers = ['email', 'firstname', 'lastname', 'phone', 'company', 'jobtitle', 'city', 'state', 'country']
    const csvContent = [
      headers.join(','),
      ...standardizedContacts.map(contact => 
        headers.map(h => `"${(contact[h] || '').replace(/"/g, '""')}"`).join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'standardized_contacts.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const isReady = standardizedContacts.length > 0

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Rocket size={24} />
            Summary & Push to HubSpot
          </h2>
        </div>

        <div className="summary-section">
          <div className="summary-card">
            <h3>📊 Processing Summary</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>Original Contacts:</strong> {originalContacts.length}
              </li>
              <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>Cleaned Contacts:</strong> {cleanedContacts.length}
              </li>
              <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>Standardized Contacts:</strong> {standardizedContacts.length}
              </li>
              <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>Issues Fixed:</strong> {cleaningIssues.length}
              </li>
              <li style={{ padding: '0.5rem 0' }}>
                <strong>Fields Standardized:</strong> {standardizationChanges.length}
              </li>
            </ul>
          </div>

          <div className="summary-card">
            <h3>✅ Ready to Push</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {apiKey ? (
                  <CheckCircle size={18} color="var(--success)" />
                ) : (
                  <AlertCircle size={18} color="var(--error)" />
                )}
                <span>API Key {apiKey ? 'configured' : 'not set'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {cleanedContacts.length > 0 ? (
                  <CheckCircle size={18} color="var(--success)" />
                ) : (
                  <AlertCircle size={18} color="var(--error)" />
                )}
                <span>Clean Bot {cleanedContacts.length > 0 ? 'completed' : 'not run'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {standardizedContacts.length > 0 ? (
                  <CheckCircle size={18} color="var(--success)" />
                ) : (
                  <AlertCircle size={18} color="var(--error)" />
                )}
                <span>Standardize Bot {standardizedContacts.length > 0 ? 'completed' : 'not run'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Upload size={24} />
            Push to HubSpot
          </h2>
        </div>

        {!isReady ? (
          <div className="empty-state">
            <div className="empty-state-icon">🚀</div>
            <p>Complete the cleaning and standardization process before pushing to HubSpot.</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              You're about to push <strong>{standardizedContacts.length}</strong> cleaned and standardized contacts to your HubSpot account.
              Existing contacts will be updated, new contacts will be created.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                className="btn btn-success"
                onClick={pushToHubSpot}
                disabled={pushing || !apiKey}
                style={{ flex: 1, justifyContent: 'center', minWidth: '200px' }}
              >
                {pushing ? (
                  <>
                    <RefreshCw size={18} className="spinning" />
                    Pushing... ({pushProgress.current}/{pushProgress.total})
                  </>
                ) : (
                  <>
                    <Rocket size={18} />
                    Push to HubSpot
                  </>
                )}
              </button>

              <button
                className="btn btn-secondary"
                onClick={downloadCSV}
                style={{ minWidth: '200px', justifyContent: 'center' }}
              >
                <Download size={18} />
                Download CSV
              </button>
            </div>

            {pushing && (
              <div className="progress-bar" style={{ marginTop: '1rem' }}>
                <div 
                  className="progress-fill" 
                  style={{ width: `${(pushProgress.current / pushProgress.total) * 100}%` }} 
                />
              </div>
            )}
          </>
        )}

        {pushStatus && (
          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            borderRadius: '8px',
            background: pushStatus.type === 'success' ? '#e5f9f6' : pushStatus.type === 'warning' ? '#fef6e7' : '#fde8e9',
            color: pushStatus.type === 'success' ? 'var(--success)' : pushStatus.type === 'warning' ? '#b8860b' : 'var(--error)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {pushStatus.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              {pushStatus.message}
            </div>
            {pushStatus.errors && pushStatus.errors.length > 0 && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                <strong>Failed contacts:</strong>
                <ul style={{ marginTop: '0.25rem', paddingLeft: '1.25rem' }}>
                  {pushStatus.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err.email}: {err.error}</li>
                  ))}
                  {pushStatus.errors.length > 5 && (
                    <li>...and {pushStatus.errors.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <RefreshCw size={24} />
            Fetch Existing Contacts
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Optionally fetch your existing HubSpot contacts to verify the connection.
        </p>

        <button
          className="btn btn-secondary"
          onClick={fetchHubSpotContacts}
          disabled={fetchingContacts || !apiKey}
        >
          {fetchingContacts ? (
            <>
              <RefreshCw size={18} className="spinning" />
              Fetching...
            </>
          ) : (
            <>
              <Download size={18} />
              Fetch HubSpot Contacts
            </>
          )}
        </button>
      </div>

      <style>{`
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
