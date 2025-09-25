import React, { useEffect, useState } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { healthCheck } from './services/api';
import { Wifi, WifiOff } from 'lucide-react';

function App() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
    // 每30秒检查一次连接状态
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkConnection = async () => {
    try {
      await healthCheck();
      setIsConnected(true);
      setError(null);
    } catch (err) {
      setIsConnected(false);
      setError('无法连接到后端服务，请确保服务器正在运行');
    }
  };

  if (isConnected === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">正在连接服务器...</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <WifiOff className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">连接失败</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-y-2 text-sm text-gray-500 mb-6">
            <p>请检查：</p>
            <ul className="list-disc list-inside space-y-1">
              <li>后端服务是否已启动 (python start_server.py)</li>
              <li>服务器地址是否正确 (默认: http://localhost:8787)</li>
              <li>网络连接是否正常</li>
            </ul>
          </div>
          <button
            onClick={checkConnection}
            className="btn-primary"
          >
            重新连接
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {/* 连接状态指示器 */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`
          flex items-center space-x-2 px-3 py-2 rounded-lg text-sm
          ${isConnected 
            ? 'bg-green-100 text-green-700 border border-green-200' 
            : 'bg-red-100 text-red-700 border border-red-200'
          }
        `}>
          {isConnected ? (
            <>
              <Wifi className="w-4 h-4" />
              <span>已连接</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4" />
              <span>连接断开</span>
            </>
          )}
        </div>
      </div>

      <ChatInterface />
    </div>
  );
}

export default App;