/** Where the site serves an archived file, by its archive key. */
export function fileUrl(key: string) {
  return `/archive/file/${key.split("/").map(encodeURIComponent).join("/")}`;
}
