# PINKORI CDN

Static site and media delivery for PINKORI / PINKORITY.

## Media locations

- MP3: `/mp3/<filename>.mp3`
- PNG covers: `/picturemusic/<filename>.png`

## Runtime uploads

The CDN project accepts authenticated browser uploads through `POST /api/upload`. The browser uses Vercel Blob client uploads, so large MP3 files are sent directly to Blob instead of passing through the Vercel Function body limit.

Required Vercel setup:

1. Create a **Private** Vercel Blob store and connect it to the Vercel project for this repository.
2. Enable the `BLOB_READ_WRITE_TOKEN` environment variable for the project connection.
3. Add `PINKORITY_UPLOAD_SECRET` as a Production environment variable. Use a long random secret. Never commit it to GitHub or place it in source code.
4. Redeploy after connecting the store and adding the secret.

Allowed uploads:

- `mp3/`: MP3 only, maximum 250 MB.
- `picturemusic/`: PNG only, maximum 20 MB.

The `/mp3/*` and `/picturemusic/*` routes are delivered through `api/media.js`, keeping stable URLs on `pinkori-cdn.vercel.app`. The upload endpoint checks the private upload secret before issuing a short-lived Blob client token.
