import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiSearch, 
  FiMail, 
  FiPhone, 
  FiBook,
  FiChevronDown,
  FiChevronRight
} from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'
import AuthorModal from '../components/Modals/AuthorModal'
import SkeletonTable from '../components/Common/SkeletonTable'


const Authors = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedAuthor, setExpandedAuthor] = useState(null)
  const queryClient = useQueryClient()

  const { data: authors, isLoading } = useQuery({
    queryKey: ['authors'],
    queryFn: async () => {
      const response = await api.get('/authors')
      return response.data
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/authors/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['authors'])
      toast.success('Author deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete author')
    }
  })

  const filteredAuthors = authors?.filter(author => 
    author.author_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    author.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (author.books && author.books.some(book => 
      book.book_title?.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  )

  const handleEdit = (author) => {
    setSelectedAuthor(author)
    setIsModalOpen(true)
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      deleteMutation.mutate(id)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedAuthor(null)
    queryClient.invalidateQueries(['authors'])
}

  const toggleExpand = (authorId) => {
    setExpandedAuthor(expandedAuthor === authorId ? null : authorId)
  }

  if (isLoading) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-64"></div>
        </div>
        <div className="h-10 bg-gray-200 rounded-lg w-36 animate-pulse"></div>
      </div>
      <div className="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <SkeletonTable rows={5} columns={6} />
        </div>
      </div>
    </div>
  )
}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Authors</h1>
          <p className="mt-2 text-gray-600">Manage your authors and their books</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <FiPlus />
          <span>Add Author</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search authors by name, email, or book title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Authors Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-8 px-4 py-3"></th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Author
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Books
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Notes
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAuthors && filteredAuthors.length > 0 ? (
              filteredAuthors.map((author) => {
                const isExpanded = expandedAuthor === author.id
                const booksCount = author.books?.length || 0
                
                return (
                  <React.Fragment key={author.id}>
                    {/* Main Row */}
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        {booksCount > 0 && (
                          <button
                            onClick={() => toggleExpand(author.id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {isExpanded ? (
                              <FiChevronDown className="w-4 h-4" />
                            ) : (
                              <FiChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {author.author_name}
                            </div>
                            {/* <Link
  to={`/authors/${author.id}`}
  className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
>
  {author.author_name}
</Link> */}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {author.email && (
                            <div className="flex items-center text-sm text-gray-600">
                              <FiMail className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                              <a href={`mailto:${author.email}`} className="hover:text-blue-600 truncate">
                                {author.email}
                              </a>
                            </div>
                          )}
                          {author.phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <FiPhone className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                              <a href={`tel:${author.phone}`} className="hover:text-blue-600">
                                {author.phone}
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <FiBook className="w-3 h-3 mr-1" />
                          {booksCount} {booksCount === 1 ? 'book' : 'books'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-500 line-clamp-2 max-w-xs">
                          {author.notes || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(author)}
                            className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(author.id, author.author_name)}
                            className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Books Row */}
                    {isExpanded && author.books && author.books.length > 0 && (
                      <tr key={`${author.id}-books`}>
                        <td colSpan="6" className="bg-gray-50 px-4 py-3">
                          <div className="pl-8">
                            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                              Books by {author.author_name}:
                            </h4>
                            <div className="space-y-2">
                              {author.books.map((book, index) => (
                                <div 
                                  key={book.id || index} 
                                  className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200"
                                >
                                  <div className="flex items-center space-x-3">
                                    <FiBook className="w-4 h-4 text-blue-500" />
                                    <div>
                                      <span className="text-sm font-medium text-gray-900">
                                        {book.book_title}
                                      </span>
                                      <div className="flex items-center space-x-4 mt-1">
                                        {book.genre && (
                                          <span className="text-xs text-gray-500">
                                            Genre: {book.genre}
                                          </span>
                                        )}
                                        {book.word_count && (
                                          <span className="text-xs text-gray-500">
                                            Words: {book.word_count.toLocaleString()}
                                          </span>
                                        )}
                                        {book.submission_date && (
                                          <span className="text-xs text-gray-500">
                                            Submitted: {new Date(book.submission_date).toLocaleDateString()}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  {book.notes && (
                                    <p className="text-xs text-gray-400 max-w-xs text-right">
                                      {book.notes}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="px-4 py-12 text-center text-gray-500">
                  No authors found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Author counts */}
      <div className="text-sm text-gray-500 text-center">
        Showing {filteredAuthors?.length || 0} of {authors?.length || 0} authors
      </div>

      <AuthorModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        author={selectedAuthor}
      />
    </div>
  )
}

export default Authors