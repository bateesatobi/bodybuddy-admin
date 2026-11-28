import {
  adminRepo,
  payoutRepo,
  riderRepo,
  sosRepo,
  tripRepo,
  verificationRepo,
} from '@boda/mock';
import { mockAdminUsers } from '@boda/mock';
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/admin/me', async () => {
    const user = await adminRepo.getCurrent();
    return HttpResponse.json(user);
  }),
  http.get('/api/admin/kpis', async () => {
    const kpis = await adminRepo.getKpis();
    return HttpResponse.json(kpis);
  }),
  http.get('/api/riders', async () => HttpResponse.json(await riderRepo.list())),
  http.get('/api/riders/online', async () => HttpResponse.json(await riderRepo.listOnline())),
  http.get('/api/riders/pending', async () => HttpResponse.json(await riderRepo.listPending())),
  http.get('/api/trips', async () => HttpResponse.json(await tripRepo.list())),
  http.get('/api/trips/active', async () => HttpResponse.json(await tripRepo.listActive())),
  http.get('/api/sos', async () => HttpResponse.json(await sosRepo.list())),
  http.get('/api/sos/open', async () => HttpResponse.json(await sosRepo.listOpen())),
  http.post('/api/sos/:id/resolve', async ({ params }) => {
    const id = String(params.id);
    const updated = await sosRepo.resolve(id);
    if (!updated) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(updated);
  }),
  http.get('/api/payouts', async () => HttpResponse.json(await payoutRepo.listAll())),
  http.get('/api/verifications/pending', async () =>
    HttpResponse.json(await verificationRepo.listPending()),
  ),
  http.post('/api/auth/otp', async ({ request }) => {
    const body = (await request.json()) as { email: string; code: string };
    const match = mockAdminUsers.find((u) => u.email.toLowerCase() === body.email.toLowerCase());
    if (!match || body.code.length < 4) {
      return new HttpResponse(null, { status: 401 });
    }
    return HttpResponse.json(match);
  }),
];