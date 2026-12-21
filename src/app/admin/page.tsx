import type { Metadata } from 'next';
import { AdminConsole } from '@/components/admin/AdminConsole';
import { isAdminAuthorized, isPasscodeLockEnabled } from '@/lib/adminAuth';
import {
  buildSeedCmsDatabase,
  isStorageWritable,
  listAllMediaItems,
  readCmsDb,
} from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Studio Admin | tnxproduction.',
  description: 'Manage uploaded reels, videos, photography stills, projects, services, crew, and brand content.',
};

export default async function AdminPage() {
  const lockEnabled = isPasscodeLockEnabled();
  const authorized = await isAdminAuthorized();
  const envManaged = Boolean(process.env.ADMIN_ACCESS_KEY?.trim());
  const storageWritable = isStorageWritable();

  const initialDb = authorized ? await readCmsDb() : buildSeedCmsDatabase();
  const initialMedia = authorized ? await listAllMediaItems() : [];

  return (
    <AdminConsole
      initialDb={initialDb}
      initialMedia={initialMedia}
      initialAuth={{ lockEnabled, authorized, envManaged, storageWritable }}
    />
  );
}
