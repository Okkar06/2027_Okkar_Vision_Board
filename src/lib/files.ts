import { today } from "./dates";

export function downloadFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Safari needs the URL to outlive the click.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function exportBoard(contents: string, profileId: string) {
  downloadFile(
    new Blob([contents], { type: "application/json" }),
    `vision-board-2027-${profileId}-${today()}.json`,
  );
}
