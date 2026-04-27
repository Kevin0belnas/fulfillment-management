import React, { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FiX, FiPlus, FiTrash2, FiBook } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const AuthorModal = ({ isOpen, onClose, author }) => {
  const [formData, setFormData] = useState({
    author_name: '',
    email: '',
    phone: '',
    notes: ''
  })
  
  const [books, setBooks] = useState([
    {
      id: Date.now(),
      book_title: '',
      genre: '',
      word_count: '',
      submission_date: '',
      notes: ''
    }
  ])

  const queryClient = useQueryClient()

  useEffect(() => {
    if (author) {
      setFormData({
        author_name: author.author_name || '',
        email: author.email || '',
        phone: author.phone || '',
        notes: author.notes || ''
      })
      
      // If author has existing books, load them
      if (author.books && author.books.length > 0) {
        setBooks(author.books.map(book => ({
          ...book,
          id: book.id || Date.now() + Math.random(),
          submission_date: book.submission_date ? book.submission_date.split('T')[0] : ''
        })))
      } else {
        setBooks([
          {
            id: Date.now(),
            book_title: '',
            genre: '',
            word_count: '',
            submission_date: '',
            notes: ''
          }
        ])
      }
    } else {
      setFormData({
        author_name: '',
        email: '',
        phone: '',
        notes: ''
      })
      setBooks([
        {
          id: Date.now(),
          book_title: '',
          genre: '',
          word_count: '',
          submission_date: '',
          notes: ''
        }
      ])
    }
  }, [author])

  const mutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        books: books.filter(book => book.book_title.trim() !== '')
      }
      
      if (author) {
        return api.put(`/authors/${author.id}`, payload)
      }
      return api.post('/authors', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['authors'])
      toast.success(`Author ${author ? 'updated' : 'created'} successfully`)
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save author')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate at least one book has a title
    const hasValidBook = books.some(book => book.book_title.trim() !== '')
    if (!hasValidBook) {
      toast.error('Please add at least one book for this author')
      return
    }
    
    mutation.mutate(formData)
  }

  const handleAuthorChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const addBook = () => {
    setBooks([
      ...books,
      {
        id: Date.now() + Math.random(),
        book_title: '',
        genre: '',
        word_count: '',
        submission_date: '',
        notes: ''
      }
    ])
  }

  const removeBook = (bookId) => {
    if (books.length > 1) {
      setBooks(books.filter(book => book.id !== bookId))
    } else {
      toast.error('At least one book is required')
    }
  }

  const updateBook = (bookId, field, value) => {
    setBooks(books.map(book => 
      book.id === bookId ? { ...book, [field]: value } : book
    ))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
        
        <div className="relative bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {author ? 'Edit Author' : 'Add New Author'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {/* Author Information Section */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <span className="w-1 h-5 bg-blue-600 rounded mr-2"></span>
                Author Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    name="author_name"
                    value={formData.author_name}
                    onChange={handleAuthorChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleAuthorChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="author@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleAuthorChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Author Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleAuthorChange}
                    rows="2"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="General notes about this author..."
                  />
                </div>
              </div>
            </div>

            {/* Books Section */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <FiBook className="w-5 h-5 mr-2 text-blue-600" />
                  Books
                </h3>
                <button
                  type="button"
                  onClick={addBook}
                  className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-1"
                >
                  <FiPlus className="w-4 h-4" />
                  <span>Add Another Book</span>
                </button>
              </div>

              <div className="space-y-4">
                {books.map((book, index) => (
                  <div key={book.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700 flex items-center">
                        <FiBook className="w-4 h-4 mr-2 text-gray-500" />
                        Book #{index + 1}
                      </span>
                      {books.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBook(book.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Remove this book"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Book Title *
                        </label>
                        <input
                          type="text"
                          value={book.book_title}
                          onChange={(e) => updateBook(book.id, 'book_title', e.target.value)}
                          required={index === 0}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter book title"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Genre
                        </label>
                        <input
                          type="text"
                          value={book.genre}
                          onChange={(e) => updateBook(book.id, 'genre', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Fiction, Non-fiction, etc."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Word Count
                        </label>
                        <input
                          type="number"
                          value={book.word_count}
                          onChange={(e) => updateBook(book.id, 'word_count', e.target.value)}
                          min="0"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Approximate word count"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Submission Date
                        </label>
                        <input
                          type="date"
                          value={book.submission_date}
                          onChange={(e) => updateBook(book.id, 'submission_date', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Book Notes
                        </label>
                        <input
                          type="text"
                          value={book.notes}
                          onChange={(e) => updateBook(book.id, 'notes', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Notes about this book"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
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
                {mutation.isPending ? 'Saving...' : author ? 'Update Author' : 'Create Author'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AuthorModal