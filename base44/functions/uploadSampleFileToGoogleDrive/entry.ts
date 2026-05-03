import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get Google Drive connection
        let accessToken;
        try {
            const conn = await base44.asServiceRole.connectors.getConnection('googledrive');
            accessToken = conn.accessToken;
        } catch (err) {
            return Response.json({ error: 'Failed to connect to Google Drive: ' + err.message }, { status: 401 });
        }

        if (!accessToken) {
            return Response.json({ error: 'No access token available' }, { status: 401 });
        }

        // Create a sample file content
        const sampleContent = `Sample Financial Document - FinBananas
Created on: ${new Date().toISOString()}
User: ${user.full_name}

This is a test document uploaded from the FinBananas app.
You can use the app to upload your financial documents, statements, and records here.

Sample sections:
- Investment Statements
- Bank Statements
- Tax Documents
- Insurance Policies
- Loan Documents
- Property Deeds
`;

        // Upload file to Google Drive
        const boundary = '===============7330845974216740156==';
        const body = [
            `--${boundary}`,
            'Content-Type: application/json; charset=UTF-8',
            '',
            JSON.stringify({
                name: `FinBananas_Sample_${Date.now()}.txt`,
                mimeType: 'text/plain',
                appProperties: {
                    created_by: 'finbananas_app',
                    timestamp: new Date().toISOString()
                }
            }),
            `--${boundary}`,
            'Content-Type: text/plain; charset=UTF-8',
            '',
            sampleContent,
            `--${boundary}--`,
        ].join('\r\n');

        const uploadRes = await fetch(
            'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': `multipart/related; boundary="${boundary}"`
                },
                body
            }
        );

        if (!uploadRes.ok) {
            const error = await uploadRes.text();
            console.error('Upload error:', error);
            return Response.json({ error: 'Upload failed: ' + error }, { status: 500 });
        }

        const fileData = await uploadRes.json();

        return Response.json({
            success: true,
            file_id: fileData.id,
            file_name: fileData.name,
            file_link: fileData.webViewLink,
            message: 'Sample file uploaded to Google Drive successfully'
        });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});