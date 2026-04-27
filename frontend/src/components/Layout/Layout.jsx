import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  FiHome, 
  FiUsers, 
  FiPackage, 
  FiMenu,
  FiChevronDown,
  FiSearch,
  FiLogOut,
  FiBookOpen,
  FiPlus
} from 'react-icons/fi'
import ServiceModal from '../Modals/ServiceModal'
import api from '../../services/api'

const Layout = ({ children }) => {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(true)
  const [serviceSearch, setServiceSearch] = useState('')
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false)

  const { data: services } = useQuery({
    queryKey: ['sidebar-services'],
    queryFn: async () => {
      const response = await api.get('/services')
      return response.data
    }
  })

  const navigation = [
    { name: 'Dashboard', href: '/', icon: FiHome },
  ]

  const filteredServices = services?.filter(s => 
    s.is_active && 
    s.service_name.toLowerCase().includes(serviceSearch.toLowerCase())
  ) || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2.5 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
        >
          <FiMenu className="w-5 h-5 text-gray-700" />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-2xl transform transition-all duration-300 ease-in-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <FiBookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 leading-tight">Fulfillment</h1>
                <p className="text-xs text-gray-500">Manager</p>
              </div>
            </div>
          </div>
          
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            {/* Main navigation */}
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 group
                    ${isActive 
                      ? 'bg-blue-50 text-blue-700 shadow-sm' 
                      : 'text-gray-600 hover:bg-gray-50 hover:shadow-sm'
                    }
                  `}
                >
                  <item.icon className={`w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span className="font-medium text-sm">{item.name}</span>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  )}
                </Link>
              )
            })}

            {/* Services Section */}
            <div className="pt-4 mt-4 border-t border-gray-100">
              {/* 👇 THIS IS THE FIXED PART - flex row with toggle + plus button */}
              <div className="flex items-center">
                <button
                  onClick={() => setServicesOpen(!servicesOpen)}
                  className="flex-1 flex items-center justify-between px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <span>Services ({filteredServices.length})</span>
                  <FiChevronDown className={`w-3.5 h-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
                </button>
                <button
                  onClick={() => setIsServiceModalOpen(true)}
                  className="p-1.5 mr-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Add Service"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>
              {/* 👆 END OF FIXED PART */}

              {servicesOpen && (
                <div className="mt-2 space-y-2 animate-fadeIn">
                  {/* Search */}
                  <div className="relative px-2">
                    <FiSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                    <input
                      type="text"
                      placeholder="Search services..."
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                    />
                  </div>

                  {/* Services List */}
                  <div className="max-h-64 overflow-y-auto space-y-0.5 custom-scrollbar">
                    {filteredServices.length > 0 ? (
                      filteredServices.map((service) => {
                        const isActive = location.pathname === `/services/${service.id}`
                        return (
                          <Link
                            key={service.id}
                            to={`/services/${service.id}`}
                            onClick={() => setSidebarOpen(false)}
                            className={`
                              flex items-center px-4 py-2 rounded-lg transition-all duration-200 text-sm group
                              ${isActive 
                                ? 'bg-blue-50 text-blue-700 shadow-sm' 
                                : 'text-gray-600 hover:bg-gray-50'
                              }
                            `}
                          >
                            <FiPackage className={`w-4 h-4 mr-3 flex-shrink-0 transition-all duration-200 ${isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            <span className="font-medium truncate">{service.service_name}</span>
                            {isActive && (
                              <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                            )}
                          </Link>
                        )
                      })
                    ) : (
                      <div className="px-4 py-3 text-center">
                        <p className="text-xs text-gray-400 italic">No services found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Authors Link */}
            <div className="pt-4 mt-4 border-t border-gray-100">
              <Link
                to="/authors"
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 group
                  ${location.pathname === '/authors'
                    ? 'bg-blue-50 text-blue-700 shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-50 hover:shadow-sm'
                  }
                `}
              >
                <FiUsers className={`w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110 ${location.pathname === '/authors' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className="font-medium text-sm">All Authors</span>
                {location.pathname === '/authors' && (
                  <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                )}
              </Link>
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-100 space-y-3">
            <button
              onClick={() => {
                localStorage.removeItem('auth_token')
                window.location.href = '/login'
              }}
              className="w-full flex items-center justify-center px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 hover:text-red-700 rounded-xl transition-all duration-200 group"
            >
              <FiLogOut className="w-4 h-4 mr-2 group-hover:translate-x-0.5 transition-transform" />
              <span>Logout</span>
            </button>
            <p className="text-[10px] text-gray-400 text-center tracking-wider uppercase">
              Fulfillment Manager v1.0
            </p>
          </div>
        </div>
      </div>

      {/* Service Modal */}
      <ServiceModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        service={null}
      />

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:pl-64 transition-all duration-300">
        <main className="p-4 md:p-6 lg:p-8 min-h-screen">
          <div className="animate-fadeIn">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout