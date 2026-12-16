import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { prisma } from "./db.js";
import { auth, optionalAuth, audit } from "./auth.js";

export const courses = Router();

const STAFF = ["INSTRUCTOR", "COURSE_MANAGER", "ORGANIZATION_ADMIN", "PLATFORM_ADMIN"];
export const isStaff = (u: any) => !!u && STAFF.includes(u.role);
const staffOnly = (req: Request, res: Response, next: NextFunction) =>
  isStaff((req as any).user) ? next() : res.status(403).json({ error: "Insufficient permissions" });

const PREVIEW_CARDS = 2; // cards visible on a paid course until the visitor is enrolled
const COLORS = ["#14213D", "#1E6B52", "#8A4B08", "#3B4F8C", "#6B2D5C"];
const include = { owner: { select: { name: true } }, _count: { select: { enrollments: true, cards: true } } } as const;

const cid = (s: string) => { const n = Number(s); return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null; };
const notFound = (res: Response) => res.status(404).json({ error: "Course not found" });
const me = (req: Request) => (req as any).user;

// Shape the front end expects. Status is lower-case; "students" = seeded baseline + real enrolments.
const shape = (c: any) => ({
  id: c.id, title: c.title, category: c.category, level: c.level, price: c.price, lessons: c.lessons, hours: c.hours,
  instructor: c.instructorName, rating: c.rating, students: c.studentsBase + (c._count?.enrollments ?? 0),
  desc: c.description, color: c.color, status: String(c.status).toLowerCase(), owner: c.owner?.name ?? "Eduvate",
  cardCount: c._count?.cards ?? 0, createdAt: c.createdAt,
});

// ---- listing ---------------------------------------------------------------
courses.get("/courses", async (_req, res) => {
  const rows = await prisma.course.findMany({ where: { status: "PUBLISHED" }, orderBy: { id: "asc" }, include });
  res.json(rows.map(shape));
});
courses.get("/courses/all", auth, staffOnly, async (_req, res) => {
  res.json((await prisma.course.findMany({ orderBy: { id: "desc" }, include })).map(shape));
});
courses.get("/courses/mine", auth, async (req, res) => {
  res.json((await prisma.course.findMany({ where: { ownerId: me(req).id }, orderBy: { id: "desc" }, include })).map(shape));
});

// ---- detail ----------------------------------------------------------------
courses.get("/courses/:id", optionalAuth, async (req, res) => {
  const id = cid(req.params.id); if (!id) return notFound(res);
  const c = await prisma.course.findUnique({ where: { id }, include }); const u = me(req);
  const privileged = isStaff(u) || (!!u && c?.ownerId === u.id);
  if (!c || (c.status !== "PUBLISHED" && !privileged)) return notFound(res);
  const enrolled = !!u && !!(await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: u.id, courseId: id } } }));
  const locked = c.price > 0 && !enrolled && !privileged;
  const cards = await prisma.flashcard.findMany({ where: { courseId: id }, orderBy: { position: "asc" }, take: locked ? PREVIEW_CARDS : undefined });
  res.json({ ...shape(c), cards: cards.map(k => [k.question, k.answer]), locked, enrolled });
});

// ---- create / moderate / delete -------------------------------------------
const createSchema = z.object({
  title: z.string().trim().min(3).max(150),
  category: z.string().trim().min(2).max(60),
  price: z.coerce.number().int().min(0).max(1_000_000).default(0),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  description: z.string().trim().max(2000).default(""),
  instructor: z.string().trim().max(100).optional(),
  lessons: z.coerce.number().int().min(0).max(1000).default(0),
  hours: z.coerce.number().int().min(0).max(1000).default(0),
});
// Status and owner are decided here, never taken from the client: staff publish, everyone else goes to review.
courses.post("/courses", auth, async (req, res) => {
  const b = createSchema.parse(req.body), u = me(req);
  const c = await prisma.course.create({
    data: { title: b.title, category: b.category, price: b.price, level: b.level, description: b.description,
      lessons: b.lessons, hours: b.hours, instructorName: b.instructor || u.name,
      color: COLORS[(await prisma.course.count()) % COLORS.length],
      status: isStaff(u) ? "PUBLISHED" : "PENDING", ownerId: u.id },
    include });
  await audit(u.id, "COURSE_CREATE", String(c.id), { status: c.status });
  res.status(201).json(shape(c));
});
courses.patch("/courses/:id", auth, staffOnly, async (req, res) => {
  const id = cid(req.params.id); if (!id) return notFound(res);
  const b = z.object({ status: z.enum(["published", "rejected", "pending"]) }).parse(req.body);
  const c = await prisma.course.update({ where: { id }, data: { status: b.status.toUpperCase() as any }, include });
  await audit(me(req).id, "COURSE_STATUS", String(id), { status: c.status });
  res.json(shape(c));
});
courses.delete("/courses/:id", auth, staffOnly, async (req, res) => {
  const id = cid(req.params.id); if (!id) return notFound(res);
  await prisma.course.delete({ where: { id } });
  await audit(me(req).id, "COURSE_DELETE", String(id));
  res.json({ ok: true });
});

// ---- enrolment & progress ---------------------------------------------------
courses.post("/courses/:id/enroll", auth, async (req, res) => {
  const id = cid(req.params.id); if (!id) return notFound(res);
  const c = await prisma.course.findUnique({ where: { id } });
  if (!c || c.status !== "PUBLISHED") return notFound(res);
  // Real payments (Razorpay) are not built yet. Until they are, paid courses stay locked unless explicitly allowed.
  if (c.price > 0 && process.env.ALLOW_UNPAID_ENROLLMENT !== "true")
    return res.status(402).json({ error: "Online payment is not enabled yet. Please contact Eduvate to enrol in this paid course." });
  const userId = me(req).id;
  try { await prisma.enrollment.upsert({ where: { userId_courseId: { userId, courseId: id } }, create: { userId, courseId: id }, update: {} }); }
  catch (e: any) { if (e?.code !== "P2002") throw e; }
  await audit(userId, "ENROLL", String(id));
  res.status(201).json({ ok: true });
});
courses.get("/enrollments", auth, async (req, res) => {
  const rows = await prisma.enrollment.findMany({
    where: { userId: me(req).id }, orderBy: { createdAt: "desc" },
    include: { course: { include }, known: { select: { card: { select: { position: true } } } } } });
  res.json(rows.map(e => ({ ...shape(e.course), done: e.known.length, total: e.course._count.cards,
    known: e.known.map(k => k.card.position).sort((a, b) => a - b), enrolledAt: e.createdAt })));
});
courses.post("/courses/:id/cards/:pos/toggle", auth, async (req, res) => {
  const id = cid(req.params.id), pos = Number(req.params.pos);
  if (!id || !Number.isInteger(pos) || pos < 0) return notFound(res);
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: me(req).id, courseId: id } } });
  if (!enrollment) return res.status(403).json({ error: "Enroll to save your progress" });
  const card = await prisma.flashcard.findUnique({ where: { courseId_position: { courseId: id, position: pos } } });
  if (!card) return res.status(404).json({ error: "Card not found" });
  const key = { enrollmentId_cardId: { enrollmentId: enrollment.id, cardId: card.id } };
  if (await prisma.knownCard.findUnique({ where: key })) { await prisma.knownCard.delete({ where: key }); return res.json({ known: false }); }
  try { await prisma.knownCard.create({ data: { enrollmentId: enrollment.id, cardId: card.id } }); }
  catch (e: any) { if (e?.code !== "P2002") throw e; }
  res.json({ known: true });
});

// ---- saved courses ---------------------------------------------------------
courses.get("/wishlist", auth, async (req, res) => {
  res.json((await prisma.savedCourse.findMany({ where: { userId: me(req).id }, select: { courseId: true } })).map(s => s.courseId));
});
courses.post("/courses/:id/save", auth, async (req, res) => {
  const id = cid(req.params.id); if (!id) return notFound(res);
  if (!(await prisma.course.findUnique({ where: { id }, select: { id: true } }))) return notFound(res);
  const key = { userId_courseId: { userId: me(req).id, courseId: id } };
  if (await prisma.savedCourse.findUnique({ where: key })) { await prisma.savedCourse.delete({ where: key }); return res.json({ saved: false }); }
  try { await prisma.savedCourse.create({ data: { userId: me(req).id, courseId: id } }); }
  catch (e: any) { if (e?.code !== "P2002") throw e; }
  res.json({ saved: true });
});
