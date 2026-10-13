export interface PresignedUpload {
  uploadUrl: string
  method: "PUT"
  headers: Record<string, string>
}

/**
 * Step 2 of the upload flow: send the bytes straight to object storage with the presigned URL.
 * No cookies and no API headers: the URL itself is the credential and is bound to type and size.
 */
export async function putToStorage(file: File, presigned: PresignedUpload): Promise<void> {
  const res = await fetch(presigned.uploadUrl, { method: presigned.method, headers: presigned.headers, body: file })
  if (!res.ok) throw new Error(`Storage rejected the upload (${res.status})`)
}
