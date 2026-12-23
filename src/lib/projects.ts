import { randomUUID } from 'node:crypto';
import { Binary } from 'mongodb';
import { cv } from '@/data/cv';
import { getDb } from './mongodb';

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  image: string;
  siteUrl: string;
  codeUrl: string;
}

type ProjectFields = Omit<Project, 'id' | 'image'>;

interface ProjectDoc extends Omit<Project, 'id'> {
  _id: string;
  createdAt?: Date;
  deleted?: boolean;
}

interface Picture {
  type: string;
  data: Buffer;
}

interface PictureDoc {
  _id: string;
  type: string;
  data: Binary;
}

/** A problem the admin can fix. The message is shown in the form. */
export class ProjectError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

const IMAGE_PATH = '/api/project-images/';
const MAX_PICTURE_BYTES = 3 * 1024 * 1024;

// Projects written in src/data/cv.ts. Editing or deleting one in the admin saves
// a record with the same id, and that record wins over the code.
const builtInProjects: Project[] = cv.projects.flatMap((project) => {
  if (!('id' in project)) return [];
  const isCode = project.href.startsWith('https://github.com/');
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    technologies: [...project.technologies],
    image: project.image,
    siteUrl: isCode ? '' : project.href,
    codeUrl: isCode ? project.href : '',
  };
});

async function getCollections() {
  const db = await getDb();
  if (!db) throw new Error('The database is not reachable');
  return {
    projects: db.collection<ProjectDoc>('portfolio_projects'),
    pictures: db.collection<PictureDoc>('portfolio_images'),
  };
}

const toProject = ({ _id, title, description, technologies, image, siteUrl, codeUrl }: ProjectDoc): Project => ({
  id: _id, title, description, technologies, image, siteUrl, codeUrl,
});

// ── Reading ─────────────────────────────────────────────────────────────────
/** Newest added projects first, then the ones written in the code. */
export async function getProjects(): Promise<Project[]> {
  const { projects } = await getCollections();
  const saved = await projects.find().sort({ createdAt: -1 }).toArray();
  const builtInIds = new Set(builtInProjects.map((project) => project.id));

  const added = saved.filter((doc) => !doc.deleted && !builtInIds.has(doc._id)).map(toProject);
  const builtIn = builtInProjects.flatMap((project) => {
    const doc = saved.find((item) => item._id === project.id);
    if (!doc) return project;
    return doc.deleted ? [] : toProject(doc);
  });
  return [...added, ...builtIn];
}

/**
 * For the public page. Without a database, a build still succeeds with the projects
 * from the code. On the live site the error is thrown on purpose: Next.js then keeps
 * the last good page instead of replacing it with one that has projects missing.
 */
export async function getPublishedProjects(): Promise<Project[]> {
  try {
    return await getProjects();
  } catch (err) {
    const isLive = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
    if (isLive) throw err;
    console.warn('Portfolio projects: database not reachable, using the ones in cv.ts');
    return builtInProjects;
  }
}

export async function getPicture(id: string): Promise<Picture | null> {
  const { pictures } = await getCollections();
  const doc = await pictures.findOne({ _id: id });
  return doc && { type: doc.type, data: Buffer.from(doc.data.value()) };
}

// ── Saving ──────────────────────────────────────────────────────────────────
async function savePicture(picture: Picture): Promise<string> {
  const { pictures } = await getCollections();
  const _id = randomUUID();
  await pictures.insertOne({ _id, type: picture.type, data: new Binary(picture.data) });
  return IMAGE_PATH + _id;
}

async function deletePicture(image: string): Promise<void> {
  if (!image.startsWith(IMAGE_PATH)) return;
  const { pictures } = await getCollections();
  await pictures.deleteOne({ _id: image.slice(IMAGE_PATH.length) });
}

export async function addProject(fields: ProjectFields, picture: Picture | null): Promise<Project> {
  const { projects } = await getCollections();
  const doc: ProjectDoc = {
    _id: randomUUID(),
    ...fields,
    image: picture ? await savePicture(picture) : '',
    createdAt: new Date(),
  };
  await projects.insertOne(doc);
  return toProject(doc);
}

export async function updateProject(
  id: string,
  fields: ProjectFields,
  picture: Picture | null,
  removePicture: boolean
): Promise<Project> {
  const { projects } = await getCollections();
  const current = await findProject(id);

  let image = current.image;
  if (picture) image = await savePicture(picture);
  else if (removePicture) image = '';

  await projects.updateOne({ _id: id }, { $set: { ...fields, image } }, { upsert: true });
  if (image !== current.image) await deletePicture(current.image);
  return { id, ...fields, image };
}

export async function deleteProject(id: string): Promise<Project> {
  const { projects } = await getCollections();
  const project = await findProject(id);

  if (builtInProjects.some((item) => item.id === id)) {
    await projects.updateOne({ _id: id }, { $set: { deleted: true } }, { upsert: true });
  } else {
    await projects.deleteOne({ _id: id });
  }
  await deletePicture(project.image);
  return project;
}

async function findProject(id: string): Promise<Project> {
  const project = (await getProjects()).find((item) => item.id === id);
  if (!project) throw new ProjectError('This project was already deleted. Reload the page.', 404);
  return project;
}

// ── Checking what the admin sent ────────────────────────────────────────────
export async function readProjectForm(form: FormData) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };

  const title = text('title');
  if (!title) throw new ProjectError('Add a name for the project.');
  if (title.length > 60) throw new ProjectError('Keep the name under 60 characters.');

  const description = text('description').replace(/\s+/g, ' ');
  if (!description) throw new ProjectError('Add a short description.');
  if (description.length > 300) throw new ProjectError('Keep the description under 300 characters.');

  const technologies = [...new Set(text('technologies').split(',').map((item) => item.trim()).filter(Boolean))];
  if (technologies.length > 10) throw new ProjectError('Add 10 technologies at most.');
  if (technologies.some((item) => item.length > 30)) {
    throw new ProjectError('Separate the technologies with commas, for example: React, Node.js.');
  }

  const fields: ProjectFields = {
    title,
    description,
    technologies,
    siteUrl: readLink(text('siteUrl'), 'website'),
    codeUrl: readLink(text('codeUrl'), 'code'),
  };
  return { fields, picture: await readPicture(form.get('picture')), removePicture: text('removePicture') === 'true' };
}

function readLink(value: string, name: string): string {
  if (!value) return '';
  const link = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  const url = URL.canParse(link) ? new URL(link) : null;
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) {
    throw new ProjectError(`Check the ${name} link. It should look like https://example.com.`);
  }
  return url.href;
}

async function readPicture(value: FormDataEntryValue | null): Promise<Picture | null> {
  if (!(value instanceof File) || value.size === 0) return null;
  if (value.size > MAX_PICTURE_BYTES) throw new ProjectError('This picture is too big. Use one under 3 MB.');

  // The type comes from the file's first bytes, not from its name.
  const data = Buffer.from(await value.arrayBuffer());
  const starts = (bytes: string, at = 0) => data.toString('latin1', at, at + bytes.length) === bytes;
  if (starts('\x89PNG\r\n\x1a\n')) return { type: 'image/png', data };
  if (starts('\xff\xd8\xff')) return { type: 'image/jpeg', data };
  if (starts('RIFF') && starts('WEBP', 8)) return { type: 'image/webp', data };
  throw new ProjectError('Use a JPG, PNG or WebP picture.');
}
