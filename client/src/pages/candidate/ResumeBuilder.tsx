import { useState } from 'react'
import { Save, Download, Eye, Plus, Trash2, Edit2 } from 'lucide-react'

export default function ResumeBuilder() {
  const [activeSection, setActiveSection] = useState('personal')

  const sections = [
    { id: 'personal', label: 'Personal Info', icon: '👤' },
    { id: 'summary', label: 'Summary', icon: '📝' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills', icon: '⚡' },
    { id: 'certifications', label: 'Certifications', icon: '🏆' },
  ]

  const templates = [
    { id: 1, name: 'Professional', preview: 'Modern and clean' },
    { id: 2, name: 'Creative', preview: 'Bold and colorful' },
    { id: 3, name: 'Minimal', preview: 'Simple and elegant' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resume Builder</h1>
          <p className="text-gray-600 mt-1">Create a professional resume in minutes</p>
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
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sections</h2>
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
                {section.label}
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
            <button className="btn-secondary text-sm flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              Add Entry
            </button>
          </div>

          {/* Personal Info Section */}
          {activeSection === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input type="text" className="input" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input type="text" className="input" placeholder="Doe" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" className="input" placeholder="john.doe@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input type="tel" className="input" placeholder="+1 (555) 123-4567" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input type="text" className="input" placeholder="San Francisco, CA" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                <input type="url" className="input" placeholder="linkedin.com/in/johndoe" />
              </div>
            </div>
          )}

          {/* Experience Section */}
          {activeSection === 'experience' && (
            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Senior Developer</h3>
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
                  <input type="text" className="input" placeholder="Job Title" defaultValue="Senior Developer" />
                  <input type="text" className="input" placeholder="Company" defaultValue="Tech Corp" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" className="input" placeholder="Start Date" defaultValue="Jan 2020" />
                    <input type="text" className="input" placeholder="End Date" defaultValue="Present" />
                  </div>
                  <textarea
                    className="input min-h-[100px]"
                    placeholder="Describe your responsibilities and achievements..."
                    defaultValue="• Led development of customer-facing web applications&#10;• Mentored junior developers&#10;• Improved performance by 40%"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Skills Section */}
          {activeSection === 'skills' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Add Skills</label>
                <div className="flex gap-2">
                  <input type="text" className="input" placeholder="e.g., React, TypeScript..." />
                  <button className="btn-primary">Add</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker'].map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    {skill}
                    <button className="hover:text-red-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
