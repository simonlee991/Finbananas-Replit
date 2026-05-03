import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Cloud, Check } from 'lucide-react';

const CONNECTOR_ID = '69f7630d34455d6bce6e7b2f';

export default function GoogleDriveConnector() {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const response = await base44.functions.invoke('uploadToGoogleDrive', {
        fileName: 'test.txt',
        mimeType: 'text/plain',
        fileContent: 'test'
      });
      
      if (response.data.needsConnection) {
        setIsConnected(false);
      } else {
        setIsConnected(true);
      }
    } catch (error) {
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const connectUrl = await base44.connectors.connectAppUser(CONNECTOR_ID);
      const popup = window.open(connectUrl, '_blank');
      
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          setTimeout(checkConnection, 500);
        }
      }, 500);
    } catch (error) {
      console.error('Failed to get connect URL:', error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await base44.connectors.disconnectAppUser(CONNECTOR_ID);
      setIsConnected(false);
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Checking connection...</div>;
  }

  return (
    <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
      <div className="flex items-center gap-3">
        <Cloud className="h-5 w-5 text-slate-600" />
        <div>
          <p className="font-medium text-slate-900">Google Drive</p>
          <p className="text-xs text-slate-500">
            {isConnected ? 'Connected' : 'Not connected'}
          </p>
        </div>
      </div>
      
      {isConnected ? (
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <Button variant="outline" size="sm" onClick={handleDisconnect}>
            Disconnect
          </Button>
        </div>
      ) : (
        <Button size="sm" onClick={handleConnect}>
          Connect
        </Button>
      )}
    </div>
  );
}