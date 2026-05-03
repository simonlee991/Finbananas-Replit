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

    // Get Google Drive access token
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googledrive');

    // Create file metadata
    const fileMetadata = {
      name: fileName,
      mimeType: mimeType,
      parents: [folderId]
    };

    // Convert base64 or string content to blob
    const fileData = typeof fileContent === 'string' 
      ? new TextEncoder().encode(fileContent)
      : new Uint8Array(Buffer.from(fileContent, 'base64'));

    // Create multipart form data
    const boundary = '===============7330845974216740156==';
    const multipartBody = [
      `--${boundary}`,
      'Content-Type: application/json; charset=UTF-8',
      '',
      JSON.stringify(fileMetadata),
      `--${boundary}`,
      `Content-Type: ${mimeType}`,
      '',
      fileData,
      `--${boundary}--`
    ].join('\r\n');

    // Upload to Google Drive
    const uploadResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartBody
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