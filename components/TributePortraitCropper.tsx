"use client";

import { PointerEvent as ReactPointerEvent, SyntheticEvent, useEffect, useMemo, useRef, useState } from "react";

interface TributePortraitCropperProps {
  file: File;
  onCancel: () => void;
  onConfirm: (portrait: string) => void;
}

interface ImageDimensions {
  width: number;
  height: number;
}

interface DragOrigin {
  pointerId: number;
  clientX: number;
  clientY: number;
  offsetX: number;
  offsetY: number;
}

const OUTPUT_SIZE = 640;

export default function TributePortraitCropper({ file, onCancel, onConfirm }: TributePortraitCropperProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragOriginRef = useRef<DragOrigin | null>(null);
  const [imageDimensions, setImageDimensions] = useState<ImageDimensions>({ width: 0, height: 0 });
  const [stageSize, setStageSize] = useState(320);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");

  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => () => URL.revokeObjectURL(imageUrl), [imageUrl]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      const width = stage.getBoundingClientRect().width;
      if (width > 0) setStageSize(width);
    };

    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(stage);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const baseScale = imageDimensions.width > 0 && imageDimensions.height > 0
    ? Math.max(stageSize / imageDimensions.width, stageSize / imageDimensions.height)
    : 0;
  const scale = baseScale * zoom;
  const renderedWidth = imageDimensions.width * scale;
  const renderedHeight = imageDimensions.height * scale;
  const imageLeft = (stageSize - renderedWidth) / 2 + offset.x;
  const imageTop = (stageSize - renderedHeight) / 2 + offset.y;

  function clampOffset(value: number, renderedLength: number) {
    const limit = Math.max(0, (renderedLength - stageSize) / 2);
    return Math.max(-limit, Math.min(limit, value));
  }

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    setImageDimensions({
      width: event.currentTarget.naturalWidth,
      height: event.currentTarget.naturalHeight
    });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError("");
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!imageDimensions.width) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) return;

    setOffset({
      x: clampOffset(origin.offsetX + event.clientX - origin.clientX, renderedWidth),
      y: clampOffset(origin.offsetY + event.clientY - origin.clientY, renderedHeight)
    });
  }

  function stopDragging(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragOriginRef.current?.pointerId !== event.pointerId) return;
    dragOriginRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function changeZoom(nextZoom: number) {
    setZoom(nextZoom);
    const nextScale = baseScale * nextZoom;
    setOffset((current) => ({
      x: clampOffset(current.x, imageDimensions.width * nextScale),
      y: clampOffset(current.y, imageDimensions.height * nextScale)
    }));
  }

  function confirmCrop() {
    const image = imageRef.current;
    if (!image || !imageDimensions.width || !imageDimensions.height || !stageSize) {
      setError("Cette image n’est pas encore prête. Réessaie dans un instant.");
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Le recadrage n’est pas disponible sur cet appareil.");

      const outputScale = OUTPUT_SIZE / stageSize;
      context.fillStyle = "#101722";
      context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(
        image,
        imageLeft * outputScale,
        imageTop * outputScale,
        renderedWidth * outputScale,
        renderedHeight * outputScale
      );

      onConfirm(canvas.toDataURL("image/jpeg", 0.84));
    } catch (cropError) {
      setError(cropError instanceof Error ? cropError.message : "Impossible de recadrer cette image.");
    }
  }

  function resetCrop() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  return (
    <div className="tribute-cropper-backdrop">
      <section className="tribute-cropper-panel" role="dialog" aria-modal="true" aria-labelledby="tribute-cropper-title">
        <header className="tribute-cropper-header">
          <div>
            <span className="tribute-cropper-kicker">IDENTITÉ DU TRIBUT · FORMAT OFFICIEL</span>
            <h2 id="tribute-cropper-title">Recadrer le portrait</h2>
          </div>
          <span className="tribute-cropper-ratio">1:1</span>
        </header>

        <p className="tribute-cropper-help">Déplace l’image dans le cadre carré pour choisir la zone à conserver. Tu peux aussi ajuster le zoom.</p>

        <div
          className="tribute-cropper-stage"
          ref={stageRef}
          role="group"
          aria-label="Zone de recadrage carrée. Fais glisser l’image pour ajuster le cadrage."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
        >
          <img
            ref={imageRef}
            src={imageUrl}
            alt="Aperçu du portrait à recadrer"
            draggable={false}
            onLoad={handleImageLoad}
            onError={() => setError("Cette image ne peut pas être ouverte. Choisis un autre fichier.")}
            style={{
              width: renderedWidth || "auto",
              height: renderedHeight || "auto",
              left: imageLeft,
              top: imageTop
            }}
          />
          <span className="tribute-cropper-frame" aria-hidden="true" />
          {!imageDimensions.width && <span className="tribute-cropper-loading">CHARGEMENT DE L’IMAGE…</span>}
        </div>

        <div className="tribute-cropper-controls">
          <label htmlFor="tribute-portrait-zoom">
            <span>ZOOM</span>
            <strong>{Math.round(zoom * 100)} %</strong>
          </label>
          <input
            id="tribute-portrait-zoom"
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(event) => changeZoom(Number(event.target.value))}
            disabled={!imageDimensions.width}
          />
          <div className="tribute-cropper-control-foot">
            <span>FAIRE GLISSER POUR RECADRER</span>
            <button type="button" onClick={resetCrop} disabled={!imageDimensions.width}>Réinitialiser</button>
          </div>
        </div>

        {error && <p className="tribute-cropper-error" role="alert">{error}</p>}

        <div className="tribute-cropper-footer">
          <button type="button" className="tribute-cropper-cancel" onClick={onCancel}>Annuler</button>
          <button type="button" className="tribute-cropper-confirm" onClick={confirmCrop} disabled={!imageDimensions.width}>Valider le portrait carré</button>
        </div>
        <p className="tribute-cropper-output">ENREGISTREMENT · JPEG · 640 × 640 PX</p>
      </section>
    </div>
  );
}
