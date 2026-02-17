import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, BarChart3, Clock, User } from 'lucide-react'
import axios from 'axios'

const PollList = () => {
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPolls()
  }, [])

  const fetchPolls = async () => {
    try {
      const response = await axios.get('/api/polls')
      setPolls(response.data)
    } catch (error) {
      setError('Failed to fetch polls')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTotalVotes = (poll) => {
    return poll.options.reduce((total, option) => total + option.votes, 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading polls...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Community Polls
            </h1>
            <p className="text-gray-600 text-lg">Browse and participate in engaging polls</p>
          </div>
          <Link to="/create-poll">
            <Button className="hover-lift gradient-bg text-white shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Create Poll
            </Button>
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {polls.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No polls yet</h3>
              <p className="text-gray-600 mb-6">Be the first to create a poll!</p>
              <Link to="/create-poll">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Poll
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {polls.map((poll, index) => (
              <Card 
                key={poll._id} 
                className="hover-lift border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg line-clamp-2 font-semibold text-gray-900">
                    {poll.question}
                  </CardTitle>
                  <CardDescription className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center text-blue-600">
                        <User className="h-3 w-3 mr-1" />
                        {poll.createdBy?.name || 'Anonymous'}
                      </span>
                    </div>
                    <span className="flex items-center text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatDate(poll.createdAt)}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        {poll.options.length} options
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        {getTotalVotes(poll)} votes
                      </span>
                    </div>
                    <div className="space-y-2">
                      {poll.options.slice(0, 3).map((option, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-lg">
                          <span className="truncate font-medium text-gray-700">{option.text}</span>
                          <span className="bg-white px-2 py-1 rounded text-xs font-semibold text-gray-600 shadow-sm">
                            {option.votes}
                          </span>
                        </div>
                      ))}
                      {poll.options.length > 3 && (
                        <div className="text-center text-sm text-gray-500 font-medium py-2">
                          +{poll.options.length - 3} more options
                        </div>
                      )}
                    </div>
                  </div>
                  <Link to={`/poll/${poll._id}`}>
                    <Button className="w-full gradient-bg text-white shadow-md hover:shadow-lg transition-all duration-300">
                      View Poll
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PollList
