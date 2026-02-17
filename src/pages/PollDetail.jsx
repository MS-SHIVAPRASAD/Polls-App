import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, BarChart3, Clock, User, CheckCircle, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

const PollDetail = () => {
  const { id } = useParams()
  const [poll, setPoll] = useState(null)
  const [selectedOption, setSelectedOption] = useState('')
  const [hasVoted, setHasVoted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [error, setError] = useState('')
  const { user, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchPoll()
  }, [id])

  const fetchPoll = async () => {
    try {
      const response = await axios.get(`/api/polls/${id}`)
      setPoll(response.data)

      if (user) {
        const voteResponse = await axios.get(`/api/polls/${id}/vote-status`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setHasVoted(voteResponse.data.hasVoted)
        if (voteResponse.data.hasVoted) {
          setSelectedOption(voteResponse.data.votedOption)
        }
      }
    } catch {
      setError()
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async () => {
  if (!selectedOption) {
    setError('Please select an option')
    return
  }

  if (!user) {
    navigate('/login')
    return
  }

  setVoting(true)
  setError('')

  try {
    await axios.post(
      `/api/polls/${id}/vote`,
      { optionId: selectedOption },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    setHasVoted(true)

    // 🔥 IMPORTANT → Refresh poll to get updated vote count
    const updatedPoll = await axios.get(`/api/polls/${id}`)
    setPoll(updatedPoll.data)

  } catch (err) {
    setError(err.response?.data?.message || 'Failed to submit vote')
  } finally {
    setVoting(false)
  }
}

  const handleDelete = async () => {
    const confirmDelete = window.confirm('Are you sure you want to delete this poll?')
    if (!confirmDelete) return

    try {
      await axios.delete(`/api/polls/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      navigate('/polls')
    } catch {
      setError('Failed to delete poll')
    }
  }

  const getTotalVotes = () =>
    poll ? poll.options.reduce((t, o) => t + o.votes, 0) : 0

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!poll) {
    return <div className="min-h-screen flex items-center justify-center">Poll not found</div>
  }

  const creatorId =
    typeof poll.createdBy === 'string'
      ? poll.createdBy
      : poll.createdBy?._id

  const isCreator = user && creatorId === user.id

  return (
    <div className="py-8">
      <div className="max-w-3xl mx-auto px-4">
        <Button variant="ghost" onClick={() => navigate('/polls')} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Polls
        </Button>

        <Card className="shadow-xl border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{poll.question}</CardTitle>
                <CardDescription className="text-blue-100 flex items-center gap-4 mt-2">
                  <span className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    {poll.createdBy?.name || 'Anonymous'}
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {formatDate(poll.createdAt)}
                  </span>
                  <span className="flex items-center">
                    <BarChart3 className="h-4 w-4 mr-1" />
                    {getTotalVotes()} votes
                  </span>
                </CardDescription>
              </div>

              {isCreator && (
                <Button
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {poll.options.map((option) => (
                <div
                  key={option._id}
                  className={`p-4 rounded border ${
                    selectedOption === option._id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                  onClick={() => !hasVoted && setSelectedOption(option._id)}
                >
                  <div className="flex justify-between">
                    <span>{option.text}</span>
                    <span>{option.votes} votes</span>
                  </div>
                </div>
              ))}
            </div>

            {!hasVoted && user && (
              <Button
                onClick={handleVote}
                disabled={voting || !selectedOption}
                className="w-full mt-6"
              >
                {voting ? 'Submitting...' : 'Submit Vote'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PollDetail
