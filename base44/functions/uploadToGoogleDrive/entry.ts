import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { fileName, mimeType = 'text/plain', fileContent } = body;

    if (!fileName || !fileContent) {
      return Response.json({ error: 'Missing fileName or fileContent' }, { status: 400 });
    }

    // Get Google Drive access token from app user connector
    const connectorId = '69f7630d34455d6bce6e7b2f'; // "Google ID for Web application"
    let { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(connectorId);

    if (!accessToken) {
      return Response.json({ 
        error: 'Google Drive not connected',
        needsConnection: true
      }, { status: 403 });
    }

    // Get or create FinBananas folder
    let folderId = await getOrCreateFinBananasFolder(accessToken);
    if (!folderId) {
      return Response.json({ error: 'Failed to create FinBananas folder' }, { status: 500 });
    }

    // Create file metadata
    const fileMetadata = {
      name: fileName,
      mimeType: mimeType,
      parents: [folderId]
    };

    // Convert string content to bytes
    const fileBytes = new TextEncoder().encode(fileContent);

    // Step 1: Initialize resumable upload session
    const initResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fileMetadata)
    });

    if (!initResponse.ok) {
      const error = await initResponse.text();
      return Response.json({ error: `Failed to initialize upload: ${error}` }, { status: 500 });
    }

    const sessionUri = initResponse.headers.get('location');
    if (!sessionUri) {
      return Response.json({ error: 'No session URI returned from Google Drive' }, { status: 500 });
    }

    // Step 2: Upload file content to the session
    const uploadResponse = await fetch(sessionUri, {
      method: 'PUT',
      headers: {
        'Content-Type': mimeType
      },
      body: fileBytes
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.text();
      return Response.json({ error: `Google Drive upload failed: ${error}` }, { status: 500 });
    }

    const uploadedFile = await uploadResponse.json();
    return Response.json({
      success: true,
      fileId: uploadedFile.id,
      fileName: uploadedFile.name,
      folderId: folderId,
      webViewLink: uploadedFile.webViewLink
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function getOrCreateFinBananasFolder(accessToken) {
  try {
    // Search for existing FinBananas folder
    const searchResponse = await fetch(
      "https://www.googleapis.com/drive/v3/files?q=name='FinBananas' and mimeType='application/vnd.google-apps.folder' and trashed=false&spaces=drive&pageSize=1",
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

    // Create new folder if not found
    const createResponse = await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true', {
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

    if (createResponse.ok) {
      const folderData = await createResponse.json();
      return folderData.id;
    }

    return null;
  } catch (error) {
    console.error('Failed to get or create folder:', error);
    return null;
  }
}