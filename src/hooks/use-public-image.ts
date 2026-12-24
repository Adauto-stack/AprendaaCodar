import { useEffect, useState } from "react";

export function usePublicImage(path: string, mimeType: string) {
  const [imageUrl, setImageUrl] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;

    async function loadImage() {
      const response = await fetch(path, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Failed to load image: ${response.status}`);
      }

      const image = await response.blob();
      objectUrl = URL.createObjectURL(new Blob([image], { type: mimeType }));
      setImageUrl(objectUrl);
    }

    loadImage().catch((error: unknown) => {
      if (!controller.signal.aborted) {
        console.error(`Failed to load public image "${path}"`, error);
      }
    });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, mimeType]);

  return imageUrl;
}
