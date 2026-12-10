import { requireEventAdmin } from '../../functions/lib/eventsShared';
import {
  PAGE_SUBMISSION_IMAGE_MAX_BYTES,
  PAGE_SUBMISSION_MEDIA_BUCKET,
  PAGE_SUBMISSION_UPLOADS_PER_HOUR,
} from '../shared/storage';
import {
  pageSubmissionCreateSchema,
  pageSubmissionPatchSchema,
} from '../shared/validate';
import { json } from './http';
import { hashIp, RATE_LIMIT_MS } from './rateLimit';
import { serviceClient, type PageSubmissionEnv } from './supabase';
import { verifyTurnstile } from './turnstile';

export async function handlePostPageSubmission(
  request: Request,
  env: PageSubmissionEnv,
): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }

  const parsed = pageSubmissionCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return json({ error: '入力内容を確認してください', details: parsed.error.flatten() }, 400);
  }

  const { submitter_name, submitter_email, document, turnstile_token } = parsed.data;
  const ip = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';
  const secret = env.TURNSTILE_SECRET_KEY;

  if (secret) {
    if (!turnstile_token || turnstile_token === 'dev-bypass') {
      return json({ error: '認証（Turnstile）が必要です' }, 400);
    }
    const ok = await verifyTurnstile(turnstile_token, secret, ip);
    if (!ok) return json({ error: '認証に失敗しました' }, 403);
  }

  const supabase = serviceClient(env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const ipHash = await hashIp(ip);
  const since = new Date(Date.now() - RATE_LIMIT_MS).toISOString();
  const { data: recent, error: rateError } = await supabase
    .from('page_submissions')
    .select('id')
    .eq('ip_hash', ipHash)
    .gte('created_at', since)
    .limit(1);

  if (rateError) return json({ error: rateError.message }, 500);
  if (recent?.length) {
    return json({ error: '1分以内に再度送信できません。しばらく待ってからお試しください。' }, 429);
  }

  const { data, error: insertError } = await supabase
    .from('page_submissions')
    .insert({
      submitter_name,
      submitter_email,
      document,
      ip_hash: ipHash,
      status: 'pending',
    })
    .select('id')
    .single();

  if (insertError) return json({ error: insertError.message }, 500);

  return json({ ok: true, id: data.id, message: '提出しました。運営が内容を確認します。' });
}

export async function handleGetPageSubmissions(
  request: Request,
  env: PageSubmissionEnv,
): Promise<Response> {
  const auth = await requireEventAdmin(request, env);
  if ('error' in auth) return auth.error;

  const supabase = serviceClient(env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const url = new URL(request.url);
  const status = url.searchParams.get('status');

  let query = supabase
    .from('page_submissions')
    .select(
      'id, status, submitter_name, submitter_email, document, reviewer_note, created_at, updated_at',
    )
    .order('created_at', { ascending: false })
    .limit(200);

  if (status === 'pending' || status === 'reviewed' || status === 'rejected') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) return json({ error: error.message }, 500);

  return json({ submissions: data ?? [] });
}

export async function handleGetPageSubmissionById(
  request: Request,
  env: PageSubmissionEnv,
  id: string,
): Promise<Response> {
  const auth = await requireEventAdmin(request, env);
  if ('error' in auth) return auth.error;

  const supabase = serviceClient(env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const { data, error } = await supabase
    .from('page_submissions')
    .select(
      'id, status, submitter_name, submitter_email, document, reviewer_note, created_at, updated_at',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) return json({ error: error.message }, 500);
  if (!data) return json({ error: 'not found' }, 404);

  return json({ submission: data });
}

export async function handlePatchPageSubmission(
  request: Request,
  env: PageSubmissionEnv,
  id: string,
): Promise<Response> {
  const auth = await requireEventAdmin(request, env);
  if ('error' in auth) return auth.error;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }

  const parsed = pageSubmissionPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return json({ error: 'invalid payload' }, 400);
  }

  const supabase = serviceClient(env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.reviewer_note !== undefined) patch.reviewer_note = parsed.data.reviewer_note;

  const { data, error } = await supabase
    .from('page_submissions')
    .update(patch)
    .eq('id', id)
    .select(
      'id, status, submitter_name, submitter_email, document, reviewer_note, created_at, updated_at',
    )
    .maybeSingle();

  if (error) return json({ error: error.message }, 500);
  if (!data) return json({ error: 'not found' }, 404);

  return json({ ok: true, submission: data });
}

export async function handlePostPageSubmissionUpload(
  request: Request,
  env: PageSubmissionEnv,
): Promise<Response> {
  const supabase = serviceClient(env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const form = await contextFormData(request);
  if (!form) return json({ error: 'invalid form' }, 400);

  const file = form.get('image');
  const turnstile_token = form.get('turnstile_token')?.toString();
  const ip = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';
  const secret = env.TURNSTILE_SECRET_KEY;

  if (secret) {
    if (!turnstile_token || turnstile_token === 'dev-bypass') {
      return json({ error: '認証（Turnstile）が必要です' }, 400);
    }
    const ok = await verifyTurnstile(turnstile_token, secret, ip);
    if (!ok) return json({ error: '認証に失敗しました' }, 403);
  }

  if (!(file instanceof File)) return json({ error: '画像ファイルを選択してください' }, 400);
  if (!file.type.startsWith('image/')) return json({ error: '画像ファイルのみアップロードできます' }, 400);
  if (file.size > PAGE_SUBMISSION_IMAGE_MAX_BYTES) {
    return json({ error: '5MB以下の画像にしてください' }, 400);
  }

  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowed.has(file.type)) {
    return json({ error: 'JPEG / PNG / WebP のみ対応しています' }, 400);
  }

  const ipHash = await hashIp(ip);
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const { count, error: countError } = await supabase
    .from('page_submission_uploads')
    .select('*', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', hourAgo);

  if (countError) return json({ error: countError.message }, 500);
  if ((count ?? 0) >= PAGE_SUBMISSION_UPLOADS_PER_HOUR) {
    return json({ error: '1時間あたりのアップロード上限に達しました。しばらく待ってからお試しください。' }, 429);
  }

  const buf = await file.arrayBuffer();
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const day = new Date().toISOString().slice(0, 10);
  const storagePath = `${day}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PAGE_SUBMISSION_MEDIA_BUCKET)
    .upload(storagePath, buf, { contentType: file.type, upsert: false });

  if (uploadError) return json({ error: uploadError.message }, 500);

  const { error: logError } = await supabase.from('page_submission_uploads').insert({
    storage_path: storagePath,
    ip_hash: ipHash,
  });

  if (logError) {
    await supabase.storage.from(PAGE_SUBMISSION_MEDIA_BUCKET).remove([storagePath]);
    return json({ error: logError.message }, 500);
  }

  const { data: publicData } = supabase.storage.from(PAGE_SUBMISSION_MEDIA_BUCKET).getPublicUrl(storagePath);

  return json({
    ok: true,
    url: publicData.publicUrl,
    storage_path: storagePath,
  });
}

async function contextFormData(request: Request): Promise<FormData | null> {
  try {
    return await request.formData();
  } catch {
    return null;
  }
}