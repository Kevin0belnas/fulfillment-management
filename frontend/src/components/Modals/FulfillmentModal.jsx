import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiX, FiPlus, FiTrash2, FiBook } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const FulfillmentModal = ({ isOpen, onClose, service, preselectedServiceId }) => {
  const [selectedAuthor, setSelectedAuthor] = useState('')
  const [selectedBook, setSelectedBook] = useState('')
  const [serviceRows, setServiceRows] = useState([
    {
      id: Date.now(),
      service_id: '',
      date_subscribed: new Date().toISOString().split('T')[0],
      status: 'pending',
      fulfillment_date: '',
      notes: ''
    }
  ])

  const queryClient = useQueryClient()

  const { data: authors } = useQuery({
    queryKey: ['authors'],
    queryFn: async () => {
      const response = await api.get('/authors')
      return response.data
    },
    enabled: isOpen
  })

  const { data: services } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const response = await api.get('/services')
      return response.data
    },
    enabled: isOpen
  })

  const { data: authorBooks } = useQuery({
    queryKey: ['author-books', selectedAuthor],
    queryFn: async () => {
      if (!selectedAuthor) return []
      const response = await api.get(`/authors/${selectedAuthor}/books`)
      return response.data
    },
    enabled: isOpen && !!selectedAuthor
  })

  const { data: bookServices } = useQuery({
    queryKey: ['book-services', selectedBook],
    queryFn: async () => {
      if (!selectedBook) return []
      const response = await api.get(`/books/${selectedBook}/services`)
      return response.data
    },
    enabled: isOpen && !!selectedBook
  })

  useEffect(() => {
    if (service) {
      setSelectedAuthor(service.author_id)
      setSelectedBook(service.book_id || '')
      setServiceRows([
        {
          id: Date.now(),
          service_id: service.service_id || '',
          date_subscribed: service.date_subscribed ? service.date_subscribed.split('T')[0] : new Date().toISOString().split('T')[0],
          status: service.status || 'pending',
          fulfillment_date: service.fulfillment_date ? service.fulfillment_date.split('T')[0] : '',
          notes: service.notes || ''
        }
      ])
    } else {
      setSelectedAuthor('')
      setSelectedBook('')
      setServiceRows([
        {
          id: Date.now(),
          service_id: preselectedServiceId || '',
          date_subscribed: new Date().toISOString().split('T')[0],
          status: 'pending',
          fulfillment_date: '',
          notes: ''
        }
      ])
    }
  }, [service, preselectedServiceId, isOpen])

  const mutation = useMutation({
    mutationFn: async () => {
      const promises = serviceRows.map(row => {
        const data = {
          author_id: selectedAuthor,
          book_id: selectedBook,
          service_id: row.service_id,
          date_subscribed: row.date_subscribed || null,
          status: row.status,
          fulfillment_date: row.fulfillment_date || null,
          notes: row.notes
        }
        
        if (service) {
          return api.put(`/author-services/${service.id}`, data)
        } else {
          return api.post('/author-services', data)
        }
      })
      
      return Promise.all(promises)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['author-services'])
      queryClient.invalidateQueries(['service-assignments'])
      queryClient.invalidateQueries(['book-services', selectedBook])
      queryClient.invalidateQueries(['dashboard-stats'])
      toast.success(`Successfully ${service ? 'updated' : 'assigned'} ${serviceRows.length} service(s)`)
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save service assignment')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const invalidRows = serviceRows.filter(row => !row.service_id)
    if (invalidRows.length > 0) {
      toast.error('Please select a service for each row')
      return
    }
    
    if (!selectedAuthor) {
      toast.error('Please select an author')
      return
    }
    
    if (!selectedBook) {
      toast.error('Please select a book')
      return
    }
    
    mutation.mutate()
  }

  const addServiceRow = () => {
    setServiceRows([
      ...serviceRows,
      {
        id: Date.now() + Math.random(),
        service_id: preselectedServiceId || '',
        date_subscribed: new Date().toISOString().split('T')[0],
        status: 'pending',
        fulfillment_date: '',
        notes: ''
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

  const handleAuthorChange = (authorId) => {
    setSelectedAuthor(authorId)
    setSelectedBook('')
  }

  if (!isOpen) return null

  const selectedAuthorData = authors?.find(a => a.id === parseInt(selectedAuthor))
  const selectedBookData = authorBooks?.find(b => b.id === parseInt(selectedBook))

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
        
        <div className="relative bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {service ? 'Edit Service Assignment' : 'Assign Services to Book'}
              </h2>
              {selectedAuthorData && selectedBookData && (
                <p className="text-sm text-gray-600 mt-1">
                  Author: {selectedAuthorData.author_name} | Book: {selectedBookData.book_title}
                </p>
              )}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {/* Author Selection */}
            {!service && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Author *</label>
                <select
                  value={selectedAuthor}
                  onChange={(e) => handleAuthorChange(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose an author...</option>
                  {authors?.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.author_name} {author.email ? `(${author.email})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Book Selection */}
            {!service && selectedAuthor && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Book *</label>
                {authorBooks && authorBooks.length > 0 ? (
                  <select
                    value={selectedBook}
                    onChange={(e) => setSelectedBook(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Choose a book...</option>
                    {authorBooks.map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.book_title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      This author has no books. Please add books to this author first.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Existing Services for this Book */}
            {selectedBook && bookServices && bookServices.length > 0 && !service && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-sm font-medium text-blue-900 mb-2">Existing Services for this Book:</h3>
                <div className="space-y-1">
                  {bookServices.map((s) => (
                    <div key={s.id} className="text-sm text-blue-800 flex items-center justify-between">
                      <span>• {s.service_name}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        s.status === 'fulfilled' ? 'bg-green-200 text-green-800' :
                        s.status === 'in_progress' ? 'bg-blue-200 text-blue-800' :
                        'bg-yellow-200 text-yellow-800'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Services to Add */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {service ? 'Service Details' : 'Services to Assign'}
                </h3>
                {!service && selectedBook && (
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

              {(!selectedBook && !service) ? (
                <div className="text-center py-8 text-gray-500">
                  Please select an author and book to add services
                </div>
              ) : (
                serviceRows.map((row, index) => (
                  <div key={row.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700">Service #{index + 1}</span>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Service *</label>
                        <select
                          value={row.service_id}
                          onChange={(e) => updateServiceRow(row.id, 'service_id', e.target.value)}
                          required
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select a service</option>
                          {services?.filter(s => s.is_active).map((svc) => (
                            <option key={svc.id} value={svc.id}>{svc.service_name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Date Subscribed</label>
                        <input
                          type="date"
                          value={row.date_subscribed}
                          onChange={(e) => updateServiceRow(row.id, 'date_subscribed', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                        <input
                          type="text"
                          value={row.status}
                          onChange={(e) => updateServiceRow(row.id, 'status', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="pending, in_progress, etc."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Date Fulfilled</label>
                        <input
                          type="date"
                          value={row.fulfillment_date}
                          onChange={(e) => updateServiceRow(row.id, 'fulfillment_date', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) => updateServiceRow(row.id, 'notes', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Optional notes..."
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t mt-6 pt-4 flex justify-end space-x-3">
              <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutation.isPending || (!selectedBook && !service)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {mutation.isPending ? 'Saving...' : service ? 'Update Service' : `Assign ${serviceRows.length} Service${serviceRows.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default FulfillmentModal