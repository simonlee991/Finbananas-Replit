import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { fileName, mimeType = 'text/plain', fileContent, folderId = 'root' } = body;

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
      webViewLink: uploadedFile.webViewLink
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});