import { handlePostPageSubmissionUpload } from '../../../page-submissions/server/handlers';
import type { PageSubmissionEnv } from '../../../page-submissions/server/supabase';

type Env = PageSubmissionEnv;

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  if (context.request.method === 'POST') {
    return handlePostPageSubmissionUpload(context.request, context.env);
  }
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}