export type LibraryCategory =
  "All" | "Biology" | "Mathematics" | "Literature" | "Study skills";

export type LibrarySubject = Exclude<LibraryCategory, "All">;

export type LibraryResource = {
  id: string;
  title: string;
  subject: LibrarySubject;
  format: "Study notes" | "Reading" | "Reference guide" | "Workbook";
  source: string;
  length: string;
  image: string;
  summary: string;
  progress?: number;
  progressLabel?: string;
};
