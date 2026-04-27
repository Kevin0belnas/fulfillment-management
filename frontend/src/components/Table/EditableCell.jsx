import React, { useState, useRef, useEffect } from 'react'

const EditableCell = ({ 
  value: initialValue, 
  type, 
  rowData, 
  onSave, 
  onCancel, 
  onKeyDown,
  autoFocus 
}) => {
  const [value, setValue] = useState(initialValue || '')
  const [isDirty, setIsDirty] = useState(false)
  const inputRef = useRef(null)

  const statusOptions = [
    'pending',
    'in_progress', 
    'fulfilled',
    'on_hold',
    'cancelled',
    'waiting_client',
    'review'
  ]

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
      if (type === 'text' || type === 'number') {
        inputRef.current.select()
      }
    }
  }, [autoFocus, type])

  const handleChange = (e) => {
    let newValue = e.target.value
    if (type === 'number') {
      newValue = parseFloat(newValue) || 0
    }
    setValue(newValue)
    setIsDirty(true) // Track that user made changes
  }

  const handleBlur = () => {
    // Don't save on blur - just cancel
    // This prevents accidental saves when clicking away
    onCancel()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      // Only save if value actually changed
      if (isDirty && value !== initialValue) {
        onSave(value)
      } else {
        onCancel()
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onCancel()
    }
    onKeyDown?.(e, value)
  }

  const renderInput = () => {
    switch (type) {
      case 'status':
        return (
          <select
            ref={inputRef}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select status...</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </option>
            ))}
          </select>
        )

      case 'number':
        return (
          <input
            ref={inputRef}
            type="number"
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            step="0.01"
            min="0"
            className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )

      case 'date':
        return (
          <input
            ref={inputRef}
            type="date"
            value={value ? new Date(value).toISOString().split('T')[0] : ''}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )

      case 'boolean':
        return (
          <select
            ref={inputRef}
            value={value ? 'true' : 'false'}
            onChange={(e) => {
              const newValue = e.target.value === 'true'
              setValue(newValue)
              setIsDirty(true)
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        )

      default:
        return (
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )
    }
  }

  return (
    <div className="relative group">
      {renderInput()}
      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400 flex items-center space-x-1">
        <span className="hidden group-hover:inline opacity-50">↵ save</span>
        <span>↵</span>
      </div>
    </div>
  )
}

export default EditableCell