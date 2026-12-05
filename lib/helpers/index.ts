import cloudinary from "../cloudinary";

/**
 * Inserts Cloudinary transforms (format, quality, optional width) into a secure_url.
 */
function optimizeUrl(url: string, width?: number): string {
  const transforms = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto";
  return url.replace("/upload/", `/upload/${transforms}/`);
}

export interface GalleryImage {
  /** Cloudinary public_id (unique key) */
  id: string;
  /** HTTPS URL — optimized for lightbox / full view (w_1920) */
  url: string;
  /** HTTPS URL — smaller thumbnail for grid cards (w_800) */
  thumbnailUrl: string;
  /** Alt text from Cloudinary context or fallback */
  alt: string;
  /** Original image width in pixels */
  width: number;
  /** Original image height in pixels */
  height: number;
  /** One-line caption (e.g. species · park · year) from Cloudinary context, if authored */
  caption: string | null;
}

/**
 * For images to be displayed in the website they need to be uploaded in the "wildlife" folder on Cloudinary
 * @param limit
 * @returns
 */
export async function listImages(limit?: number): Promise<GalleryImage[]> {
  const expression = "folder=wildlife";
  const pageSize = 500;

  const resources: any[] = [];
  let nextCursor: string | undefined;

  do {
    const remaining = limit ? limit - resources.length : pageSize;
    const batchSize = Math.min(pageSize, remaining);

    let searchQuery = cloudinary.search
      .expression(expression)
      .with_field("context")
      .max_results(batchSize);

    if (nextCursor) {
      searchQuery = searchQuery.next_cursor(nextCursor);
    }

    const result = await searchQuery.execute();
    resources.push(...result.resources);
    nextCursor = result.next_cursor;
  } while (nextCursor && (!limit || resources.length < limit));

  return resources.map((r) => ({
    id: r.public_id,
    url: optimizeUrl(r.secure_url, 1920),
    thumbnailUrl: optimizeUrl(r.secure_url, 800),
    alt: r.context?.custom?.alt ?? r.context?.custom?.caption ?? "Wildlife photograph",
    caption: r.context?.custom?.caption ?? null,
    width: r.width,
    height: r.height,
  }));
}

