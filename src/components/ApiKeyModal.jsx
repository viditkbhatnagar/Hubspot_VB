import { useState } from 'react'
import { Key, X } from 'lucide-react'

export default function ApiKeyModal({ currentKey, onSave, onClose }) {
  const [apiKey, setApiKey] = useState(currentKey)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (apiKey.trim()) {
      onSave(apiKey.trim())
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="modal-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={20} />
            HubSpot API Key
          </h2>
          {currentKey && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          )}
        </div>
        
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
          Enter your HubSpot Private App Access Token to connect to your account.
          You can create one in HubSpot Settings → Integrations → Private Apps.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            className="modal-input"
            placeholder="pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            autoFocus
          />
          
          <div className="modal-actions">
            {currentKey && (
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={!apiKey.trim()}>
              Save API Key
            </button>
          </div>
        </form>

        <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '8px', fontSize: '0.875rem' }}>
          <strong>Required Scopes:</strong>
          <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
            <li>crm.objects.contacts.read</li>
            <li>crm.objects.contacts.write</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
