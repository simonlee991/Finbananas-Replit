import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection('69f7630d34455d6bce6e7b2f');

    if (!accessToken) {
      return Response.json({ error: 'Google Drive not connected' }, { status: 403 });
    }

    // Create or get FinBananas folder
    const finBananasFolderId = await createOrGetFolder(accessToken, 'FinBananas', 'root');
    if (!finBananasFolderId) {
      return Response.json({ error: 'Failed to create FinBananas folder' }, { status: 500 });
    }

    // Create Real Asset folder inside FinBananas
    const realAssetFolderId = await createOrGetFolder(accessToken, 'Real Asset', finBananasFolderId);
    if (!realAssetFolderId) {
      return Response.json({ error: 'Failed to create Real Asset folder' }, { status: 500 });
    }

    return Response.json({
      success: true,
      finBananasFolderId,
      realAssetFolderId,
      message: 'Folder structure created successfully'
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function createOrGetFolder(accessToken, folderName, parentFolderId) {
  try {
    // Search for existing folder
    const searchQuery = parentFolderId === 'root'
      ? `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
      : `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and '${parentFolderId}' in parents and trashed=false`;

    const searchResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(searchQuery)}&spaces=drive&pageSize=1`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      if (searchData.files && searchData.files.length > 0) {
        return searchData.files[0].id;
      }
    }

    // Create new folder
    const createResponse = await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentFolderId]
      })
    });

    if (createResponse.ok) {
      const folderData = await createResponse.json();
      return folderData.id;
    }

    return null;
  } catch (error) {
    console.error(`Failed to create/get folder ${folderName}:`, error);
    return null;
  }
}