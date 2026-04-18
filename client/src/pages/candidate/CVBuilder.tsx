import { useState } from 'react'
import { Save, Download, Eye, Plus, Trash2, Edit2 } from 'lucide-react'

export default function CVBuilder() {
  const [activeSection, setActiveSection] = useState('personal')

  const sections = [
    { id: 'personal', label: 'Personal Details', icon: '👤' },
    { id: 'summary', label: 'Professional Summary', icon: '📝' },
    { id: 'experience', label: 'Work Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills & Expertise', icon: '⚡' },
    { id: 'certifications', label: 'Certifications', icon: '🏆' },
    { id: 'publications', label: 'Publications', icon: '📚' },
    { id: 'languages', label: 'Languages', icon: '🌍' },
    { id: 'references', label: 'References', icon: '✉️' },
  ]

  const templates = [
    { id: 1, name: 'Academic', preview: 'Traditional CV format' },
    { id: 2, name: 'Professional', preview: 'Modern business style' },
    { id: 3, name: 'Technical', preview: 'Tech-focused layout' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CV Builder</h1>
          <p className="text-gray-600 mt-1">Create a comprehensive curriculum vitae</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </button>
          <button className="btn-secondary flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </button>
          <button className="btn-primary flex items-center">
            <Save className="w-4 h-4 mr-2" />
            Save
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">CV vs Resume</h3>
            <p className="text-sm text-gray-700">
              A CV (Curriculum Vitae) is a comprehensive document that includes your entire academic and professional history.
              It's typically longer than a resume and commonly used in academic, research, and international positions.
            </p>
          </div>
        </div>
      </div>

      {/* Template Selection */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Template</h2>
        <div className="grid grid-cols-3 gap-4">
          {templates.map((template) => (
            <div
              key={template.id}
              className="border-2 border-primary-600 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="aspect-[8.5/11] bg-gray-100 rounded mb-3 flex items-center justify-center">
                <span className="text-gray-400 text-sm">{template.name}</span>
              </div>
              <h3 className="font-semibold text-gray-900">{template.name}</h3>
              <p className="text-sm text-gray-600">{template.preview}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Builder Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sections Menu */}
        <div className="card lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">CV Sections</h2>
          <div className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${
                  activeSection === section.id
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <span className="text-xl">{section.icon}</span>
                <span className="text-sm">{section.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Editor */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {sections.find(s => s.id === activeSection)?.label}
            </h2>
            {activeSection !== 'personal' && activeSection !== 'summary' && (
              <button className="btn-secondary text-sm flex items-center">
                <Plus className="w-4 h-4 mr-2" />
                Add Entry
              </button>
            )}
          </div>

          {/* Personal Details Section */}
          {activeSection === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input type="text" className="input" placeholder="Dr. John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Professional Title</label>
                  <input type="text" className="input" placeholder="Senior Research Scientist" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input type="email" className="input" placeholder="john.doe@university.edu" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input type="tel" className="input" placeholder="+1 (555) 123-4567" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <input type="text" className="input" placeholder="123 Academic Ave, Boston, MA 02115" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                  <input type="url" className="input" placeholder="linkedin.com/in/johndoe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ORCID</label>
                  <input type="text" className="input" placeholder="0000-0000-0000-0000" />
                </div>
              </div>
            </div>
          )}

          {/* Publications Section */}
          {activeSection === 'publications' && (
            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Publication Entry</h3>
                  <div className="flex gap-2">
                    <button className="text-gray-400 hover:text-primary-600">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <input type="text" className="input" placeholder="Publication Title" />
                  <input type="text" className="input" placeholder="Authors (comma separated)" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" className="input" placeholder="Journal/Conference" />
                    <input type="text" className="input" placeholder="Year" />
                  </div>
                  <input type="text" className="input" placeholder="DOI or URL" />
                  <textarea
                    className="input min-h-[80px]"
                    placeholder="Brief description or abstract..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Languages Section */}
          {activeSection === 'languages' && (
            <div className="space-y-4">
              {['English', 'Spanish', 'French'].map((lang, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <input type="text" className="input flex-1 mr-3" defaultValue={lang} placeholder="Language" />
                    <button className="text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {['Native', 'Fluent', 'Intermediate', 'Basic'].map((level) => (
                      <label key={level} className="flex items-center gap-2 text-sm">
                        <input type="radio" name={`lang-${index}`} className="text-primary-600" />
                        {level}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* References Section */}
          {activeSection === 'references' && (
            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Reference</h3>
                  <button className="text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <input type="text" className="input" placeholder="Reference Name" />
                  <input type="text" className="input" placeholder="Title/Position" />
                  <input type="text" className="input" placeholder="Organization" />
                  <input type="email" className="input" placeholder="Email" />
                  <input type="tel" className="input" placeholder="Phone" />
                  <textarea
                    className="input min-h-[60px]"
                    placeholder="Relationship (e.g., Former supervisor, PhD advisor...)"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
