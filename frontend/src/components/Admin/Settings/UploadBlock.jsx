import React, { useRef, useState, useEffect } from "react";
import { FiUpload, FiCheck } from "react-icons/fi";
import { StoreLogoMark, FaviconMark } from "./SettingsShared";

export default function UploadBlock({ type, preview, fileName, onUpload }) {
  const inputRef = useRef(null);
  const favicon = type === "Favicon";
  const [imgError, setImgError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [preview]);

  const receiveFile = (file) => {
    if (file) {
      setImgError(false);
      onUpload(file);
    }
  };

  const defaultUrl = favicon ? "/favicon.svg" : "/store-logo.svg";
  const activeSrc = preview || defaultUrl;
  const specText = favicon ? "32×32px • PNG, ICO" : "512×512px • PNG, SVG";

  return (
    <div
      className={`border rounded-xl p-3.5 sm:p-4 bg-white transition-all flex flex-col justify-between ${
        isDragging
          ? "border-[#34745F] bg-[#34745F]/[0.04] ring-2 ring-[#34745F]/20"
          : "border-[#E8EFEA] hover:border-[#C8D7CF] hover:shadow-2xs"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        receiveFile(e.dataTransfer.files?.[0]);
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[#171B1B] text-sm font-bold tracking-[-0.005em]">
          {type}
        </span>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F4F6F5] text-[#555C5B]">
          {specText}
        </span>
      </div>

      {/* Main Content: Preview & Action Centered */}
      <div className="flex items-center justify-center gap-4 sm:gap-5 my-auto py-2">
        <div className="w-[68px] h-[68px] shrink-0 border border-[#DDE9E4] rounded-xl bg-[#F8F9FB] grid place-items-center overflow-hidden p-1.5 shadow-2xs">
          {activeSrc && !imgError ? (
            <img
              src={activeSrc}
              alt={`${type} preview`}
              className="w-full h-full object-contain rounded-lg"
              onError={() => setImgError(true)}
            />
          ) : favicon ? (
            <FaviconMark size={36} />
          ) : (
            <StoreLogoMark size={58} />
          )}
        </div>

        <div className="flex flex-col items-start justify-center">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="h-[34px] px-3.5 border border-[#DDE9E4] rounded-lg bg-white text-[#123B3A] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all hover:bg-[#123B3A] hover:text-white hover:border-[#123B3A] shadow-2xs active:scale-95"
          >
            <FiUpload className="text-[13px]" /> Upload {type}
          </button>
          <span className="block mt-1 text-[#707776] text-[11.5px] font-medium whitespace-nowrap">
            or drag & drop image here
          </span>
          {fileName && (
            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6A4F] bg-[#E8F5E9] px-2 py-0.5 rounded-md truncate max-w-[200px]">
              <FiCheck className="shrink-0" />
              <span className="truncate" title={fileName}>{fileName}</span>
            </div>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        hidden
        accept={favicon ? ".png,.ico,.svg,image/png,image/x-icon,image/svg+xml" : ".png,.jpg,.jpeg,.svg,image/*"}
        onChange={(e) => receiveFile(e.target.files?.[0])}
      />
    </div>
  );
}
