export type PageSubmissionBlockKind = 'h2' | 'h3' | 'paragraph' | 'image';

export type PageSubmissionBlock = {
  id: string;
  kind: PageSubmissionBlockKind;
  text?: string;
  imageUrl?: string;
  imageAlt?: string;
};

export type PageSubmissionDocument = {
  title: string;
  blocks: PageSubmissionBlock[];
};

export type PageSubmissionStatus = 'pending' | 'reviewed' | 'rejected';

export type PageSubmissionRow = {
  id: string;
  status: PageSubmissionStatus;
  submitter_name: string;
  submitter_email: string;
  document: PageSubmissionDocument;
  reviewer_note: string | null;
  created_at: string;
  updated_at: string;
};