import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { HardDrive, Loader2, AlertTriangle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function GoogleDriveFolderManager() {
    const [isConnecting, setIsConnecting] = useState(false);
    const [folderLink, setFolderLink] = useState(null);
    const queryClient = useQueryClient();

    const { data: syncRecord, isLoading } = useQuery({
        queryKey: ["googleDriveSync"],
        queryFn: async () => {
            const records = await base44.entities.GoogleDriveSync.list();
            return records.length > 0 ? records[0] : null;
        },
    });

    const manageFolderMutation = useMutation({
        mutationFn: async (action) => {
            const response = await base44.functions.invoke("manageGoogleDriveFolder", {
                action,
            });
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["googleDriveSync"] });
            if (data.folder_link) {
                setFolderLink(data.folder_link);
            }
            setIsConnecting(false);
        },
        onError: () => {
            setIsConnecting(false);
        },
    });

    const uploadTestFileMutation = useMutation({
        mutationFn: async () => {
            const response = await base44.functions.invoke("uploadSampleFileToGoogleDrive", {});
            return response.data;
        },
        onSuccess: (data) => {
            toast.success(data.message);
        },
        onError: (error) => {
            toast.error('Failed to upload: ' + error.message);
        },
    });

    const handleEnable = async () => {
        setIsConnecting(true);
        manageFolderMutation.mutate("create");
    };

    const isEnabled = syncRecord?.is_enabled ?? false;
    const isLoading2 = isLoading || manageFolderMutation.isPending;

    return (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 mt-6">
            <div className="flex items-center gap-3 mb-6">
                <HardDrive className="h-5 w-5 text-slate-600" />
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">Google Drive Integration</h2>
                    <p className="text-sm text-slate-500">Create a FinBananas folder on your Google Drive</p>
                </div>
            </div>

            <div className="space-y-4">
                {/* Toggle Section */}
                <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="min-w-0">
                        <p className="font-medium text-slate-900">FinBananas Folder</p>
                        <p className="text-sm text-slate-500">
                            {isEnabled ? "Integration enabled (folder creation coming soon)" : "Enable to activate Google Drive integration"}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {isEnabled && folderLink && (
                            <a
                                href={folderLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-3 py-1.5 text-blue-600 hover:text-blue-700 hover:underline"
                            >
                                Open Folder
                            </a>
                        )}
                        {isLoading2 ? (
                            <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
                        ) : isEnabled ? (
                            <DisableFolderDialog
                                onConfirm={() => manageFolderMutation.mutate("delete")}
                                isDeleting={manageFolderMutation.isPending}
                            />
                        ) : (
                            <Button
                                onClick={handleEnable}
                                disabled={isConnecting}
                                className="bg-emerald-500 hover:bg-emerald-600"
                            >
                                {isConnecting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    "Enable"
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Info Text */}
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-sm text-blue-800">
                        {isEnabled
                            ? "Google Drive integration is enabled. Automatic folder creation and file sync features will be available in the next update."
                            : "Connect your Google Drive to enable integration for managing your financial documents."}
                    </p>
                </div>

                {/* Test Upload Button */}
                {isEnabled && (
                    <div className="flex gap-2">
                        <Button
                            onClick={() => uploadTestFileMutation.mutate()}
                            disabled={uploadTestFileMutation.isPending}
                            variant="outline"
                            className="gap-2"
                        >
                            {uploadTestFileMutation.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4" />
                                    Upload Sample File
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

function DisableFolderDialog({ onConfirm, isDeleting }) {
    const [open, setOpen] = useState(false);

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <button
                onClick={() => setOpen(true)}
                className="text-xs px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
                Disable
            </button>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        Delete FinBananas Folder?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-600">
                        Disabling this setting will remove the Google Drive integration from your account.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <Button
                        variant="destructive"
                        disabled={isDeleting}
                        onClick={async () => {
                            await onConfirm();
                            setOpen(false);
                        }}
                    >
                        {isDeleting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Delete Folder
                            </>
                        )}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}