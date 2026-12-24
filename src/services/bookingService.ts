import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase';
import type {
  Appointment,
  AppointmentStatus,
  BarberService,
  BarberUser,
  CreateAppointmentInput,
  DaySchedule,
  SlotIntervalMinutes,
  UpdateAppointmentInput,
} from '../types/booking';
import {
  createDefaultDaySchedule,
  DEFAULT_SERVICES,
  generateTimeSlots,
  isValidDateKey,
  isValidTimeStr,
  sortUniqueSlots,
} from '../utils/bookingUtils';

const STORAGE_KEYS = {
  services: 'barbearia_maciano_services_v1',
  schedules: 'barbearia_maciano_schedules_v1',
  appointments: 'barbearia_maciano_appointments_v1',
} as const;

const LOCAL_EVENT = 'barbearia-maciano-booking-sync';

function emitLocalChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOCAL_EVENT));
  }
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    emitLocalChange();
  } catch {
    // Ignore storage quota or private mode failures silently
  }
}

function createId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${rand}`;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return Date.now();
}

export function getDefaultServiceItems(): BarberService[] {
  return DEFAULT_SERVICES.map((name, index) => ({
    id: `svc_${index + 1}`,
    name,
    order: index,
    active: true,
  }));
}

// ============================================================================
// Authentication (Firebase Auth — Email & Password)
// ============================================================================

function mapFirebaseUser(user: User | null): BarberUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName,
  };
}

export function subscribeBarberAuth(
  callback: (user: BarberUser | null, ready: boolean) => void
): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (firebaseUser) => {
      callback(mapFirebaseUser(firebaseUser), true);
    });
  }

  callback(null, true);
  return () => {};
}

export async function loginBarberWithEmail(
  email: string,
  password: string
): Promise<BarberUser> {
  const normalizedEmail = email.trim();
  if (!normalizedEmail || !password) {
    throw new Error('Preencha seu e-mail e sua senha para entrar.');
  }

  if (isFirebaseConfigured && auth) {
    try {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      return {
        uid: cred.user.uid,
        email: cred.user.email ?? normalizedEmail,
        displayName: cred.user.displayName,
      };
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        throw new Error('E-mail ou senha incorretos. Verifique seus dados e tente novamente.');
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error('Acesso por e-mail e senha não habilitado no momento.');
      }
      if (code === 'auth/too-many-requests') {
        throw new Error('Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.');
      }
      throw new Error('Não foi possível entrar agora. Verifique sua conexão e tente novamente.');
    }
  }

  throw new Error('Serviço de autenticação indisponível no momento.');
}

export async function logoutBarber(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

// ============================================================================
// Services Catalog (Public Read, Admin Write)
// ============================================================================

export function subscribeServices(callback: (services: BarberService[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'), limit(60));
    const unsub: Unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          callback(getDefaultServiceItems());
          return;
        }
        const items: BarberService[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: String(data.name ?? ''),
            order: Number(data.order ?? 0),
            active: Boolean(data.active ?? true),
          };
        });
        callback(items);
      },
      (error) => {
        console.error('Services snapshot error:', error);
        callback(getDefaultServiceItems());
      }
    );
    return unsub;
  }

  const read = () => {
    const stored = readLocalJson<BarberService[]>(STORAGE_KEYS.services, []);
    callback(stored.length > 0 ? stored : getDefaultServiceItems());
  };
  read();
  window.addEventListener(LOCAL_EVENT, read);
  return () => window.removeEventListener(LOCAL_EVENT, read);
}

export async function saveServiceItem(
  service: { id?: string; name: string; order: number; active?: boolean }
): Promise<void> {
  const cleanName = service.name.trim().slice(0, 60);
  if (cleanName.length < 2) {
    throw new Error('Informe um nome com pelo menos 2 caracteres.');
  }

  const id = service.id || createId('svc');
  const active = service.active ?? true;
  const order = Math.max(0, Math.min(500, Math.floor(service.order)));

  if (isFirebaseConfigured && db) {
    const path = `services/${id}`;
    const ref = doc(db, 'services', id);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          name: cleanName,
          order,
          active,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          name: cleanName,
          order,
          active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
    return;
  }

  const current = readLocalJson<BarberService[]>(STORAGE_KEYS.services, getDefaultServiceItems());
  const existsIdx = current.findIndex((s) => s.id === id);
  const nextItem: BarberService = { id, name: cleanName, order, active };
  if (existsIdx >= 0) {
    current[existsIdx] = nextItem;
  } else {
    current.push(nextItem);
  }
  writeLocalJson(STORAGE_KEYS.services, current);
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `services/${serviceId}`;
    try {
      await deleteDoc(doc(db, 'services', serviceId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
    return;
  }

  const current = readLocalJson<BarberService[]>(STORAGE_KEYS.services, getDefaultServiceItems());
  writeLocalJson(
    STORAGE_KEYS.services,
    current.filter((s) => s.id !== serviceId)
  );
}

export async function seedDefaultServicesIfNeeded(existingServices: BarberService[]): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const hasRealPersisted = existingServices.some((s) => !s.id.startsWith('svc_'));
  if (hasRealPersisted) return;

  for (let i = 0; i < DEFAULT_SERVICES.length; i += 1) {
    const id = `svc_${i + 1}`;
    const ref = doc(db, 'services', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        name: DEFAULT_SERVICES[i],
        order: i,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }
}

// ============================================================================
// Daily Schedule Slots (Public Read — Zero PII, Admin Write)
// ============================================================================

export function subscribeDaySchedule(
  dateKey: string,
  callback: (schedule: DaySchedule) => void
): () => void {
  if (!isValidDateKey(dateKey)) {
    callback(createDefaultDaySchedule(dateKey));
    return () => {};
  }

  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'schedules', dateKey);
    return onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          callback(createDefaultDaySchedule(dateKey));
          return;
        }
        const data = snap.data();
        const openSlots = Array.isArray(data.openSlots)
          ? sortUniqueSlots(data.openSlots.map(String))
          : [];
        const blockedSlots = Array.isArray(data.blockedSlots)
          ? sortUniqueSlots(data.blockedSlots.map(String))
          : [];
        callback({
          date: dateKey,
          openSlots,
          blockedSlots,
          isCustom: true,
        });
      },
      (error) => {
        console.error('Schedule snapshot error:', error);
        callback(createDefaultDaySchedule(dateKey));
      }
    );
  }

  const read = () => {
    const all = readLocalJson<Record<string, DaySchedule>>(STORAGE_KEYS.schedules, {});
    callback(all[dateKey] ?? createDefaultDaySchedule(dateKey));
  };
  read();
  window.addEventListener(LOCAL_EVENT, read);
  return () => window.removeEventListener(LOCAL_EVENT, read);
}

export async function saveDaySchedule(
  dateKey: string,
  openSlots: string[],
  blockedSlots: string[]
): Promise<void> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Data inválida.');
  }

  const cleanOpen = sortUniqueSlots(openSlots).slice(0, 40);
  const cleanBlocked = sortUniqueSlots(blockedSlots).slice(0, 40);

  if (isFirebaseConfigured && db) {
    const path = `schedules/${dateKey}`;
    const ref = doc(db, 'schedules', dateKey);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          openSlots: cleanOpen,
          blockedSlots: cleanBlocked,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          date: dateKey,
          openSlots: cleanOpen,
          blockedSlots: cleanBlocked,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
    return;
  }

  const all = readLocalJson<Record<string, DaySchedule>>(STORAGE_KEYS.schedules, {});
  all[dateKey] = {
    date: dateKey,
    openSlots: cleanOpen,
    blockedSlots: cleanBlocked,
    isCustom: true,
  };
  writeLocalJson(STORAGE_KEYS.schedules, all);
}

export async function generateDayGrid(
  dateKey: string,
  intervalMinutes: SlotIntervalMinutes,
  currentBlocked: string[] = []
): Promise<void> {
  const generated = generateTimeSlots(intervalMinutes, 9, 19);
  const retainedBlocked = currentBlocked.filter((t) => generated.includes(t));
  await saveDaySchedule(dateKey, generated, retainedBlocked);
}

export async function addSlotToDay(schedule: DaySchedule, timeStr: string): Promise<void> {
  if (!isValidTimeStr(timeStr)) {
    throw new Error('Informe um horário válido no formato HH:MM.');
  }
  const nextOpen = sortUniqueSlots([...schedule.openSlots, timeStr]);
  const nextBlocked = schedule.blockedSlots.filter((t) => t !== timeStr);
  await saveDaySchedule(schedule.date, nextOpen, nextBlocked);
}

export async function toggleSlotBlock(schedule: DaySchedule, timeStr: string): Promise<void> {
  const isCurrentlyBlocked = schedule.blockedSlots.includes(timeStr);
  const nextOpen = sortUniqueSlots([...schedule.openSlots, timeStr]);
  const nextBlocked = isCurrentlyBlocked
    ? schedule.blockedSlots.filter((t) => t !== timeStr)
    : sortUniqueSlots([...schedule.blockedSlots, timeStr]);
  await saveDaySchedule(schedule.date, nextOpen, nextBlocked);
}

export async function removeSlotFromDay(schedule: DaySchedule, timeStr: string): Promise<void> {
  const nextOpen = schedule.openSlots.filter((t) => t !== timeStr);
  const nextBlocked = schedule.blockedSlots.filter((t) => t !== timeStr);
  await saveDaySchedule(schedule.date, nextOpen, nextBlocked);
}

async function setSlotOccupancy(dateKey: string, timeStr: string, occupied: boolean): Promise<void> {
  if (!isValidDateKey(dateKey) || !isValidTimeStr(timeStr)) return;

  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'schedules', dateKey);
    try {
      const snap = await getDoc(ref);
      const base = snap.exists()
        ? {
            openSlots: Array.isArray(snap.data().openSlots)
              ? sortUniqueSlots(snap.data().openSlots.map(String))
              : [],
            blockedSlots: Array.isArray(snap.data().blockedSlots)
              ? sortUniqueSlots(snap.data().blockedSlots.map(String))
              : [],
          }
        : createDefaultDaySchedule(dateKey);

      const nextOpen = sortUniqueSlots([...base.openSlots, timeStr]);
      const nextBlocked = occupied
        ? sortUniqueSlots([...base.blockedSlots, timeStr])
        : base.blockedSlots.filter((t) => t !== timeStr);

      await saveDaySchedule(dateKey, nextOpen, nextBlocked);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `schedules/${dateKey}`);
    }
    return;
  }

  const all = readLocalJson<Record<string, DaySchedule>>(STORAGE_KEYS.schedules, {});
  const base = all[dateKey] ?? createDefaultDaySchedule(dateKey);
  const nextOpen = sortUniqueSlots([...base.openSlots, timeStr]);
  const nextBlocked = occupied
    ? sortUniqueSlots([...base.blockedSlots, timeStr])
    : base.blockedSlots.filter((t) => t !== timeStr);
  await saveDaySchedule(dateKey, nextOpen, nextBlocked);
}

// ============================================================================
// Appointments (Client Pending Create + Admin Full CRUD)
// ============================================================================

export function subscribeAppointmentsForDate(
  dateKey: string,
  enabled: boolean,
  callback: (appointments: Appointment[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!enabled || !isValidDateKey(dateKey)) {
    callback([]);
    return () => {};
  }

  if (isFirebaseConfigured && db) {
    const path = 'appointments';
    const q = query(
      collection(db, path),
      where('date', '==', dateKey),
      limit(120)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const rows: Appointment[] = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              clientName: String(data.clientName ?? ''),
              clientPhone: String(data.clientPhone ?? ''),
              serviceName: String(data.serviceName ?? ''),
              date: String(data.date ?? dateKey),
              time: String(data.time ?? '09:00'),
              notes: String(data.notes ?? ''),
              status: (data.status as AppointmentStatus) ?? 'pending',
              source: (data.source === 'barber' ? 'barber' : 'client') as Appointment['source'],
              createdAtMs: toMillis(data.createdAt),
              updatedAtMs: toMillis(data.updatedAt),
            };
          })
          .sort((a, b) => a.time.localeCompare(b.time));
        callback(rows);
      },
      (error) => {
        if (onError) {
          onError(error);
        } else {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      }
    );
  }

  const read = () => {
    const all = readLocalJson<Appointment[]>(STORAGE_KEYS.appointments, []);
    const filtered = all
      .filter((a) => a.date === dateKey)
      .sort((a, b) => a.time.localeCompare(b.time));
    callback(filtered);
  };
  read();
  window.addEventListener(LOCAL_EVENT, read);
  return () => window.removeEventListener(LOCAL_EVENT, read);
}

export async function createAppointment(input: CreateAppointmentInput): Promise<Appointment> {
  const clientName = input.clientName.trim().slice(0, 100);
  const clientPhone = input.clientPhone.trim().slice(0, 25);
  const serviceName = input.serviceName.trim().slice(0, 60);
  const notes = (input.notes ?? '').trim().slice(0, 300);
  const date = input.date;
  const time = input.time;
  const source = input.source ?? 'client';
  const status: AppointmentStatus = input.status ?? (source === 'barber' ? 'confirmed' : 'pending');

  if (clientName.length < 2) {
    throw new Error('Informe o nome completo do cliente.');
  }
  if (serviceName.length < 2) {
    throw new Error('Selecione o corte ou serviço desejado.');
  }
  if (!isValidDateKey(date)) {
    throw new Error('Selecione uma data válida.');
  }
  if (!isValidTimeStr(time)) {
    throw new Error('Selecione um horário disponível.');
  }

  const id = createId('apt');
  const nowMs = Date.now();

  if (isFirebaseConfigured && db) {
    const path = `appointments/${id}`;
    try {
      await setDoc(doc(db, 'appointments', id), {
        clientName,
        clientPhone,
        serviceName,
        date,
        time,
        notes,
        status,
        source,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // If created directly by barber as confirmed, immediately block the slot for all clients
      if (source === 'barber' && status === 'confirmed') {
        await setSlotOccupancy(date, time, true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const all = readLocalJson<Appointment[]>(STORAGE_KEYS.appointments, []);
    const record: Appointment = {
      id,
      clientName,
      clientPhone,
      serviceName,
      date,
      time,
      notes,
      status,
      source,
      createdAtMs: nowMs,
      updatedAtMs: nowMs,
    };
    all.push(record);
    writeLocalJson(STORAGE_KEYS.appointments, all);
    if (source === 'barber' && status === 'confirmed') {
      await setSlotOccupancy(date, time, true);
    }
  }

  return {
    id,
    clientName,
    clientPhone,
    serviceName,
    date,
    time,
    notes,
    status,
    source,
    createdAtMs: nowMs,
    updatedAtMs: nowMs,
  };
}

export async function updateAppointment(
  existing: Appointment,
  patch: UpdateAppointmentInput
): Promise<void> {
  const nextClientName = (patch.clientName ?? existing.clientName).trim().slice(0, 100);
  const nextClientPhone = (patch.clientPhone ?? existing.clientPhone).trim().slice(0, 25);
  const nextServiceName = (patch.serviceName ?? existing.serviceName).trim().slice(0, 60);
  const nextDate = patch.date ?? existing.date;
  const nextTime = patch.time ?? existing.time;
  const nextNotes = (patch.notes ?? existing.notes).trim().slice(0, 300);
  const nextStatus = patch.status ?? existing.status;

  if (nextClientName.length < 2) {
    throw new Error('Informe o nome completo do cliente.');
  }
  if (!isValidDateKey(nextDate) || !isValidTimeStr(nextTime)) {
    throw new Error('Informe data e horário válidos.');
  }

  if (isFirebaseConfigured && db) {
    const path = `appointments/${existing.id}`;
    try {
      await updateDoc(doc(db, 'appointments', existing.id), {
        clientName: nextClientName,
        clientPhone: nextClientPhone,
        serviceName: nextServiceName,
        date: nextDate,
        time: nextTime,
        notes: nextNotes,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const all = readLocalJson<Appointment[]>(STORAGE_KEYS.appointments, []);
    const idx = all.findIndex((a) => a.id === existing.id);
    if (idx >= 0) {
      all[idx] = {
        ...existing,
        clientName: nextClientName,
        clientPhone: nextClientPhone,
        serviceName: nextServiceName,
        date: nextDate,
        time: nextTime,
        notes: nextNotes,
        status: nextStatus,
        updatedAtMs: Date.now(),
      };
      writeLocalJson(STORAGE_KEYS.appointments, all);
    }
  }

  // Sync slot occupancy automatically on status/date/time changes
  const slotChanged = existing.date !== nextDate || existing.time !== nextTime;
  if (slotChanged && (existing.status === 'confirmed' || existing.status === 'completed')) {
    await setSlotOccupancy(existing.date, existing.time, false);
  }

  if (nextStatus === 'confirmed' || nextStatus === 'completed') {
    await setSlotOccupancy(nextDate, nextTime, true);
  } else if (nextStatus === 'cancelled') {
    await setSlotOccupancy(nextDate, nextTime, false);
  }
}

export async function deleteAppointment(existing: Appointment): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `appointments/${existing.id}`;
    try {
      await deleteDoc(doc(db, 'appointments', existing.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  } else {
    const all = readLocalJson<Appointment[]>(STORAGE_KEYS.appointments, []);
    writeLocalJson(
      STORAGE_KEYS.appointments,
      all.filter((a) => a.id !== existing.id)
    );
  }

  // Always release the slot back to available when removing an active booking
  if (existing.status === 'confirmed' || existing.status === 'pending') {
    await setSlotOccupancy(existing.date, existing.time, false);
  }
}
