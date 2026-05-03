import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the Google Drive connection for this app user
    const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection('69f7630d34455d6bce6e7b2f');

    if (!accessToken) {
      return Response.json({ error: 'Google Drive not connected' }, { status: 403 });
    }

    // Create folder using Google Drive API
    const createFolderResponse = await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'FinBananas',
        mimeType: 'application/vnd.google-apps.folder'
      })
    });

    if (!createFolderResponse.ok) {
      const error = await createFolderResponse.json();
      return Response.json({ error: error.error.message }, { status: createFolderResponse.status });
    }

    const folderData = await createFolderResponse.json();

    return Response.json({
      success: true,
      message: 'Folder "FinBananas" created successfully',
      folderId: folderData.id,
      folderName: folderData.name
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});