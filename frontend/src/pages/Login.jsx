import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiLock, FiArrowRight } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'

const Login = () => {
  const [passcode, setPasscode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!passcode.trim()) {
      toast.error('Please enter the passcode')
      return
    }
    
    setIsLoading(true)
    try {
      const response = await api.post('/auth/verify', { passcode })
      
      if (response.data.success) {
        // Store token in localStorage
        localStorage.setItem('auth_token', response.data.token)
        toast.success('Welcome back!')
        navigate('/')
      }
    } catch (error) {
      toast.error('Invalid passcode')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <FiLock className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Fulfillment Manager</h1>
            <p className="text-gray-600 mt-2">Enter passcode to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode..."
                autoFocus
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center tracking-widest"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center space-x-2 text-lg font-medium transition-colors"
            >
              <span>{isLoading ? 'Verifying...' : 'Access'}</span>
              <FiArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login