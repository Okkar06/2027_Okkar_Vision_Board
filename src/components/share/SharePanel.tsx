import { toBlob } from "html-to-image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { downloadFile } from "../../lib/files";
import { useBoard } from "../BoardContext";
import { Poster, POSTER_WIDTH } from "./Poster";

const FILE_NAME = "my-2027-vision-board.png";

/** Draws the poster off screen, then offers the picture to share or save. */
export default function SharePanel() {
  const { categories, profile } = useBoard();
  const poster = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let url = "";
    async function draw() {
      await document.fonts.ready;
      const node = poster.current;
      if (!node) return;
      const options = { width: POSTER_WIDTH, pixelRatio: 1 };
      // Safari leaves out web fonts on the first pass, so draw it twice.
      await toBlob(node, options);
      const blob = await toBlob(node, options);
      if (!blob) throw new Error("No image");
      if (cancelled) return;
      url = URL.createObjectURL(blob);
      setImage({
        file: new File([blob], FILE_NAME, { type: "image/png" }),
        url,
      });
    }
    draw().catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [attempt]);

  if (failed) {
    return (
      <div role="alert">
        <p className="mb-2 text-sm text-alert">
          The image couldn’t be made on this device.
        </p>
        <button
          type="button"
          className="btn w-full"
          onClick={() => {
            setFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!image) {
    return (
      <>
        <p
          ref={(node) => node?.focus()}
          tabIndex={-1}
          role="status"
          className="py-3 text-center outline-none"
        >
          Drawing your board…
        </p>
        {createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 -z-10 h-0 w-0 overflow-hidden"
          >
            <div ref={poster}>
              <Poster categories={categories} name={profile.name} />
            </div>
          </div>,
          document.body,
        )}
      </>
    );
  }

  const canShare = navigator.canShare?.({ files: [image.file] }) ?? false;
  return (
    <div className="space-y-2">
      <p
        ref={(node) => node?.focus()}
        tabIndex={-1}
        role="status"
        className="sr-only"
      >
        Your image is ready.
      </p>
      <img
        src={image.url}
        alt="Preview of your vision board"
        className="card mx-auto max-h-72 w-auto"
      />
      <div className="flex gap-2">
        {canShare && (
          <button
            type="button"
            className="btn btn-main flex-1"
            onClick={() => {
              // Closing the share sheet rejects. That isn't an error.
              navigator.share({ files: [image.file] }).catch(() => undefined);
            }}
          >
            Share
          </button>
        )}
        <button
          type="button"
          className="btn flex-1"
          onClick={() => downloadFile(image.file, FILE_NAME)}
        >
          Save PNG
        </button>
      </div>
    </div>
  );
}
