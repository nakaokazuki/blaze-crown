import { fetchTournamentPayload } from '../../../lib/tournamentSerialize';
import {
  adminClient,
  json,
  loadTournamentBySlug,
  requireCreator,
  requireLogin,
  type TournamentEnv,
} from '../../../lib/tournamentsShared';

export async function onRequestPost(context: {
  request: Request;
  env: TournamentEnv;
  params: { slug: string };
}) {
  const auth = await requireLogin(context.request, context.env);
  if ('error' in auth) return auth.error;

  const supabase = adminClient(context.env);
  if (!supabase) return json({ error: 'server not configured' }, 503);

  const loaded = await loadTournamentBySlug(supabase, context.params.slug);
  if ('error' in loaded) return loaded.error;
  const forbidden = requireCreator(loaded.tournament, auth.user.id);
  if (forbidden) return forbidden.error;

  if (loaded.tournament.status !== 'draft') {
    return json({ error: '確定後は画像を変更できません' }, 400);
  }

  const form = await context.request.formData();
  const file = form.get('image');
  if (!(file instanceof File)) {
    return json({ error: 'image フィールドにファイルを指定してください' }, 400);
  }
  if (file.size > 2 * 1024 * 1024) {
    return json({ error: '画像は2MB以内です' }, 400);
  }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return json({ error: 'JPEG / PNG / WebP のみ対応しています' }, 400);
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${context.params.slug}/${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();

  const { error: upErr } = await supabase.storage.from('tournament-images').upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (upErr) return json({ error: upErr.message }, 500);

  const { error: dbErr } = await supabase
    .from('tournaments')
    .update({ image_path: path, updated_at: new Date().toISOString() })
    .eq('id', loaded.tournament.id);

  if (dbErr) return json({ error: dbErr.message }, 500);

  const result = await fetchTournamentPayload(supabase, context.env, context.params.slug, auth.user.id);
  if ('error' in result) return json({ error: result.error }, 500);
  return json(result.payload);
}