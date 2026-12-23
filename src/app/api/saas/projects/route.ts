import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { logActivity } from '@/lib/db-saas';
import {
  addProject,
  deleteProject,
  getProjects,
  Project,
  ProjectError,
  readProjectForm,
  updateProject,
} from '@/lib/projects';

export const dynamic = 'force-dynamic';

async function asAdmin(request: Request, action: () => Promise<NextResponse>): Promise<NextResponse> {
  const auth = await authenticateRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Your session ended. Reload the page and sign in again.' }, { status: 401 });
  }
  try {
    return await action();
  } catch (err) {
    if (err instanceof ProjectError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(`${request.method} /api/saas/projects error:`, err);
    return NextResponse.json({ error: 'The database did not answer. Try again in a minute.' }, { status: 503 });
  }
}

const log = (type: string, title: string, project: Project) =>
  logActivity({ type, title, description: project.title, targetId: project.id, targetType: 'project' });

export async function GET(request: Request) {
  return asAdmin(request, async () => NextResponse.json(await getProjects()));
}

export async function POST(request: Request) {
  return asAdmin(request, async () => {
    const { fields, picture } = await readProjectForm(await request.formData());
    const project = await addProject(fields, picture);
    await log('project_create', 'Added Project', project);
    return NextResponse.json(project, { status: 201 });
  });
}

export async function PATCH(request: Request) {
  return asAdmin(request, async () => {
    const id = new URL(request.url).searchParams.get('id') || '';
    const { fields, picture, removePicture } = await readProjectForm(await request.formData());
    const project = await updateProject(id, fields, picture, removePicture);
    await log('project_update', 'Updated Project', project);
    return NextResponse.json(project);
  });
}

export async function DELETE(request: Request) {
  return asAdmin(request, async () => {
    const project = await deleteProject(new URL(request.url).searchParams.get('id') || '');
    await log('project_delete', 'Deleted Project', project);
    return NextResponse.json({ success: true, id: project.id });
  });
}
