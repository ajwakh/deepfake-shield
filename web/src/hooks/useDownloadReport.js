// web/src/hooks/useDownloadReport.js
// Custom hook: download a scan's PDF report.
//
// The report is a protected route, so a plain link would not send the user's token.
// Instead api.js fetches it with the token and returns the PDF as a blob
// (response.blob()), and here it is saved through a temporary object URL.
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";

export default function useDownloadReport() {
  return useMutation({
    mutationFn: async (scanId) => {
      const pdf = await api.downloadReport(scanId);
      const url = URL.createObjectURL(pdf);

      const link = document.createElement("a");
      link.href = url;
      link.download = `deepfake-shield-report-${scanId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000); // free the memory afterwards
    },
  });
}
