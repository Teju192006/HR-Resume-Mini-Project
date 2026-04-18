import { useState } from 'react'
import { Save, Shield, Bell, Database, Mail, Cpu, Globe, Key, RefreshCw, AlertTriangle } from 'lucide-react'

const tabs = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'ai', label: 'AI & Scoring', icon: Cpu },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'database', label: 'Database', icon: Database },
]

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} />
      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
    </label>
  )
}

function ToggleRow({ label, desc, enabled }: { label: string; desc: string; enabled: boolean }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-600">{desc}</p>
      </div>
      <Toggle defaultChecked={enabled} />
    </div>
  )
}

export default function SystemSettings() {
  const [activeTab, setActiveTab] = useState('general')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">Configure platform-wide settings and parameters</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center">
          <Save className="w-4 h-4 mr-2" />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="card lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {activeTab === 'general' && <GeneralTab />}
          {activeTab === 'security' && <SecurityTab />}
          {activeTab === 'notifications' && <NotificationsTab />}
          {activeTab === 'ai' && <AITab />}
          {activeTab === 'email' && <EmailTab />}
          {activeTab === 'database' && <DatabaseTab />}
        </div>
      </div>
    </div>
  )
}

function GeneralTab() {
  const features = [
    { label: 'AI Resume Screening', desc: 'Enable AI-powered resume analysis and scoring', enabled: true },
    { label: 'Candidate Blog', desc: 'Allow candidates to publish blog posts', enabled: true },
    { label: 'Document Vault', desc: 'Secure document storage for candidates', enabled: true },
    { label: 'Social Profile Integration', desc: 'LinkedIn and GitHub profile sync', enabled: false },
    { label: 'AI Chatbot Pre-screening', desc: 'Automated chatbot for initial screening', enabled: false },
    { label: 'Video Interviews', desc: 'Built-in video interview scheduling', enabled: false },
  ]
  return (
    <>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Platform Settings</h2>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
            <input type="text" className="input" defaultValue="HireAI - HR Recruitment Platform" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform URL</label>
            <input type="url" className="input" defaultValue="https://hireai.example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
            <input type="email" className="input" defaultValue="support@hireai.example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Language</label>
            <select className="input">
              <option>English (US)</option>
              <option>Spanish</option>
              <option>French</option>
              <option>German</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
            <select className="input">
              <option>UTC-8 (Pacific Time)</option>
              <option>UTC-5 (Eastern Time)</option>
              <option>UTC+0 (GMT)</option>
              <option>UTC+1 (CET)</option>
            </select>
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Feature Flags</h2>
        <div className="space-y-4">
          {features.map((f, i) => <ToggleRow key={i} label={f.label} desc={f.desc} enabled={f.enabled} />)}
        </div>
      </div>
    </>
  )
}

function SecurityTab() {
  return (
    <>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Authentication</h2>
        <div className="space-y-5">
          <ToggleRow label="Multi-Factor Authentication (MFA)" desc="Require MFA for Admin accounts" enabled={true} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
            <input type="number" className="input" defaultValue="60" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max Login Attempts</label>
            <input type="number" className="input" defaultValue="5" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password Minimum Length</label>
            <input type="number" className="input" defaultValue="8" />
          </div>
          <ToggleRow label="Require Strong Passwords" desc="Uppercase, numbers, and special characters" enabled={true} />
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Data Privacy</h2>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Candidate Data Retention (days)</label>
            <input type="number" className="input" defaultValue="365" />
            <p className="text-xs text-gray-500 mt-1">Data deleted automatically after this period upon request</p>
          </div>
          <ToggleRow label="Audit Logging" desc="Log all data access and modifications" enabled={true} />
          <ToggleRow label="Encrypt Data at Rest" desc="AES-256 encryption for stored data" enabled={true} />
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Key className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">API Keys</h2>
        </div>
        <div className="space-y-3">
          {[
            { name: 'Production API Key', key: 'sk-prod-••••••••••••••••••••••••••••', created: '2024-01-01' },
            { name: 'Development API Key', key: 'sk-dev-••••••••••••••••••••••••••••', created: '2024-02-15' },
          ].map((apiKey, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{apiKey.name}</p>
                <p className="text-sm font-mono text-gray-600">{apiKey.key}</p>
                <p className="text-xs text-gray-500">Created: {new Date(apiKey.created).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary text-sm">Reveal</button>
                <button className="btn-secondary text-sm text-red-600">Revoke</button>
              </div>
            </div>
          ))}
          <button className="btn-secondary w-full flex items-center justify-center">
            <Key className="w-4 h-4 mr-2" />
            Generate New API Key
          </button>
        </div>
      </div>
    </>
  )
}

function NotificationsTab() {
  const notifications = [
    { label: 'New User Registration', desc: 'Notify admins when a new user registers', enabled: true },
    { label: 'New Job Posting', desc: 'Alert when a new job is posted', enabled: false },
    { label: 'Application Submitted', desc: 'Notify HR when a candidate applies', enabled: true },
    { label: 'Interview Scheduled', desc: 'Send reminders for upcoming interviews', enabled: true },
    { label: 'Offer Accepted/Rejected', desc: 'Notify when candidate responds to offer', enabled: true },
    { label: 'System Alerts', desc: 'Critical system errors and warnings', enabled: true },
    { label: 'Weekly Analytics Report', desc: 'Send weekly summary to admins', enabled: false },
    { label: 'Fraud Detection Alert', desc: 'Alert when suspicious activity is detected', enabled: true },
  ]
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Notification Settings</h2>
      <div className="space-y-4">
        {notifications.map((n, i) => <ToggleRow key={i} label={n.label} desc={n.desc} enabled={n.enabled} />)}
      </div>
    </div>
  )
}

function AITab() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">AI and Resume Scoring Configuration</h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Fit Score Threshold (%)</label>
          <input type="number" className="input" defaultValue="60" min="0" max="100" />
          <p className="text-xs text-gray-500 mt-1">Candidates below this score are filtered out automatically</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Required Qualification Weight (%)</label>
          <input type="number" className="input" defaultValue="70" min="0" max="100" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Qualification Weight (%)</label>
          <input type="number" className="input" defaultValue="30" min="0" max="100" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">AI Model Version</label>
          <select className="input">
            <option>v2.4 (Current)</option>
            <option>v2.3</option>
            <option>v2.2</option>
          </select>
        </div>
        <ToggleRow label="Semantic Skill Matching" desc="Use AI to detect related or synonymous skills" enabled={true} />
        <ToggleRow label="Fraud Detection" desc="Flag suspicious or inconsistent resume information" enabled={true} />
        <ToggleRow label="Multi-language Resume Parsing" desc="Support resumes in multiple languages" enabled={true} />
      </div>
    </div>
  )
}

function EmailTab() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Email Configuration (SMTP)</h2>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Host</label>
          <input type="text" className="input" defaultValue="smtp.sendgrid.net" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Port</label>
            <input type="number" className="input" defaultValue="587" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Encryption</label>
            <select className="input">
              <option>TLS</option>
              <option>SSL</option>
              <option>None</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Username</label>
          <input type="text" className="input" defaultValue="apikey" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Password / API Key</label>
          <input type="password" className="input" defaultValue="placeholder" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">From Email</label>
          <input type="email" className="input" defaultValue="noreply@hireai.example.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">From Name</label>
          <input type="text" className="input" defaultValue="HireAI Platform" />
        </div>
        <button className="btn-secondary flex items-center">
          <Mail className="w-4 h-4 mr-2" />
          Send Test Email
        </button>
      </div>
    </div>
  )
}

function DatabaseTab() {
  return (
    <>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Database and Storage</h2>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Database Size</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">12.4 GB</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div className="bg-primary-500 h-2 rounded-full" style={{ width: '62%' }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">62% of 20 GB</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">File Storage</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">48.2 GB</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '48%' }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">48% of 100 GB</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Backup Frequency</label>
            <select className="input">
              <option>Every 6 hours</option>
              <option>Every 12 hours</option>
              <option>Daily</option>
              <option>Weekly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Backup Retention (days)</label>
            <input type="number" className="input" defaultValue="30" />
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Maintenance</h2>
        <div className="space-y-3">
          <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-primary-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Run Database Backup</p>
                <p className="text-sm text-gray-600">Last backup: 6 hours ago</p>
              </div>
            </div>
            <RefreshCw className="w-5 h-5 text-gray-400" />
          </button>
          <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Clear Cache</p>
                <p className="text-sm text-gray-600">Redis cache: 245 MB</p>
              </div>
            </div>
            <RefreshCw className="w-5 h-5 text-gray-400" />
          </button>
          <button className="w-full flex items-center justify-between p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div className="text-left">
                <p className="font-medium text-red-700">Maintenance Mode</p>
                <p className="text-sm text-red-600">Take platform offline for maintenance</p>
              </div>
            </div>
            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">OFF</span>
          </button>
        </div>
      </div>
    </>
  )
}
