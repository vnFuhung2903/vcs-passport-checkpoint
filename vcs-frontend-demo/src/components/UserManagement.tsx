import React, { useState, useEffect } from 'react';
import { userService } from '../lib/api';
import { Plus, Trash2, Users, Shield } from 'lucide-react';

interface User {
  ID: string;
  Username: string;
  Email: string;
  Scopes: Scope[];
}

interface Scope {
  ID: string;
  Name: string;
}


export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [scopes, setScopes] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('users');
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showCreateScopeModal, setShowCreateScopeModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    email: '',
    scopes: [] as string[]
  });

  const [newScope, setNewScope] = useState({
    scope_name: '',
  });

  useEffect(() => {
    loadUsers();
    loadScopes();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await userService.listUsers();
      if (response.success && response.data) {
        const userData = Array.isArray(response.data) ? response.data : [];
        setUsers(userData);
      } else {
        console.error('Failed to load users:', response.message || response.error);
        setUsers([]);
      }
    } catch (error: any) {
      console.error('Failed to load users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const loadScopes = async () => {
    try {
      const response = await userService.listScopes();
      if (response.success && response.data) {
        const scopeData = Array.isArray(response.data) ? response.data : [];
        setScopes(scopeData);
      } else {
        console.error('Failed to load scopes:', response.message || response.error);
        setScopes([]);
      }
    } catch (error: any) {
      console.error('Failed to load scopes:', error);
      setScopes([]);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await userService.createUser(newUser);
      if (response.success) {
        setShowCreateUserModal(false);
        setNewUser({
          username: '',
          password: '',
          email: '',
          scopes: []
        });
        loadUsers();
      } else {
        console.error('Failed to create user:', response.message || response.error);
        alert(response.message || response.error || 'Failed to create user');
      }
    } catch (error: any) {
      console.error('Failed to create user:', error);
      alert(error.response?.data?.message || error.message || 'Failed to create user');
    }
  };

  const handleCreateScope = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await userService.createScope(newScope.scope_name);
      if (response.success) {
        setShowCreateScopeModal(false);
        setNewScope({ scope_name: '' });
        loadScopes();
      } else {
        console.error('Failed to create scope:', response.message || response.error);
        alert(response.message || response.error || 'Failed to create scope');
      }
    } catch (error: any) {
      console.error('Failed to create scope:', error);
      alert(error.response?.data?.message || error.message || 'Failed to create scope');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await userService.deleteUser(id);
        if (response.success) {
          loadUsers();
        } else {
          console.error('Failed to delete user:', response.message || response.error);
          alert(response.message || response.error || 'Failed to delete user');
        }
      } catch (error: any) {
        console.error('Failed to delete user:', error);
        alert(error.response?.data?.message || error.message || 'Failed to delete user');
      }
    }
  };

  const handleDeleteScope = async (name: string) => {
    if (confirm('Are you sure you want to delete this scope?')) {
      try {
        const response = await userService.deleteScope(name);
        if (response.success) {
          loadScopes();
        } else {
          console.error('Failed to delete scope:', response.message || response.error);
          alert(response.message || response.error || 'Failed to delete scope');
        }
      } catch (error: any) {
        console.error('Failed to delete scope:', error);
        alert(error.response?.data?.message || error.message || 'Failed to delete scope');
      }
    }
  };

  const toggleScopeSelection = (scopeId: string) => {
    setNewUser(prev => ({
      ...prev,
      scopes: prev.scopes.includes(scopeId)
        ? prev.scopes.filter(id => id !== scopeId)
        : [...prev.scopes, scopeId]
    }));
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('users')}
            className={`${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
          >
            <Users className="h-5 w-5 inline mr-2" />
            Users
          </button>
          <button
            onClick={() => setActiveTab('scopes')}
            className={`${
              activeTab === 'scopes'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
          >
            <Shield className="h-5 w-5 inline mr-2" />
            Scopes
          </button>
        </nav>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowCreateUserModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create User
            </button>
          </div>

          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {users.map((user) => (
                  <li key={user.ID} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-500">
                          {user.Username} • {user.Email}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          Scopes: {user.Scopes?.map(s => s.Name).join(', ') || 'None'}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleDeleteUser(user.ID)}
                          className="p-2 text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Scopes Tab */}
      {activeTab === 'scopes' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowCreateScopeModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Scope
            </button>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {scopes.map((scope) => (
                <li key={scope} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">
                        {scope}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleDeleteScope(scope)}
                        className="p-2 text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New User</h3>
            <form onSubmit={handleCreateUser}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scopes
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {scopes.map((scope) => (
                    <div key={scope} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`scope-${scope}`}
                        checked={newUser.scopes.includes(scope)}
                        onChange={() => toggleScopeSelection(scope)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`scope-${scope}`} className="ml-2 text-sm text-gray-700">
                        {scope}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Scope Modal */}
      {showCreateScopeModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Scope</h3>
            <form onSubmit={handleCreateScope}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scope Name
                </label>
                <input
                  type="text"
                  required
                  value={newScope.scope_name}
                  onChange={(e) => setNewScope({ ...newScope, scope_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateScopeModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
