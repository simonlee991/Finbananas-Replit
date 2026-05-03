import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { folderId } = await req.json();

    if (!folderId) {
      return Response.json({ error: 'Folder ID is required' }, { status: 400 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection('69f7630d34455d6bce6e7b2f');

    if (!accessToken) {
      return Response.json({ error: 'Google Drive not connected' }, { status: 403 });
    }

    // Delete folder from Google Drive
    const deleteResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${folderId}?supportsAllDrives=true`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!deleteResponse.ok) {
      const error = await deleteResponse.json();
      return Response.json({ error: error.error.message }, { status: deleteResponse.status });
    }

    return Response.json({
      success: true,
      message: 'FinBananas folder deleted from Google Drive'
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});