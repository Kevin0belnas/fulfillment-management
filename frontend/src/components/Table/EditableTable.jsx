import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FiX } from 'react-icons/fi'
import EditableCell from './EditableCell'
import api from '../../services/api'
import toast from 'react-hot-toast'

const EditableTable = ({ data, customColumns = [], onCellUpdate, serviceId }) => {
  const [editingCell, setEditingCell] = useState(null)
  const [hoveredColumn, setHoveredColumn] = useState(null)
  const queryClient = useQueryClient()

  const deleteColumnMutation = useMutation({
    mutationFn: (columnId) => {
      return api.delete(`/custom-fields/services/${columnId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['custom-columns'])
      queryClient.invalidateQueries(['service-assignments', serviceId])
      toast.success('Column deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete column')
    }
  })

  const baseColumns = [
    { key: 'author_name', label: 'Author', type: 'text', isCustom: false },
    { key: 'book_title', label: 'Book', type: 'text', isCustom: false },
    { key: 'status', label: 'Status', type: 'status', isCustom: false },
    { key: 'date_subscribed', label: 'Date Subscribed', type: 'date', isCustom: false },
    { key: 'fulfillment_date', label: 'Date Fulfilled', type: 'date', isCustom: false },
    { key: 'notes', label: 'Notes', type: 'text', isCustom: false }
  ]

  const allColumns = [
    ...baseColumns,
    ...customColumns.map(col => ({
      key: `custom_${col.id}`,
      label: col.field_name,
      type: col.field_type,
      isCustom: true,
      columnId: col.id
    }))
  ]

  const handleDeleteColumn = (columnId, columnName) => {
    if (window.confirm(`Delete column "${columnName}"? This will remove all values in this column.`)) {
      deleteColumnMutation.mutate(columnId)
    }
  }

  const handleCellClick = (rowId, field) => {
    setEditingCell({ rowId, field })
  }

  const handleCellSave = (rowId, field, value) => {
    const row = data.find(r => r.id === rowId)
    let originalValue = row[field]
    
    if (field.startsWith('custom_')) {
      originalValue = row.custom_values?.[field] || ''
    }
    
    if (value !== originalValue) {
      onCellUpdate(rowId, field, value)
    }
    setEditingCell(null)
  }

  const handleCellCancel = () => {
    setEditingCell(null)
  }

  const handleKeyDown = (e, rowId, field, currentValue) => {
    if (e.key === 'Enter') {
      handleCellSave(rowId, field, currentValue)
    } else if (e.key === 'Escape') {
      handleCellCancel()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const currentIndex = allColumns.findIndex(col => col.key === field)
      const nextColumn = allColumns[currentIndex + 1]
      
      if (nextColumn) {
        setEditingCell({ rowId, field: nextColumn.key })
      } else {
        const currentRowIndex = data.findIndex(row => row.id === rowId)
        const nextRow = data[currentRowIndex + 1]
        if (nextRow) {
          setEditingCell({ rowId: nextRow.id, field: allColumns[0].key })
        }
      }
    }
  }

  const formatValue = (value, type) => {
    if (value === null || value === undefined || value === '') return '-'
    
    switch (type) {
      case 'date':
        return value ? new Date(value).toLocaleDateString() : '-'
      case 'number':
        return value.toLocaleString()
      case 'boolean':
        return value ? 'Yes' : 'No'
      default:
        return value
    }
  }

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

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No authors have availed this service yet.</p>
        <p className="text-sm text-gray-400 mt-2">Click "Assign Service" to add one.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {allColumns.map((column) => (
              <th
                key={column.key}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative group"
                onMouseEnter={() => setHoveredColumn(column.key)}
                onMouseLeave={() => setHoveredColumn(null)}
              >
                <div className="flex items-center space-x-1">
                  <span>{column.label}</span>
                  {column.isCustom && hoveredColumn === column.key && (
                    <button
                      onClick={() => handleDeleteColumn(column.columnId, column.label)}
                      className="ml-2 p-0.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                      title="Delete column"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50 transition-colors">
              {allColumns.map((column) => {
                const isEditing = editingCell?.rowId === row.id && editingCell?.field === column.key
                
                let value = row[column.key]
                if (column.key.startsWith('custom_')) {
                  if (row.custom_values && row.custom_values[column.key] !== undefined) {
                    value = row.custom_values[column.key]
                  } else {
                    value = ''
                  }
                }
                
                return (
                  <td 
                    key={column.key} 
                    className="px-6 py-4 whitespace-nowrap"
                    onClick={() => handleCellClick(row.id, column.key)}
                  >
                    {isEditing ? (
                      <EditableCell
                        value={value || ''}
                        type={column.type}
                        rowData={row}
                        onSave={(val) => handleCellSave(row.id, column.key, val)}
                        onCancel={handleCellCancel}
                        onKeyDown={(e, val) => handleKeyDown(e, row.id, column.key, val)}
                        autoFocus
                      />
                    ) : (
                      <div className="cursor-pointer min-h-[24px]">
                        {column.type === 'status' ? (
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(value)}`}>
                            {formatValue(value, column.type)}
                          </span>
                        ) : column.type === 'boolean' ? (
                          <span className="text-sm text-gray-900">
                            {value ? '✓ Yes' : '✗ No'}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-900">
                            {formatValue(value, column.type) || '-'}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default EditableTable