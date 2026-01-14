import { createContext, useContext, useState, useCallback } from 'react'

const ContactContext = createContext()

export function ContactProvider({ children }) {
  const [originalContacts, setOriginalContacts] = useState([])
  const [cleanedContacts, setCleanedContacts] = useState([])
  const [standardizedContacts, setStandardizedContacts] = useState([])
  const [cleaningIssues, setCleaningIssues] = useState([])
  const [standardizationChanges, setStandardizationChanges] = useState([])
  const [hubspotContacts, setHubspotContacts] = useState([])

  const resetAll = useCallback(() => {
    setOriginalContacts([])
    setCleanedContacts([])
    setStandardizedContacts([])
    setCleaningIssues([])
    setStandardizationChanges([])
  }, [])

  const value = {
    originalContacts,
    setOriginalContacts,
    cleanedContacts,
    setCleanedContacts,
    standardizedContacts,
    setStandardizedContacts,
    cleaningIssues,
    setCleaningIssues,
    standardizationChanges,
    setStandardizationChanges,
    hubspotContacts,
    setHubspotContacts,
    resetAll,
  }

  return (
    <ContactContext.Provider value={value}>
      {children}
    </ContactContext.Provider>
  )
}

export function useContacts() {
  const context = useContext(ContactContext)
  if (!context) {
    throw new Error('useContacts must be used within a ContactProvider')
  }
  return context
}
