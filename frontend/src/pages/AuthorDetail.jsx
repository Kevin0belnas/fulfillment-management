import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  FiArrowLeft, 
  FiMail, 
  FiPhone, 
  FiBook, 
  FiEdit2,
  FiCalendar,
  FiHash
} from 'react-icons/fi'
import api from '../services/api'
import AuthorModal from '../components/Modals/AuthorModal'

const AuthorDetail = () => {
  const { authorId } = useParams()
  const navigate = useNavigate()
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  // Fetch author details
  const { data: author, isLoading: authorLoading } = useQuery({
    queryKey: ['author', authorId],
    queryFn: async () => {
      const response = await api.get(`/authors/${authorId}`)
      return response.data
    },
    enabled: !!authorId
  })

  // Fetch author's books
  const { data: books } = useQuery({
    queryKey: ['author-books', authorId],
    queryFn: async () => {
      const response = await api.get(`/authors/${authorId}/books`)
      return response.data
    },
    enabled: !!authorId
  })

  // Fetch author's services
  const { data: services } = useQuery({
    queryKey: ['author-services', authorId],
    queryFn: async () => {
      const response = await api.get(`/authors/${authorId}/services`)
      return response.data
    },
    enabled: !!authorId
  })

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'fulfilled': 'bg-green-100 text-green-800',
      'on_hold': 'bg-orange-100 text-orange-800',
      'cancelled': 'bg-red-100 text-red-800'
    }
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800'
  }

  if (authorLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading author details...</div>
      </div>
    )
  }

  if (!author) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Author not found</p>
        <Link to="/authors" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to Authors
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/authors')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{author.author_name}</h1>
          </div>
        </div>
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <FiEdit2 className="w-4 h-4" />
          <span>Edit Author</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Author Info Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Author Information</h2>
            
            <div className="space-y-4">
              {author.email && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Email</label>
                  <div className="flex items-center mt-1 text-sm text-gray-900">
                    <FiMail className="w-4 h-4 mr-2 text-gray-400" />
                    <a href={`mailto:${author.email}`} className="hover:text-blue-600">
                      {author.email}
                    </a>
                  </div>
                </div>
              )}

              {author.phone && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Phone</label>
                  <div className="flex items-center mt-1 text-sm text-gray-900">
                    <FiPhone className="w-4 h-4 mr-2 text-gray-400" />
                    <a href={`tel:${author.phone}`} className="hover:text-blue-600">
                      {author.phone}
                    </a>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Total Books</label>
                <div className="flex items-center mt-1 text-sm text-gray-900">
                  <FiBook className="w-4 h-4 mr-2 text-gray-400" />
                  {books?.length || 0} books
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Total Services</label>
                <div className="flex items-center mt-1 text-sm text-gray-900">
                  <FiHash className="w-4 h-4 mr-2 text-gray-400" />
                  {services?.length || 0} services subscribed
                </div>
              </div>
            </div>

            {author.notes && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <label className="text-xs font-medium text-gray-500 uppercase mb-2 block">Notes</label>
                <p className="text-sm text-gray-700">{author.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Books & Services */}
        <div className="lg:col-span-2 space-y-6">
          {/* Books Section */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <FiBook className="w-5 h-5 mr-2 text-blue-600" />
                Books ({books?.length || 0})
              </h2>
            </div>
            <div className="p-6">
              {books && books.length > 0 ? (
                <div className="space-y-4">
                  {books.map((book) => (
                    <div 
                      key={book.id} 
                      className="border rounded-lg p-4 hover:border-blue-300 transition-colors"
                    >
                      <h3 className="text-base font-semibold text-gray-900 mb-3">
                        {book.book_title}
                      </h3>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {book.genre && (
                          <div>
                            <label className="text-xs font-medium text-gray-500">Genre</label>
                            <p className="text-sm text-gray-900 mt-0.5">{book.genre}</p>
                          </div>
                        )}
                        {book.word_count && (
                          <div>
                            <label className="text-xs font-medium text-gray-500">Word Count</label>
                            <p className="text-sm text-gray-900 mt-0.5">
                              {book.word_count.toLocaleString()}
                            </p>
                          </div>
                        )}
                        {book.submission_date && (
                          <div>
                            <label className="text-xs font-medium text-gray-500">Submitted</label>
                            <p className="text-sm text-gray-900 mt-0.5">
                              {new Date(book.submission_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        <div>
                          <label className="text-xs font-medium text-gray-500">Created</label>
                          <p className="text-sm text-gray-900 mt-0.5">
                            {new Date(book.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {book.notes && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <label className="text-xs font-medium text-gray-500">Book Notes</label>
                          <p className="text-sm text-gray-700 mt-0.5">{book.notes}</p>
                        </div>
                      )}

                      {/* Services for this book */}
                      {services && services.filter(s => s.book_id === book.id).length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Services for this book:
                          </h4>
                          <div className="space-y-2">
                            {services
                              .filter(s => s.book_id === book.id)
                              .map((service) => (
                                <div 
                                  key={service.id}
                                  className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2"
                                >
                                  <div className="flex items-center space-x-3">
                                    <span className="text-sm text-gray-900">
                                      {service.service_name}
                                    </span>
                                    {service.date_subscribed && (
                                      <span className="text-xs text-gray-500 flex items-center">
                                        <FiCalendar className="w-3 h-3 mr-1" />
                                        {new Date(service.date_subscribed).toLocaleDateString()}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-3">
                                    <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(service.status)}`}>
                                      {service.status}
                                    </span>
                                    {service.fulfillment_date && (
                                      <span className="text-xs text-gray-500">
                                        Fulfilled: {new Date(service.fulfillment_date).toLocaleDateString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FiBook className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p>No books added yet</p>
                </div>
              )}
            </div>
          </div>

          {/* All Services Section */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                All Services Subscribed ({services?.length || 0})
              </h2>
            </div>
            <div className="p-6">
              {services && services.length > 0 ? (
                <div className="space-y-2">
                  {services.map((service) => (
                    <Link
                      key={service.id}
                      to={`/services/${service.service_id}`}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-900">
                          {service.service_name}
                        </span>
                        {service.date_subscribed && (
                          <span className="text-xs text-gray-500 flex items-center">
                            <FiCalendar className="w-3 h-3 mr-1" />
                            Subscribed: {new Date(service.date_subscribed).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(service.status)}`}>
                          {service.status}
                        </span>
                        {service.fulfillment_date && (
                          <span className="text-xs text-gray-500">
                            ✓ {new Date(service.fulfillment_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No services subscribed yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AuthorModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          queryClient.invalidateQueries(['author', authorId])
          queryClient.invalidateQueries(['author-books', authorId])
          queryClient.invalidateQueries(['author-services', authorId])
        }}
        author={author}
      />
    </div>
  )
}

export default AuthorDetail