import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/adminAuth';
import { addInquirySubmission, readCmsDb, writeCmsDb } from '@/lib/cmsStore';
import { InquirySubmission } from '@/types/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = await readCmsDb();
  return NextResponse.json({ inquiries: db.inquiries }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<InquirySubmission>;
    const fullName = String(body.fullName ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: 'Full name, email, and phone are required.' },
        { status: 400 }
      );
    }

    const saved = await addInquirySubmission({
      fullName,
      company: body.company ? String(body.company).trim() : '',
      email,
      phone,
      selectedTypes: Array.isArray(body.selectedTypes) ? body.selectedTypes : ['Commercial'],
      deliverableScope: String(body.deliverableScope ?? ''),
      location: String(body.location ?? ''),
      budget: String(body.budget ?? ''),
      timeline: String(body.timeline ?? ''),
      notes: body.notes ? String(body.notes).trim() : '',
    });

    return NextResponse.json({ inquiry: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save inquiry' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { id?: string; status?: InquirySubmission['status'] };
    const id = String(body.id ?? '');
    const status = body.status;
    if (!id || (status !== 'new' && status !== 'reviewed' && status !== 'archived')) {
      return NextResponse.json({ error: 'Invalid inquiry update' }, { status: 400 });
    }
    const db = await readCmsDb();
    const next = db.inquiries.map((inq) => (inq.id === id ? { ...inq, status } : inq));
    await writeCmsDb({ inquiries: next });
    return NextResponse.json({ inquiries: next });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update inquiry' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { id?: string };
    const id = String(body.id ?? '');
    const db = await readCmsDb();
    const next = db.inquiries.filter((inq) => inq.id !== id);
    await writeCmsDb({ inquiries: next });
    return NextResponse.json({ inquiries: next });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete inquiry' },
      { status: 400 }
    );
  }
}
