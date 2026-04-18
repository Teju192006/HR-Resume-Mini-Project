import { useState } from 'react'
import { Plus, Edit2, Trash2, Eye, Heart, MessageCircle, Share2, TrendingUp } from 'lucide-react'

export default function MyBlog() {
  const [activeTab, setActiveTab] = useState('published')

  const posts = [
    {
      id: 1,
      title: 'How I Built a Scalable Microservices Architecture',
      excerpt: 'Sharing my experience building a distributed system that handles millions of requests...',
      content: 'Full content here...',
      publishedDate: '2024-03-10',
      status: 'published',
      views: 1234,
      likes: 89,
      comments: 12,
      tags: ['Architecture', 'Microservices', 'AWS'],
    },
    {
      id: 2,
      title: 'My Journey to Becoming a Senior Developer',
      excerpt: 'Lessons learned and milestones achieved in my 5-year career journey...',
      content: 'Full content here...',
      publishedDate: '2024-03-05',
      status: 'published',
      views: 2156,
      likes: 145,
      comments: 28,
      tags: ['Career', 'Personal Growth'],
    },
    {
      id: 3,
      title: 'Optimizing React Performance: A Deep Dive',
      excerpt: 'Practical tips and techniques I used to improve app performance by 60%...',
      content: 'Full content here...',
      publishedDate: '2024-03-01',
      status: 'draft',
      views: 0,
      likes: 0,
      comments: 0,
      tags: ['React', 'Performance', 'Frontend'],
    },
  ]

  const stats = [
    { label: 'Total Posts', value: '8', icon: '📝', color: 'primary' },
    { label: 'Total Views', value: '12.5K', icon: '👁️', color: 'blue' },
    { label: 'Total Likes', value: '456', icon: '❤️', color: 'red' },
    { label: 'Followers', value: '234', icon: '👥', color: 'green' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Blog</h1>
          <p className="text-gray-600 mt-1">Share your accomplishments and professional insights</p>
        </div>
        <button className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          New Post
        </button>
      </div>

      {/* Info Banner */}
      <div className="card bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <div className="flex items-start gap-4">
          <span className="text-3xl">✨</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Build Your Professional Brand</h3>
            <p className="text-sm text-gray-700">
              Share your achievements, technical insights, and career milestones. Your blog posts are visible to recruiters
              and can help you stand out in the job market. Posts with technical content get 3x more engagement!
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('published')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'published'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Published ({posts.filter(p => p.status === 'published').length})
          </button>
          <button
            onClick={() => setActiveTab('drafts')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'drafts'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Drafts ({posts.filter(p => p.status === 'draft').length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'analytics'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Analytics
          </button>
        </div>
      </div>

      {/* Posts List */}
      {(activeTab === 'published' || activeTab === 'drafts') && (
        <div className="space-y-4">
          {posts
            .filter(post => activeTab === 'published' ? post.status === 'published' : post.status === 'draft')
            .map((post) => (
              <div key={post.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">{post.title}</h3>
                      {post.status === 'draft' && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-3">{post.excerpt}</p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Meta */}
                    {post.status === 'published' && (
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Eye className="w-4 h-4 mr-1" />
                          {post.views.toLocaleString()} views
                        </span>
                        <span className="flex items-center">
                          <Heart className="w-4 h-4 mr-1" />
                          {post.likes} likes
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          {post.comments} comments
                        </span>
                        <span className="text-gray-500">
                          {new Date(post.publishedDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                      <Eye className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                      <Edit2 className="w-5 h-5" />
                    </button>
                    {post.status === 'published' && (
                      <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                        <Share2 className="w-5 h-5" />
                      </button>
                    )}
                    <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Avg. Views per Post</p>
                <p className="text-3xl font-bold text-gray-900">1,562</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +23% from last month
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Engagement Rate</p>
                <p className="text-3xl font-bold text-gray-900">8.4%</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +1.2% from last month
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">New Followers</p>
                <p className="text-3xl font-bold text-gray-900">45</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  This month
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Posts</h2>
            <div className="space-y-3">
              {posts
                .filter(p => p.status === 'published')
                .sort((a, b) => b.views - a.views)
                .map((post, index) => (
                  <div key={post.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                      <div>
                        <h4 className="font-medium text-gray-900">{post.title}</h4>
                        <p className="text-sm text-gray-600">{post.views.toLocaleString()} views</p>
                      </div>
                    </div>
                    <button className="btn-secondary text-sm">View Details</button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
