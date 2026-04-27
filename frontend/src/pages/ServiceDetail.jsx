import React, { useState } from 'react'
import SkeletonTable from '../components/Common/SkeletonTable'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  FiPlus, 
  FiDownload, 
  FiColumns, 
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiX
} from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'
import EditableTable from '../components/Table/EditableTable'
import FulfillmentModal from '../components/Modals/FulfillmentModal'
import CustomColumnModal from '../components/Table/CustomColumnModal'

const ServiceDetail = () => {
  const { serviceId } = useParams()
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  
  const queryClient = useQueryClient()

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)
  const months = [
    { value: '', label: 'All Months' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ]

  const { data: service, isLoading: serviceLoading } = useQuery({
    queryKey: ['service', serviceId],
    queryFn: async () => {
      const response = await api.get(`/services/${serviceId}`)
      return response.data
    },
    enabled: !!serviceId
  })

  const { data: customColumns = [] } = useQuery({
    queryKey: ['custom-columns', serviceId],
    queryFn: async () => {
      const response = await api.get(`/custom-fields/services`)
      return response.data
    },
    enabled: !!serviceId
  })

  const { data: assignmentsData, isLoading: assignmentsLoading } = useQuery({
    queryKey: ['service-assignments', serviceId, page, search, filterStatus, filterYear, filterMonth],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit: 20,
        ...(search && { search }),
        ...(filterStatus && { status: filterStatus }),
        ...(filterYear && { year: filterYear }),
        ...(filterMonth && filterYear && { month: filterMonth })
      })
      const response = await api.get(`/author-services/service/${serviceId}?${params}`)
      return response.data
    },
    enabled: !!serviceId
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, field, value }) => {
      if (field.startsWith('custom_')) {
        const fieldId = field.replace('custom_', '')
        return api.post(`/custom-fields/values`, {
          author_service_id: id,
          field_id: fieldId,
          value: value
        })
      }
      return api.put(`/author-services/${id}`, { [field]: value })
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['service-assignments', serviceId])
      toast.success('Updated', { duration: 1000 })
    },
    onError: () => {
      toast.error('Failed to update')
    }
  })

  const handleCellUpdate = (rowId, field, value) => {
    updateMutation.mutate({ id: rowId, field, value })
  }

  const handleColumnAdded = () => {
    queryClient.invalidateQueries(['custom-columns', serviceId])
    queryClient.invalidateQueries(['service-assignments', serviceId])
    toast.success('Column added!')
  }

  const clearFilters = () => {
    setSearch('')
    setFilterStatus('')
    setFilterYear('')
    setFilterMonth('')
    setPage(1)
  }

  const hasFilters = search || filterStatus || filterYear || filterMonth
  const pagination = assignmentsData?.pagination || { page: 1, totalPages: 1, total: 0 }

  if (serviceLoading || assignmentsLoading) {
  return (
    <div className="space-y-4">
      {/* Header Skeleton */}
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-96"></div>
      </div>

      {/* Filters Skeleton */}
      <div className="bg-white rounded-lg shadow p-4 animate-pulse">
        <div className="flex gap-3">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg"></div>
          <div className="w-[150px] h-10 bg-gray-200 rounded-lg"></div>
          <div className="w-[120px] h-10 bg-gray-200 rounded-lg"></div>
          <div className="w-[140px] h-10 bg-gray-200 rounded-lg"></div>
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="h-5 bg-gray-200 rounded w-24"></div>
        </div>
        <div className="p-6">
          <SkeletonTable rows={6} columns={6} />
        </div>
      </div>
    </div>
  )
}

  if (!service) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Service not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{service.service_name}</h1>
            {service.description && (
              <p className="mt-2 text-gray-600">{service.description}</p>
            )}
          </div>
          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <FiPlus />
            <span>Assign Service</span>
          </button>
        </div>
      </div>

      {/* Filters Bar - Always Visible */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap items-end gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Author, book, notes..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Status */}
          <div className="w-[150px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setPage(1) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="on_hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Year */}
          <div className="w-[120px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Year</label>
            <select
              value={filterYear}
              onChange={(e) => { setFilterYear(e.target.value); setPage(1) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Month */}
          <div className="w-[140px]">
            <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
            <select
              value={filterMonth}
              onChange={(e) => { setFilterMonth(e.target.value); setPage(1) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          {hasFilters && (
            <div className="pb-0.5">
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center space-x-1"
              >
                <FiX className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-end gap-2 ml-auto pb-0.5">
            <button
              onClick={() => setIsColumnModalOpen(true)}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-1 text-sm"
            >
              <FiColumns className="w-4 h-4" />
              <span>Add Column</span>
            </button>
            <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-1 text-sm">
              <FiDownload className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Results ({pagination.total})
          </h2>
          <span className="text-xs text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </div>

        <div className="p-6">
          <EditableTable 
            data={assignmentsData?.data || []}
            customColumns={customColumns}
            onCellUpdate={handleCellUpdate}
            serviceId={serviceId}
          />
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {pagination.total} total records
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="p-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>
                
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm ${
                        pagination.page === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="p-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          
          <p className="mt-4 text-xs text-gray-400">
            Click cell to edit • Enter to save • Esc to cancel
          </p>
        </div>
      </div>

      {/* Modals */}
      <FulfillmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        service={null}
        preselectedServiceId={serviceId}
      />

      <CustomColumnModal
        isOpen={isColumnModalOpen}
        onClose={() => setIsColumnModalOpen(false)}
        onSuccess={handleColumnAdded}
      />
    </div>
  )
}

export default ServiceDetail