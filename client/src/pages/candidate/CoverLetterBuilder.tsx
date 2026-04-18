import { useState } from 'react'
import { Save, Download, Eye, FileText, Sparkles } from 'lucide-react'

export default function CoverLetterBuilder() {
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [content, setContent] = useState('')

  const templates = [
    { id: 1, name: 'Professional', description: 'Formal and traditional' },
    { id: 2, name: 'Modern', description: 'Contemporary and engaging' },
    { id: 3, name: 'Creative', description: 'Unique and expressive' },
  ]

  const generateAI = () => {
    const aiContent = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle || '[Job Title]'} position at ${companyName || '[Company Name]'}. With my extensive experience in software development and proven track record of delivering high-quality solutions, I am confident that I would be a valuable addition to your team.

Throughout my career, I have developed expertise in modern web technologies and have successfully led multiple projects from conception to deployment. My passion for creating efficient, scalable applications aligns perfectly with your company's mission and values.

I am particularly drawn to ${companyName || '[Company Name]'} because of your innovative approach to technology and commitment to excellence. I am excited about the opportunity to contribute my skills and experience to your team while continuing to grow professionally.

I would welcome the opportunity to discuss how my background, skills, and enthusiasm can contribute to your team's success. Thank you for considering my application.

Sincerely,
[Your Name]`
    
    setContent(aiContent)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cover Letter Builder</h1>
          <p className="text-gray-600 mt-1">Create compelling cover letters tailored to each job</p>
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
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-900">{template.name}</h3>
              <p className="text-sm text-gray-600">{template.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Job Details */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Senior Frontend Developer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Tech Corp"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* AI Generation */}
      <div className="card bg-gradient-to-r from-primary-50 to-purple-50 border-primary-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">AI-Powered Cover Letter</h3>
            <p className="text-sm text-gray-600 mb-4">
              Let our AI generate a personalized cover letter based on the job details and your profile.
              You can edit and customize it afterwards.
            </p>
            <button onClick={generateAI} className="btn-primary flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              Generate with AI
            </button>
          </div>
        </div>
      </div>

      {/* Content Editor */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Cover Letter Content</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Greeting</label>
            <input
              type="text"
              className="input"
              placeholder="Dear Hiring Manager,"
              defaultValue="Dear Hiring Manager,"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Letter Body</label>
            <textarea
              className="input min-h-[400px] font-mono text-sm"
              placeholder="Write your cover letter here or use AI to generate one..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <p className="text-sm text-gray-500 mt-2">
              {content.length} characters • {Math.ceil(content.split(/\s+/).filter(w => w).length / 200)} min read
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Closing</label>
            <input
              type="text"
              className="input"
              placeholder="Sincerely,"
              defaultValue="Sincerely,"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
            <input
              type="text"
              className="input"
              placeholder="John Doe"
            />
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">💡 Cover Letter Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>• Address the hiring manager by name if possible</li>
          <li>• Highlight specific achievements relevant to the job</li>
          <li>• Show enthusiasm for the company and role</li>
          <li>• Keep it concise - aim for 3-4 paragraphs</li>
          <li>• Proofread carefully for grammar and spelling</li>
        </ul>
      </div>
    </div>
  )
}
