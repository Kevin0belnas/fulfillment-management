import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiPlus, FiEdit2, FiCheck, FiClock, FiPackage } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'
import FulfillmentModal from '../components/Modals/FulfillmentModal'
import StatusUpdateModal from '../components/Modals/StatusUpdateModal'

const Fulfillment = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [selectedService, setSelectedService] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const queryClient = useQueryClient()

  const { data: authorServices, isLoading } = useQuery({
    queryKey: ['author-services'],
    queryFn: async () => {
      const response = await api.get('/author-services')
      return response.data
    }
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, notes }) => 
      api.patch(`/author-services/${id}/status`, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries(['author-services'])
      queryClient.invalidateQueries(['dashboard-stats'])
      toast.success('Status updated successfully')
      setIsStatusModalOpen(false)
    },
    onError: () => {
      toast.error('Failed to update status')
    }
  })

  const filteredServices = authorServices?.filter(service => {
    if (filterStatus === 'all') return true
    return service.status === filterStatus
  })

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'fulfilled': 'bg-green-100 text-green-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const handleStatusUpdate = (service) => {
    setSelectedService(service)
    setIsStatusModalOpen(true)
  }

  const handleStatusSubmit = (status, notes) => {
    updateStatusMutation.mutate({ id: selectedService.id, status, notes })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading fulfillment data...</div>
      </div>
    )
  }

  // Get unique statuses for filter
  const statuses = ['all', ...new Set(authorServices?.map(s => s.status) || [])]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fulfillment Management</h1>
          <p className="mt-2 text-gray-600">Track and manage service fulfillment for authors</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <FiPlus />
          <span>Assign Service</span>
        </button>
      </div>

      {/* Status Filter */}
      <div className="flex space-x-2">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Fulfillment Board */}
      <div className="grid grid-cols-1 gap-4">
        {filteredServices && filteredServices.length > 0 ? (
          filteredServices.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {service.author_name}
                    </h3>
                    <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(service.status)}`}>
                      {service.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Book Title</p>
                      <p className="text-sm font-medium text-gray-900">
                        {service.book_title || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Service</p>
                      <div className="flex items-center">
                        <FiPackage className="w-4 h-4 text-gray-400 mr-2" />
                        <p className="text-sm font-medium text-gray-900">
                          {service.service_name}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Price</p>
                      <p className="text-sm font-medium text-gray-900">
                        ${service.price}
                      </p>
                    </div>
                  </div>

                  {service.fulfillment_date && (
                    <div className="mt-3 flex items-center text-sm text-gray-600">
                      <FiCheck className="w-4 h-4 text-green-500 mr-2" />
                      Fulfilled: {new Date(service.fulfillment_date).toLocaleDateString()}
                    </div>
                  )}

                  {service.notes && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">{service.notes}</p>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => handleStatusUpdate(service)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Update Status"
                  >
                    <FiClock className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedService(service)
                      setIsModalOpen(true)
                    }}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <FiEdit2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500">No fulfillment records found</p>
          </div>
        )}
      </div>

      <FulfillmentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedService(null)
        }}
        service={selectedService}
      />

      <StatusUpdateModal
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false)
          setSelectedService(null)
        }}
        onSubmit={handleStatusSubmit}
        currentStatus={selectedService?.status}
      />
    </div>
  )
}

export default Fulfillment