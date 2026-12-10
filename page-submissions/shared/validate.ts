import { z } from 'zod';
import { normalizeTableBlock } from './normalizeTable';
import type { PageSubmissionBlock } from './types';

const blockKind = z.enum(['h2', 'h3', 'paragraph', 'image', 'table', 'characterDeck', 'skillCards']);

const formationCell = z.union([z.string().max(64), z.null()]);

const formationSchema = z.tuple([
  z.tuple([formationCell, formationCell, formationCell]),
  z.tuple([formationCell, formationCell, formationCell]),
  z.tuple([formationCell, formationCell, formationCell]),
]);

const skillRefSchema = z.object({
  id: z.string().min(1).max(64),
  characterSlug: z.string().trim().min(1).max(64),
  skillName: z.string().trim().min(1).max(80),
});

const tableRowSchema = z.object({
  id: z.string().min(1).max(64),
  cells: z.array(z.string().max(500)).min(1).max(12),
});

const blockSchema = z
  .object({
    id: z.string().min(1).max(64),
    kind: blockKind,
    text: z.string().max(5000).optional(),
    imageUrl: z.string().url().max(2000).optional(),
    imageAlt: z.string().max(200).optional(),
    tableHeaders: z.array(z.string().max(80)).min(1).max(12).optional(),
    tableRows: z.array(tableRowSchema).max(30).optional(),
    tableFirstColumnIsRowHeader: z.boolean().optional(),
    formation: formationSchema.optional(),
    chipSlugs: z.array(z.string().max(64)).max(12).optional(),
    chipFormationSlots: z
      .array(
        z.union([
          z.enum([
            'top-left',
            'top',
            'top-right',
            'left',
            'center',
            'right',
            'bottom-left',
            'bottom',
            'bottom-right',
          ]),
          z.null(),
        ]),
      )
      .max(12)
      .optional(),
    formationSideLabel: z.string().max(40).optional(),
    skills: z.array(skillRefSchema).max(3).optional(),
  })
  .superRefine((b, ctx) => {
    if (b.kind === 'image') {
      if (!b.imageUrl?.trim()) {
        ctx.addIssue({ code: 'custom', message: 'image requires imageUrl', path: ['imageUrl'] });
      }
      return;
    }
    if (b.kind === 'table') {
      const { headers, rows } = normalizeTableBlock(b as PageSubmissionBlock);
      if (headers.length === 0 || rows.length === 0) {
        ctx.addIssue({ code: 'custom', message: 'table requires rows', path: ['tableRows'] });
        return;
      }
      const mismatch = rows.some((r) => r.cells.length !== headers.length);
      if (mismatch) {
        ctx.addIssue({ code: 'custom', message: 'table column mismatch', path: ['tableRows'] });
        return;
      }
      const hasContent =
        headers.some((h) => h.trim()) ||
        rows.some((r) => r.cells.some((c) => c.trim()));
      if (!hasContent) {
        ctx.addIssue({ code: 'custom', message: 'table content required', path: ['tableRows'] });
      }
      return;
    }
    if (b.kind === 'characterDeck') {
      if (!b.formation) {
        ctx.addIssue({ code: 'custom', message: 'formation required', path: ['formation'] });
        return;
      }
      const chips = b.chipSlugs ?? [];
      const inGrid = b.formation.flat().some((s) => s != null && String(s).trim());
      if (!inGrid && chips.length === 0) {
        ctx.addIssue({ code: 'custom', message: 'deck requires placement', path: ['formation'] });
      }
      if (chips.length === 0) {
        ctx.addIssue({ code: 'custom', message: 'chipSlugs required', path: ['chipSlugs'] });
      }
      return;
    }
    if (b.kind === 'skillCards') {
      if (!b.skills?.length) {
        ctx.addIssue({ code: 'custom', message: 'skills required', path: ['skills'] });
      }
      return;
    }
    if (!b.text?.trim()) {
      ctx.addIssue({ code: 'custom', message: 'text required', path: ['text'] });
    }
    if ((b.kind === 'h2' || b.kind === 'h3') && (b.text?.length ?? 0) > 200) {
      ctx.addIssue({ code: 'custom', message: 'heading too long', path: ['text'] });
    }
    if (b.kind === 'paragraph' && (b.text?.length ?? 0) > 5000) {
      ctx.addIssue({ code: 'custom', message: 'paragraph too long', path: ['text'] });
    }
  });

export const pageSubmissionDocumentSchema = z.object({
  title: z.string().trim().min(1).max(120),
  thumbnailUrl: z.string().url().max(2000),
  thumbnailAlt: z.string().max(200).optional(),
  blocks: z.array(blockSchema).min(1).max(40),
});

export const pageSubmissionCreateSchema = z.object({
  submitter_name: z.string().trim().min(1).max(64),
  submitter_email: z.string().trim().email().max(254),
  document: pageSubmissionDocumentSchema,
  turnstile_token: z.string().optional(),
});

export const pageSubmissionPatchSchema = z.object({
  status: z.enum(['pending', 'reviewed', 'rejected']).optional(),
  reviewer_note: z.string().max(2000).optional().nullable(),
});

export type PageSubmissionCreateInput = z.infer<typeof pageSubmissionCreateSchema>;
export type PageSubmissionPatchInput = z.infer<typeof pageSubmissionPatchSchema>;