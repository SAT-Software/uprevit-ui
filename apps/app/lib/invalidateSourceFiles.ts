import type { QueryClient } from "@tanstack/react-query";

const SOURCE_FILE_QUERY_KEYS = [
  "deleted-source-files",
  "source-files-folder",
  "source-files-folders",
  "source-files-folders-infinite",
  "current-source-files-folder",
  "bookmarked-source-files-folders",
  "audit-logs",
  "audit-logs-infinite",
];

export function invalidateSourceFiles(queryClient: QueryClient) {
  for (const key of SOURCE_FILE_QUERY_KEYS) {
    void queryClient.invalidateQueries({ queryKey: [key] });
  }
}
