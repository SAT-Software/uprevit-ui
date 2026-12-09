"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { useUploadFilesToS3 } from "@/hooks/s3-storage/useUploadFilesToS3";

export const SETTINGS_IMAGE_ACCEPT =
  "image/png,image/jpg,image/jpeg,image/gif,image/webp";
const SETTINGS_IMAGE_MAX_SIZE = 500 * 1024;

export function useSettingsImageUpload({
  label,
  onChange,
}: {
  label: string;
  onChange: (key: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: uploadFileToS3 } = useUploadFilesToS3();
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState("");
  const [sizeBytes, setSizeBytes] = useState<number | undefined>();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > SETTINGS_IMAGE_MAX_SIZE) {
      toast.error(`${label} must be under 500KB.`);
      return;
    }

    try {
      setUploading(true);
      setPreview(URL.createObjectURL(file));
      const result = await uploadFileToS3({ file });
      onChange(result.key);
      setSizeBytes(result.size);
    } catch (error) {
      console.error(`Failed to upload ${label.toLowerCase()}:`, error);
      setPreview("");
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setPreview("");
    setSizeBytes(undefined);
  };

  const remove = () => {
    onChange("");
    reset();
  };

  return {
    inputRef,
    uploading,
    preview,
    sizeBytes,
    handleFileChange,
    open: () => inputRef.current?.click(),
    remove,
    reset,
  };
}
