import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { action } = await req.json();

        if (action === 'create') {
            // Get Google Drive connection
            const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection('google_drive_finbananas');

            // Create folder on Google Drive
            const createFolderRes = await fetch(
                'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: 'FinBananas',
                        mimeType: 'application/vnd.google-apps.folder',
                        appProperties: {
                            created_by: 'finbananas_app',
                            app_version: '1.0'
                        }
                    })
                }
            );

            if (!createFolderRes.ok) {
                const error = await createFolderRes.json();
                return Response.json({ error: error.message || 'Failed to create folder' }, { status: 500 });
            }

            const folderData = await createFolderRes.json();

            // Save folder info to database
            const existing = await base44.entities.GoogleDriveSync.filter({ created_by: user.email });
            
            if (existing.length > 0) {
                await base44.entities.GoogleDriveSync.update(existing[0].id, {
                    folder_id: folderData.id,
                    is_enabled: true,
                    folder_name: 'FinBananas'
                });
            } else {
                await base44.entities.GoogleDriveSync.create({
                    folder_id: folderData.id,
                    is_enabled: true,
                    folder_name: 'FinBananas'
                });
            }

            return Response.json({
                success: true,
                folder_id: folderData.id,
                folder_name: folderData.name,
                folder_link: folderData.webViewLink
            });
        } else if (action === 'delete') {
            // Get the folder ID
            const syncRecords = await base44.entities.GoogleDriveSync.filter({ created_by: user.email });
            
            if (!syncRecords || syncRecords.length === 0) {
                return Response.json({ error: 'Folder not found in database' }, { status: 404 });
            }

            const folderId = syncRecords[0].folder_id;
            
            if (!folderId) {
                return Response.json({ error: 'Folder ID not found' }, { status: 404 });
            }

            // Get Google Drive connection
            const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection('google_drive_finbananas');

            // Delete folder from Google Drive
            const deleteFolderRes = await fetch(
                `https://www.googleapis.com/drive/v3/files/${folderId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                }
            );

            if (!deleteFolderRes.ok) {
                const error = await deleteFolderRes.json();
                return Response.json({ error: error.message || 'Failed to delete folder' }, { status: 500 });
            }

            // Update database to disable the setting
            await base44.entities.GoogleDriveSync.update(syncRecords[0].id, {
                is_enabled: false,
                folder_id: null
            });

            return Response.json({ success: true, message: 'Folder deleted successfully' });
        } else {
            return Response.json({ error: 'Invalid action' }, { status: 400 });
        }
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});