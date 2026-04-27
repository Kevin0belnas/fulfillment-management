import React, { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FiX, FiPlus, FiTrash2 } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const ServiceModal = ({ isOpen, onClose, service }) => {
  const [serviceRows, setServiceRows] = useState([
    {
      id: Date.now(),
      service_name: '',
      description: '',
      is_active: true
    }
  ])

  const queryClient = useQueryClient()

  useEffect(() => {
    if (service) {
      // Editing single existing service
      setServiceRows([
        {
          id: Date.now(),
          service_name: service.service_name || '',
          description: service.description || '',
          is_active: service.is_active !== undefined ? service.is_active : true
        }
      ])
    } else {
      // Reset for new services
      setServiceRows([
        {
          id: Date.now(),
          service_name: '',
          description: '',
          is_active: true
        }
      ])
    }
  }, [service, isOpen])

  const mutation = useMutation({
    mutationFn: async () => {
      // Filter out empty rows
      const validRows = serviceRows.filter(row => row.service_name.trim() !== '')
      
      if (service) {
        // Editing single service
        return api.put(`/services/${service.id}`, validRows[0])
      } else {
        // Creating multiple services
        const promises = validRows.map(row => 
          api.post('/services', row)
        )
        return Promise.all(promises)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['services'])
      queryClient.invalidateQueries(['sidebar-services'])
      
      const count = serviceRows.filter(row => row.service_name.trim() !== '').length
      toast.success(service ? 'Service updated' : `${count} service(s) created successfully`)
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save service(s)')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const validRows = serviceRows.filter(row => row.service_name.trim() !== '')
    if (validRows.length === 0) {
      toast.error('Please enter at least one service name')
      return
    }
    
    mutation.mutate()
  }

  const addServiceRow = () => {
    setServiceRows([
      ...serviceRows,
      {
        id: Date.now() + Math.random(),
        service_name: '',
        description: '',
        is_active: true
      }
    ])
  }

  const removeServiceRow = (rowId) => {
    if (serviceRows.length > 1) {
      setServiceRows(serviceRows.filter(row => row.id !== rowId))
    } else {
      toast.error('At least one service is required')
    }
  }

  const updateServiceRow = (rowId, field, value) => {
    setServiceRows(serviceRows.map(row => 
      row.id === rowId ? { ...row, [field]: value } : row
    ))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
        
        <div className="relative bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {service ? 'Edit Service' : 'Add New Services'}
              </h2>
              {!service && (
                <p className="text-sm text-gray-500 mt-1">
                  Add multiple services at once
                </p>
              )}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {service ? 'Service Details' : 'Services to Add'}
                </h3>
                {!service && (
                  <button
                    type="button"
                    onClick={addServiceRow}
                    className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-1"
                  >
                    <FiPlus className="w-4 h-4" />
                    <span>Add Another Service</span>
                  </button>
                )}
              </div>

              {serviceRows.map((row, index) => (
                <div key={row.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">
                      Service #{index + 1}
                    </span>
                    {!service && serviceRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeServiceRow(row.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Service Name *
                      </label>
                      <input
                        type="text"
                        value={row.service_name}
                        onChange={(e) => updateServiceRow(row.id, 'service_name', e.target.value)}
                        required={index === 0}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Book Editing, Cover Design"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={row.description}
                        onChange={(e) => updateServiceRow(row.id, 'description', e.target.value)}
                        rows="2"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Brief description (optional)"
                      />
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`active-${row.id}`}
                        checked={row.is_active}
                        onChange={(e) => updateServiceRow(row.id, 'is_active', e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`active-${row.id}`} className="ml-2 text-xs text-gray-700">
                        Active
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-0 bg-white border-t mt-6 pt-4 flex justify-end space-x-3">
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
                {mutation.isPending 
                  ? 'Saving...' 
                  : service 
                    ? 'Update Service' 
                    : `Add ${serviceRows.filter(r => r.service_name.trim() !== '').length || serviceRows.length} Service(s)`
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ServiceModal