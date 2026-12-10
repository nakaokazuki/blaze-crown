import { z } from 'zod';

const blockKind = z.enum(['h2', 'h3', 'paragraph', 'image']);

const blockSchema = z
  .object({
    id: z.string().min(1).max(64),
    kind: blockKind,
    text: z.string().max(5000).optional(),
    imageUrl: z.string().url().max(2000).optional(),
    imageAlt: z.string().max(200).optional(),
  })
  .superRefine((b, ctx) => {
    if (b.kind === 'image') {
      if (!b.imageUrl?.trim()) {
        ctx.addIssue({ code: 'custom', message: 'image requires imageUrl', path: ['imageUrl'] });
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