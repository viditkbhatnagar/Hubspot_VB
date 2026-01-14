import { BarChart3, PieChart, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell } from 'recharts'
import { useContacts } from '../context/ContactContext'

const COLORS = ['#ff7a59', '#00bda5', '#f5c26b', '#516f90', '#7c98b3']

export default function AuditTab() {
  const { originalContacts, cleanedContacts, standardizedContacts, cleaningIssues, standardizationChanges } = useContacts()

  const calculateCompleteness = (contacts) => {
    if (contacts.length === 0) return 0
    const fields = ['email', 'firstname', 'lastname', 'phone', 'company', 'jobtitle', 'city', 'state', 'country']
    let filledCount = 0
    let totalCount = contacts.length * fields.length

    contacts.forEach(contact => {
      fields.forEach(field => {
        if (contact[field] && contact[field].trim() !== '') {
          filledCount++
        }
      })
    })

    return Math.round((filledCount / totalCount) * 100)
  }

  const getFieldCompleteness = (contacts) => {
    const fields = ['email', 'firstname', 'lastname', 'phone', 'company', 'jobtitle', 'city', 'state', 'country']
    return fields.map(field => {
      const filled = contacts.filter(c => c[field] && c[field].trim() !== '').length
      return {
        field: field.charAt(0).toUpperCase() + field.slice(1),
        percentage: contacts.length > 0 ? Math.round((filled / contacts.length) * 100) : 0
      }
    })
  }

  const originalCompleteness = calculateCompleteness(originalContacts)
  const cleanedCompleteness = calculateCompleteness(cleanedContacts)
  const standardizedCompleteness = calculateCompleteness(standardizedContacts)

  const comparisonData = [
    { name: 'Original', completeness: originalCompleteness, fill: '#516f90' },
    { name: 'Cleaned', completeness: cleanedCompleteness, fill: '#f5c26b' },
    { name: 'Standardized', completeness: standardizedCompleteness, fill: '#00bda5' },
  ]

  const issueTypeData = [
    { name: 'Missing Fields', value: cleaningIssues.filter(i => i.type === 'missing').length },
    { name: 'Whitespace', value: cleaningIssues.filter(i => i.type === 'whitespace').length },
    { name: 'Invalid Email', value: cleaningIssues.filter(i => i.type === 'invalid').length },
    { name: 'Format Changes', value: standardizationChanges.length },
  ].filter(d => d.value > 0)

  const originalFieldData = getFieldCompleteness(originalContacts)
  const standardizedFieldData = getFieldCompleteness(standardizedContacts)

  const fieldComparisonData = originalFieldData.map((orig, i) => ({
    field: orig.field,
    Original: orig.percentage,
    Standardized: standardizedFieldData[i]?.percentage || 0,
  }))

  if (originalContacts.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <p>No data to audit. Please upload contacts and run the cleaning/standardization bots first.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <BarChart3 size={24} />
            Audit Report
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Compare your original data with cleaned and standardized versions to see the improvements.
        </p>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{originalContacts.length}</div>
            <div className="stat-label">Total Contacts</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--error)' }}>{cleaningIssues.length}</div>
            <div className="stat-label">Issues Found</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--primary)' }}>{standardizationChanges.length}</div>
            <div className="stat-label">Fields Standardized</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              +{standardizedCompleteness - originalCompleteness}%
            </div>
            <div className="stat-label">Completeness Gain</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <TrendingUp size={20} />
              Data Completeness Comparison
            </h2>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} unit="%" />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="completeness" fill="#ff7a59" radius={[0, 4, 4, 0]}>
                  {comparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {issueTypeData.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <PieChart size={20} />
                Issues Breakdown
              </h2>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={issueTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {issueTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Field Completeness: Before vs After</h2>
        </div>
        <div className="chart-container" style={{ height: '350px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fieldComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="field" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend />
              <Bar dataKey="Original" fill="#516f90" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Standardized" fill="#00bda5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Detailed Changes Report</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <AlertCircle size={18} color="var(--error)" />
              Issues Fixed by Clean Bot
            </h4>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
              <li>{cleaningIssues.filter(i => i.type === 'missing').length} missing fields filled with mock data</li>
              <li>{cleaningIssues.filter(i => i.type === 'whitespace').length} whitespace issues trimmed</li>
              <li>{cleaningIssues.filter(i => i.type === 'invalid').length} invalid email formats detected</li>
            </ul>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <CheckCircle size={18} color="var(--success)" />
              Standardization Applied
            </h4>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
              <li>{standardizationChanges.filter(c => c.field === 'firstname' || c.field === 'lastname').length} names properly capitalized</li>
              <li>{standardizationChanges.filter(c => c.field === 'phone').length} phone numbers formatted</li>
              <li>{standardizationChanges.filter(c => c.field === 'email').length} emails lowercased</li>
              <li>{standardizationChanges.filter(c => c.field === 'state' || c.field === 'country').length} state/country codes uppercased</li>
            </ul>
          </div>
        </div>
      </div>

      {standardizedContacts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Sample Data Comparison</h2>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Original</th>
                  <th>After Processing</th>
                </tr>
              </thead>
              <tbody>
                {originalContacts.slice(0, 3).map((original, idx) => {
                  const standardized = standardizedContacts[idx]
                  return (
                    <>
                      <tr key={`${idx}-email`} style={{ background: idx % 2 === 0 ? 'var(--bg-secondary)' : 'white' }}>
                        <td><strong>Contact {idx + 1}</strong></td>
                        <td></td>
                        <td></td>
                      </tr>
                      {['email', 'firstname', 'lastname', 'phone', 'company'].map(field => (
                        <tr key={`${idx}-${field}`}>
                          <td style={{ paddingLeft: '2rem', color: 'var(--text-secondary)' }}>{field}</td>
                          <td className={original[field] !== standardized?.[field] ? 'original-value' : ''}>
                            {original[field] || <em style={{ color: 'var(--error)' }}>empty</em>}
                          </td>
                          <td className={original[field] !== standardized?.[field] ? 'new-value' : ''}>
                            {standardized?.[field] || '-'}
                          </td>
                        </tr>
                      ))}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
