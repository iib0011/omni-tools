export type ImageSize = { width: number; height: number };

export type CropBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** Aspect ratio (width / height) of the source image, when it is known. */
export function imageAspectRatio(image: ImageSize | null): number | undefined {
  if (!image || image.width <= 0 || image.height <= 0) return undefined;
  return image.width / image.height;
}

/** Width that keeps the requested aspect ratio for a given height. */
export function widthForHeight(height: number, aspect: number): number {
  if (
    !Number.isFinite(height) ||
    height <= 0 ||
    !Number.isFinite(aspect) ||
    aspect <= 0
  ) {
    return 1;
  }
  return Math.max(1, Math.round(height * aspect));
}

/** Height that keeps the requested aspect ratio for a given width. */
export function heightForWidth(width: number, aspect: number): number {
  if (
    !Number.isFinite(width) ||
    width <= 0 ||
    !Number.isFinite(aspect) ||
    aspect <= 0
  ) {
    return 1;
  }
  return Math.max(1, Math.round(width / aspect));
}

/**
 * Keep a crop box inside the image, maintaining the aspect ratio. The width is
 * kept and the height is derived from it, so the crop stays proportional to the
 * source image.
 */
export function fitCropToImage(
  crop: CropBox,
  aspect: number,
  image: ImageSize
): CropBox {
  const maxWidth = Math.max(1, image.width);
  const maxHeight = Math.max(1, image.height);

  let width = Math.max(1, Math.round(crop.width));
  let height = heightForWidth(width, aspect);

  if (height > maxHeight) {
    height = maxHeight;
    width = widthForHeight(height, aspect);
  }
  if (width > maxWidth) {
    width = maxWidth;
    height = heightForWidth(width, aspect);
  }

  width = Math.max(1, Math.min(width, maxWidth));
  height = Math.max(1, Math.min(height, maxHeight));

  const x = Math.min(
    Math.max(0, Math.round(crop.x)),
    Math.max(0, image.width - width)
  );
  const y = Math.min(
    Math.max(0, Math.round(crop.y)),
    Math.max(0, image.height - height)
  );

  return { x, y, width, height };
}

/**
 * Recompute a crop size when one of its dimensions is edited and the aspect
 * ratio is locked.
 */
export function cropSizeForWidth(
  width: number,
  aspect: number
): { width: number; height: number } {
  return { width, height: heightForWidth(width, aspect) };
}

export function cropSizeForHeight(
  height: number,
  aspect: number
): { width: number; height: number } {
  return { width: widthForHeight(height, aspect), height };
}
