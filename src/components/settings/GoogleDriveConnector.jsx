import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { HardDrive, Check, Loader2, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const CONNECTOR_ID = '69f7630d34455d6bce6e7b2f';

export default function GoogleDriveConnector() {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [folderId, setFolderId] = useState(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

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
        setFolderId(response.data.folderId || null);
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
          setTimeout(async () => {
            // Create folder structure after successful connection
            try {
              const response = await base44.functions.invoke('createGoogleDriveFolderStructure', {});
              if (response.data.success) {
                setFolderId(response.data.finBananasFolderId);
                setIsConnected(true);
              }
            } catch (error) {
              console.error('Failed to create folder structure:', error);
              checkConnection();
            }
          }, 500);
        }
      }, 500);
    } catch (error) {
      console.error('Failed to get connect URL:', error);
    }
  };

  const handleDisconnect = async () => {
    setIsDisconnecting(true);
    try {
      // Delete folder from Google Drive if it exists
      if (folderId) {
        await base44.functions.invoke('deleteGoogleDriveFolder', { folderId });
      }
      
      // Disconnect from Base44
      await base44.connectors.disconnectAppUser(CONNECTOR_ID);
      setIsConnected(false);
      setFolderId(null);
    } catch (error) {
      console.error('Failed to disconnect:', error);
    } finally {
      setIsDisconnecting(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Checking connection...</div>;
  }

  return (
    <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
      <div className="flex items-center gap-3">
        <HardDrive className="h-5 w-5 text-blue-600" />
        <div>
          <p className="font-medium text-slate-900">Google Drive</p>
          <p className="text-xs text-slate-500">
            {isConnected ? 'Connected & Auto-syncing' : 'Not connected'}
          </p>
        </div>
      </div>
      
      {isConnected ? (
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={isDisconnecting} className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                {isDisconnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Disable
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  Disable Google Drive Sync?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-slate-600">
                  Disabling this will <span className="font-semibold text-slate-900">permanently delete</span> the "FinBananas" folder and <span className="font-semibold text-slate-900">all contents</span> from your Google Drive. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDisconnect}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isDisconnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Delete & Disable
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ) : (
        <Button size="sm" onClick={handleConnect} className="bg-green-600 hover:bg-green-700">
          Connect
        </Button>
      )}
    </div>
  );
}