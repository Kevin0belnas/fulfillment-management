import React, { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { FiX } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const CustomColumnModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    field_name: '',
    field_type: 'text'
  })

  const mutation = useMutation({
    mutationFn: (data) => {
      return api.post('/custom-fields/services', data)
    },
    onSuccess: () => {
      toast.success('Column added successfully')
      onSuccess()
      onClose()
      setFormData({ field_name: '', field_type: 'text' })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add column')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.field_name.trim()) {
      toast.error('Please enter a column name')
      return
    }
    mutation.mutate(formData)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
        
        <div className="relative bg-white rounded-lg max-w-md w-full">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">
              Add Custom Column
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Column Name *
              </label>
              <input
                type="text"
                value={formData.field_name}
                onChange={(e) => setFormData({ ...formData, field_name: e.target.value })}
                placeholder="e.g., Priority, Genre, Due Date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Column Type
              </label>
              <select
                value={formData.field_type}
                onChange={(e) => setFormData({ ...formData, field_type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="date">Date</option>
                <option value="boolean">Yes/No</option>
              </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {mutation.isPending ? 'Adding...' : 'Add Column'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CustomColumnModal