import { useState } from 'react'
import TabNavigation from './components/TabNavigation'
import UploadTab from './components/UploadTab'
import CleanTab from './components/CleanTab'
import StandardizeTab from './components/StandardizeTab'
import AuditTab from './components/AuditTab'
import SummaryTab from './components/SummaryTab'
import ApiKeyModal from './components/ApiKeyModal'
import { ContactProvider } from './context/ContactContext'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState(0)
  const [apiKey, setApiKey] = useState(localStorage.getItem('hubspot_api_key') || '')
  const [showApiModal, setShowApiModal] = useState(!apiKey)

  const tabs = [
    { id: 0, label: 'Upload CSV', icon: 'upload' },
    { id: 1, label: 'Clean Bot', icon: 'sparkles' },
    { id: 2, label: 'Standardize', icon: 'wand' },
    { id: 3, label: 'Audit Report', icon: 'chart' },
    { id: 4, label: 'Summary & Push', icon: 'rocket' },
  ]

  const handleApiKeySave = (key) => {
    setApiKey(key)
    localStorage.setItem('hubspot_api_key', key)
    setShowApiModal(false)
  }

  const renderTab = () => {
    switch (activeTab) {
      case 0:
        return <UploadTab />
      case 1:
        return <CleanTab />
      case 2:
        return <StandardizeTab />
      case 3:
        return <AuditTab />
      case 4:
        return <SummaryTab apiKey={apiKey} />
      default:
        return <UploadTab />
    }
  }

  return (
    <ContactProvider>
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <h1>🔗 HubSpot Contact Manager</h1>
            <button className="api-key-btn" onClick={() => setShowApiModal(true)}>
              {apiKey ? '🔑 API Key Set' : '⚠️ Set API Key'}
            </button>
          </div>
        </header>
        
        <TabNavigation tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="main-content">
          {renderTab()}
        </main>

        {showApiModal && (
          <ApiKeyModal
            currentKey={apiKey}
            onSave={handleApiKeySave}
            onClose={() => apiKey && setShowApiModal(false)}
          />
        )}
      </div>
    </ContactProvider>
  )
}

export default App
