import { Upload, Sparkles, Wand2, BarChart3, Rocket } from 'lucide-react'

const iconMap = {
  upload: Upload,
  sparkles: Sparkles,
  wand: Wand2,
  chart: BarChart3,
  rocket: Rocket,
}

export default function TabNavigation({ tabs, activeTab, setActiveTab }) {
  return (
    <nav className="tab-navigation">
      <ul className="tab-list">
        {tabs.map((tab) => {
          const Icon = iconMap[tab.icon]
          return (
            <li
              key={tab.id}
              className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {Icon && <Icon size={18} />}
              {tab.label}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
