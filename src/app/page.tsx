// src/app/page.tsx

'use client';

import { useState } from 'react';

export default function Home() {
  const [isDeploying, setIsDeploying] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleDeploy = async () => {
    setIsDeploying(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('/api/deploy-new-port', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message + ' - You can now access it at http://localhost:3030');
      } else {
        setError(data.error || 'Failed to deploy');
      }
    } catch (err) {
      setError('Error: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Next.js Port Deployment
        </h1>
        
        <p className="text-gray-600 mb-8 text-center">
          Click the button below to build and deploy this application to port 3030
        </p>

        <button
          onClick={handleDeploy}
          disabled={isDeploying}
          className={`w-full py-4 px-6 rounded-lg font-semibold text-white text-lg transition-all duration-200 ${
            isDeploying
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          {isDeploying ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin h-5 w-5 mr-3"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Building and Deploying...
            </span>
          ) : (
            'Deploy to Port 3030'
          )}
        </button>

        {message && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm font-medium">✓ {message}</p>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm font-medium">✗ {error}</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-600 space-y-2">
            <p><strong>Current Port:</strong> 3000 (Development)</p>
            <p><strong>Deploy Port:</strong> 3030 (Production Build)</p>
          </div>
        </div>
      </div>
    </main>
  );
}
