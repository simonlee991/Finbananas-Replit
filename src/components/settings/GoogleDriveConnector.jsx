import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, AlertTriangle } from 'lucide-react';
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

  const handleToggle = async (newState) => {
    if (newState && !isConnected) {
      // Connect
      try {
        const connectUrl = await base44.connectors.connectAppUser(CONNECTOR_ID);
        const popup = window.open(connectUrl, '_blank');
        
        const timer = setInterval(() => {
          if (!popup || popup.closed) {
            clearInterval(timer);
            setTimeout(async () => {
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
    } else if (!newState && isConnected) {
      // Show disconnect confirmation dialog
      setShowDisconnectDialog(true);
    }
  };

  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);

  const handleConfirmDisconnect = async () => {
    setIsDisconnecting(true);
    try {
      if (folderId) {
        await base44.functions.invoke('deleteGoogleDriveFolder', { folderId });
      }
      
      await base44.connectors.disconnectAppUser(CONNECTOR_ID);
      setIsConnected(false);
      setFolderId(null);
      setShowDisconnectDialog(false);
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
    <>
      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50">
        <div className="flex items-center gap-3">
          <img src="https://media.base44.com/images/public/69a002fd07319414f5436caf/b5d242c71_Google_Drive_icon_2020svg.png" alt="Google Drive" className="h-4 w-4" />
          <div>
            <p className="font-medium text-slate-900">Google Drive</p>
            <p className="text-xs text-slate-500">
              {isConnected ? 'Auto-sync reports & documents' : 'Disabled'}
            </p>
          </div>
        </div>
        <AlertDialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
          <button
            disabled={loading || isDisconnecting}
            onClick={() => handleToggle(!isConnected)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              isConnected ? 'bg-emerald-500' : 'bg-slate-300'
            } ${isDisconnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                isConnected ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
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
              <AlertDialogCancel disabled={isDisconnecting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDisconnect}
                disabled={isDisconnecting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDisconnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Delete & Disable
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}