import {
  handleGetPageSubmissionById,
  handlePatchPageSubmission,
} from '../../../page-submissions/server/handlers';
import type { PageSubmissionEnv } from '../../../page-submissions/server/supabase';

type Env = PageSubmissionEnv;

export async function onRequest(context: {
  request: Request;
  env: Env;
  params: { id?: string };
}): Promise<Response> {
  const id = context.params.id?.trim();
  if (!id) {
    return Response.json({ error: 'id required' }, { status: 400 });
  }

  if (context.request.method === 'GET') {
    return handleGetPageSubmissionById(context.request, context.env, id);
  }
  if (context.request.method === 'PATCH') {
    return handlePatchPageSubmission(context.request, context.env, id);
  }
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}