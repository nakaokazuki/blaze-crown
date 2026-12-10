export type PageSubmissionBlockKind =
  | 'h2'
  | 'h3'
  | 'paragraph'
  | 'image'
  | 'table'
  | 'characterDeck'
  | 'skillCards';

export type PageSubmissionTableRow = {
  id: string;
  cells: string[];
};

export type PageSubmissionFormationGrid = [
  [string | null, string | null, string | null],
  [string | null, string | null, string | null],
  [string | null, string | null, string | null],
];

export type PageSubmissionChipFormationSlot =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right'
  | null;

export type PageSubmissionSkillCardRef = {
  id: string;
  characterSlug: string;
  skillName: string;
};

export type PageSubmissionBlock = {
  id: string;
  kind: PageSubmissionBlockKind;
  text?: string;
  imageUrl?: string;
  imageAlt?: string;
  /** 列見出し（横） */
  tableHeaders?: string[];
  /** 各行のセル（列数と一致） */
  tableRows?: PageSubmissionTableRow[];
  /** 先頭列を行見出し（th）として表示（省略時 true） */
  tableFirstColumnIsRowHeader?: boolean;
  formation?: PageSubmissionFormationGrid;
  chipSlugs?: string[];
  /** 各チップの陣形マス（省略時は formation から推定） */
  chipFormationSlots?: PageSubmissionChipFormationSlot[];
  formationSideLabel?: string;
  skills?: PageSubmissionSkillCardRef[];
};

export type PageSubmissionDocument = {
  title: string;
  /** 一覧用サムネイル（必須） */
  thumbnailUrl?: string;
  thumbnailAlt?: string;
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

export type PageSubmissionCharacterLite = {
  slug: string;
  name: string;
  roleType?: string;
};

/** スキルカード選択用（Wiki 由来。skillName はユニーク想定） */
export type PageSubmissionSkillCatalogItem = {
  characterSlug: string;
  skillName: string;
};