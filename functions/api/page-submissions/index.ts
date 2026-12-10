import {
  handleGetPageSubmissions,
  handlePostPageSubmission,
} from '../../../page-submissions/server/handlers';
import type { PageSubmissionEnv } from '../../../page-submissions/server/supabase';

type Env = PageSubmissionEnv;

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  if (context.request.method === 'POST') {
    return handlePostPageSubmission(context.request, context.env);
  }
  if (context.request.method === 'GET') {
    return handleGetPageSubmissions(context.request, context.env);
  }
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}