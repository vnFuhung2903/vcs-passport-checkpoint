import React, { useState, useEffect } from 'react';
import { containerService } from '../lib/api';
import { Plus, Trash2, Play, Square, Download, Upload } from 'lucide-react';

interface Container {
  ContainerId: string;
  ContainerName: string;
  Status: 'ON' | 'OFF';
  Ipv4: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export default function ContainerManagement() {
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [newContainer, setNewContainer] = useState({ name: '', image: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loadingStates, setLoadingStates] = useState<{
    [key: string]: boolean;
  }>({});
  const [createLoading, setCreateLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);

  useEffect(() => {
    loadContainers();
  }, []);

  const loadContainers = async () => {
    setLoading(true);
    try {
      const response = await containerService.view({
        field: 'created_at',
        order: 'desc'
      });
      if (response.success && response.data) {
        setContainers(response.data.data);
      } else {
        console.error('Failed to load containers:', response.message || response.error);
        setContainers([]);
      }
    } catch (error: any) {
      console.error('Failed to load containers:', error);
      setContainers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContainer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const response = await containerService.create(newContainer.name, newContainer.image);
      if (response.success) {
        setShowCreateModal(false);
        setNewContainer({ name: '', image: '' });
        loadContainers();
      } else {
        console.error('Failed to create container:', response.message || response.error);
        alert(response.message || response.error || 'Failed to create container');
      }
    } catch (error: any) {
      console.error('Failed to create container:', error);
      alert(error.response?.data?.message || error.message || 'Failed to create container');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStartContainer = async (id: string) => {
    setLoadingStates(prev => ({ ...prev, [`start-${id}`]: true }));
    try {
      const response = await containerService.start(id);
      if (response.success) {
        loadContainers();
      } else {
        console.error('Failed to start container:', response.message || response.error);
        alert(response.message || response.error || 'Failed to start container');
      }
    } catch (error: any) {
      console.error('Failed to start container:', error);
      alert(error.response?.data?.message || error.message || 'Failed to start container');
    } finally {
      setLoadingStates(prev => ({ ...prev, [`start-${id}`]: false }));
    }
  };

  const handleStopContainer = async (id: string) => {
    setLoadingStates(prev => ({ ...prev, [`stop-${id}`]: true }));
    try {
      const response = await containerService.stop(id);
      if (response.success) {
        loadContainers();
      } else {
        console.error('Failed to stop container:', response.message || response.error);
        alert(response.message || response.error || 'Failed to stop container');
      }
    } catch (error: any) {
      console.error('Failed to stop container:', error);
      alert(error.response?.data?.message || error.message || 'Failed to stop container');
    } finally {
      setLoadingStates(prev => ({ ...prev, [`stop-${id}`]: false }));
    }
  };

  // const handleRestartContainer = async (id: string) => {
  //   try {
  //     const response = await containerService.restart(id);
  //     if (response.success) {
  //       loadContainers();
  //     } else {
  //       console.error('Failed to restart container:', response.message || response.error);
  //       alert(response.message || response.error || 'Failed to restart container');
  //     }
  //   } catch (error: any) {
  //     console.error('Failed to restart container:', error);
  //     alert(error.response?.data?.message || error.message || 'Failed to restart container');
  //   }
  // };

  const handleDeleteContainer = async (id: string) => {
    if (confirm('Are you sure you want to delete this container?')) {
      setLoadingStates(prev => ({ ...prev, [`delete-${id}`]: true }));
      try {
        const response = await containerService.delete(id);
        if (response.success) {
          loadContainers();
        } else {
          console.error('Failed to delete container:', response.message || response.error);
          alert(response.message || response.error || 'Failed to delete container');
        }
      } catch (error: any) {
        console.error('Failed to delete container:', error);
        alert(error.response?.data?.message || error.message || 'Failed to delete container');
      } finally {
        setLoadingStates(prev => ({ ...prev, [`delete-${id}`]: false }));
      }
    }
  };

  const handleExport = async () => {
    try {
      const blob = await containerService.export({
        field: 'created_at',
        order: 'desc'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'containers.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export containers:', error);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setImportLoading(true);
    try {
      const response = await containerService.import(selectedFile);
      if (response.success) {
        setShowImportModal(false);
        setSelectedFile(null);
        loadContainers();
      } else {
        console.error('Failed to import containers:', response.message || response.error);
        alert(response.message || response.error || 'Failed to import containers');
      }
    } catch (error: any) {
      console.error('Failed to import containers:', error);
      alert(error.response?.data?.message || error.message || 'Failed to import containers');
    } finally {
      setImportLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Container Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Container
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {containers.map((container) => (
              <li key={container.ContainerId} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className={`h-3 w-3 rounded-full ${
                          container.Status === 'ON' ? 'bg-green-400' : 'bg-red-400'
                        }`} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {container.ContainerName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {container.ContainerId} • {container.Ipv4}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {container.Status === 'OFF' && (
                      <button
                        onClick={() => handleStartContainer(container.ContainerId)}
                        disabled={loadingStates[`start-${container.ContainerId}`]}
                        className="p-2 text-green-600 hover:text-green-900 disabled:opacity-50"
                        title="Start"
                      >
                        {loadingStates[`start-${container.ContainerId}`] ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>
                    )}
                    {container.Status === 'ON' && (
                      <button
                        onClick={() => handleStopContainer(container.ContainerId)}
                        disabled={loadingStates[`stop-${container.ContainerId}`]}
                        className="p-2 text-yellow-600 hover:text-yellow-900 disabled:opacity-50"
                        title="Stop"
                      >
                        {loadingStates[`stop-${container.ContainerId}`] ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteContainer(container.ContainerId)}
                      disabled={loadingStates[`delete-${container.ContainerId}`]}
                      className="p-2 text-red-600 hover:text-red-900 disabled:opacity-50"
                      title="Delete"
                    >
                      {loadingStates[`delete-${container.ContainerId}`] ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Create Container Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Container</h3>
            <form onSubmit={handleCreateContainer}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Container Name
                </label>
                <input
                  type="text"
                  required
                  value={newContainer.name}
                  onChange={(e) => setNewContainer({ ...newContainer, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., nginx:latest"
                  value={newContainer.image}
                  onChange={(e) => setNewContainer({ ...newContainer, image: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {createLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    'Create'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Import Containers</h3>
            <form onSubmit={handleImport}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Excel File
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  required
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {importLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Importing...
                    </>
                  ) : (
                    'Import'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
