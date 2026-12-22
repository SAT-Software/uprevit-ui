export async function imageContentType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (header.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (header.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (header.startsWith("GIF87a") || header.startsWith("GIF89a")) {
    return "image/gif";
  }
  if (header.startsWith("RIFF") && header.slice(8) === "WEBP") {
    return "image/webp";
  }
  throw new Error(
    `${file.name} is not a supported image. Choose a PNG, JPEG, WebP or GIF file.`,
  );
}
