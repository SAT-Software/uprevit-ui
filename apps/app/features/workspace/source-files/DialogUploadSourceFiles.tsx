"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useAuth } from "react-oidc-context";

import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Upload01Icon } from "@hugeicons/core-free-icons";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import UploadSourceFiles from "@/features/workspace/source-files/UploadSourceFiles";
import { useUploadSourceFiles } from "@/hooks/source-files/useUploadSourceFiles";
import { useUploadFilesToS3 } from "@/hooks/s3-storage/useUploadFilesToS3";
import { SourceFilesFolder } from "@/types/source-files";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { pluralize } from "@/utils/pluralize";

export default function DialogUploadSourceFiles({
  folder,
  currentFolder,
  folderId,
  trigger,
}: {
  folder: SourceFilesFolder;
  currentFolder: SourceFilesFolder;
  folderId: string;
  trigger?: ReactNode;
}) {
  const { canEdit } = useWorkspaceAccess();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { mutateAsync: uploadToBackend } = useUploadSourceFiles(folderId);
  const { mutateAsync: uploadFileToS3 } = useUploadFilesToS3();
  const auth = useAuth();
  const workspaceId = auth?.user?.profile?.workspaceId;

  const handleUploadClick = async () => {
    if (!selectedFiles.length) return;
    try {
      setIsUploading(true);
      for (const file of selectedFiles) {
        const s3UploadResult = await uploadFileToS3({
          file,
          contentType: file.type,
          uploadScope: "source-files",
        });

        await uploadToBackend({
          workspace_id: workspaceId as string,
          name: file.name,
          type: "file",
          key: s3UploadResult.key,
          sizeBytes: s3UploadResult.size,
          folderId: folder._id,
          parentId: currentFolder._id,
        });
      }

      setIsDialogOpen(false);
      setSelectedFiles([]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  function handleOpenChange(nextOpen: boolean) {
    setIsDialogOpen(nextOpen);
    if (!nextOpen) {
      setSelectedFiles([]);
    }
  }

  if (!canEdit) return null;

  const uploadLabel =
    selectedFiles.length > 0
      ? `Upload ${pluralize(selectedFiles.length, "file")}`
      : "Upload files";

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="default" className={PRIMARY_CTA_CLASS}>
            <Icon icon={Upload01Icon} size={15} strokeWidth={2} />
            Upload files
          </Button>
        )}
      </DialogTrigger>
      <AppDialogContent
        title="Upload source files"
        description={
          folder?.name
            ? `Add files to ${folder.name}. Drag and drop or click to browse.`
            : "Add files to this folder. Drag and drop or click to browse."
        }
        variant="form"
        size="xl"
        primaryAction={{
          label: uploadLabel,
          loadingLabel: "Uploading…",
          onClick: handleUploadClick,
          loading: isUploading,
          disabled: !selectedFiles.length || isUploading,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isUploading,
        }}
      >
        <div className="px-[22px] pt-[18px] pb-5">
          <UploadSourceFiles
            onSelectionChange={setSelectedFiles}
            accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.xls,.xlsx,.doc,.docx,.ppt,.pptx,.psd,.ai"
          />
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
