import { AnnotationState, Renderer } from "@markerjs/markerjs3";
import { useEffect, useRef } from "react";

type Props = {
  targetImage: string;
  annotation: AnnotationState;
  filename?: string;
  mode?: "download" | "upload";
  onComplete?: () => void;
  onRendered?: (dataUrl: string) => void;
  onError?: (error: Error) => void;
};

const Render = ({
  targetImage,
  annotation,
  filename = "label-tag.png",
  mode = "upload",
  onComplete,
  onRendered,
  onError,
}: Props) => {
  const onCompleteRef = useRef(onComplete);
  const onRenderedRef = useRef(onRendered);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onRenderedRef.current = onRendered;
    onErrorRef.current = onError;
  }, [onComplete, onRendered, onError]);

  useEffect(() => {
    let cancelled = false;
    const targetImg = document.createElement("img");
    targetImg.crossOrigin = "anonymous";

    targetImg.onload = async () => {
      try {
        const renderer = new Renderer();
        renderer.targetImage = targetImg;

        const dataUrl = await renderer.rasterize(annotation);
        if (cancelled) return;

        if (!dataUrl) {
          throw new Error("Failed to render annotated image");
        }

        if (mode === "download") {
          const link = document.createElement("a");
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (mode === "upload" && onRenderedRef.current) {
          onRenderedRef.current(dataUrl);
        }
      } catch (error) {
        if (!cancelled) {
          onErrorRef.current?.(
            error instanceof Error
              ? error
              : new Error("Failed to render annotated image"),
          );
        }
      } finally {
        if (!cancelled) {
          onCompleteRef.current?.();
        }
      }
    };

    targetImg.onerror = () => {
      if (cancelled) return;
      onErrorRef.current?.(new Error("Failed to load image for rendering"));
      onCompleteRef.current?.();
    };

    targetImg.src = targetImage;

    return () => {
      cancelled = true;
      targetImg.onload = null;
      targetImg.onerror = null;
    };
  }, [targetImage, annotation, filename, mode]);

  return null;
};

export default Render;
