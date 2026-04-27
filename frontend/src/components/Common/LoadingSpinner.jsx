import React from 'react'

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className={`${sizes[size]} relative`}>
        <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 animate-spin"></div>
        <div className="absolute inset-1 rounded-full border-4 border-transparent border-t-blue-400 animate-spin" style={{ animationDuration: '0.8s' }}></div>
      </div>
      {text && (
        <p className="mt-4 text-sm text-gray-500 animate-pulse">{text}</p>
      )}
    </div>
  )
}

export default LoadingSpinner