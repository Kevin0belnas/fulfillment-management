import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FiUsers, FiPackage, FiCheckCircle, FiClock, FiAlertCircle, FiArrowRight } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'
import SkeletonTable from '../components/Common/SkeletonTable'

const Dashboard = () => {
  const navigate = useNavigate()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/dashboard/stats')
      return response.data
    },
    onError: () => {
      toast.error('Failed to load dashboard data')
    }
  })

  const { data: activities } = useQuery({
    queryKey: ['recent-activities'],
    queryFn: async () => {
      const response = await api.get('/dashboard/recent-activities')
      return response.data
    }
  })

  const statCards = [
    {
      title: 'Total Authors',
      value: stats?.totalAuthors || 0,
      icon: FiUsers,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      link: '/authors'
    },
    {
      title: 'Active Services',
      value: stats?.totalServices || 0,
      icon: FiPackage,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      link: '/services'  // or a services list page if you have one
    },
    {
      title: 'Pending',
      value: stats?.pendingCount || 0,
      icon: FiAlertCircle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      link: null  // could filter to pending view
    },
    {
      title: 'Fulfilled',
      value: stats?.fulfilledCount || 0,
      icon: FiCheckCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      link: null
    }
  ]

  // Replace loading check:
if (isLoading) {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-64"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
              <div className="ml-4 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-20"></div>
                <div className="h-6 bg-gray-200 rounded w-12"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="h-40 bg-gray-200 rounded"></div>
      </div>
    </div>
  )
}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Overview of your fulfillment management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div 
            key={index} 
            onClick={() => stat.link && navigate(stat.link)}
            className={`
              bg-white rounded-lg shadow p-6 transition-all duration-200
              ${stat.link ? 'cursor-pointer hover:shadow-lg hover:scale-105 hover:border-blue-300 border border-transparent' : ''}
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`${stat.bgColor} rounded-lg p-3`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
              {stat.link && (
                <FiArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Services with Links */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Services</h2>
            <span className="text-sm text-gray-500">{stats?.totalServices || 0} active</span>
          </div>
          <div className="p-6">
            {stats?.statusCounts && stats.statusCounts.length > 0 ? (
              <div className="space-y-3">
                {stats.statusCounts.map((item, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => {
                      // Navigate to first service - you could enhance this to filter by status
                      if (stats?.statusCounts?.length > 0) {
                        navigate('/authors')
                      }
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        item.status === 'fulfilled' ? 'bg-green-500' :
                        item.status === 'pending' ? 'bg-yellow-500' :
                        item.status === 'in_progress' ? 'bg-blue-500' :
                        'bg-gray-500'
                      }`} />
                      <span className="text-sm text-gray-700 capitalize">
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                      <FiArrowRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center">No data yet</p>
            )}
          </div>
        </div>

        {/* Recent Authors */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-6 space-y-3">
            <button
              onClick={() => navigate('/authors')}
              className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-blue-50 hover:border-blue-300 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <FiUsers className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium text-gray-700">View All Authors</span>
              </div>
              <FiArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
            </button>
            
            <button
              onClick={() => navigate('/services')}
              className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-green-50 hover:border-green-300 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <FiPackage className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-gray-700">Manage Services</span>
              </div>
              <FiArrowRight className="w-4 h-4 text-gray-400 group-hover:text-green-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
    <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
        </div>
        <div className="divide-y divide-gray-200">
            {activities && activities.length > 0 ? (
                activities.slice(0, 10).map((activity) => (
                    <div 
                        key={activity.id} 
                        onClick={() => {
                            if (activity.service_id) {
                                navigate(`/services/${activity.service_id}`)
                            }
                        }}
                        className="px-6 py-4 hover:bg-blue-50 transition-colors cursor-pointer group"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <FiClock className="w-5 h-5 text-gray-400 group-hover:text-blue-500 flex-shrink-0" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                                        {activity.author_name} — {activity.service_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Status: <span className="font-medium">{activity.old_status || 'None'}</span> 
                                        → <span className="font-medium">{activity.new_status}</span>
                                    </p>
                                    {activity.notes && (
                                        <p className="text-xs text-gray-400 mt-1">{activity.notes}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-400">
                                    {new Date(activity.changed_at).toLocaleDateString()}
                                </span>
                                <FiArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="px-6 py-8 text-center text-gray-500">
                    No recent activities yet
                </div>
            )}
        </div>
    </div>
    </div>
  )
}

export default Dashboard