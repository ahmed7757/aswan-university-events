import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActor } from "@/server/auth/actor";
import { adminErrorResponse, handleAdminRouteError } from "@/server/http/errors";

const SEEDED_ADMIN_EMAIL = "admin@aswan.edu.eg";

const patchSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    role: z.enum(["PLATFORM_ADMIN", "FACULTY_OFFICER"]).optional(),
    facultyId: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف").optional(),
  })
  .strict();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(["PLATFORM_ADMIN"]);
    const { id } = await params;
    const body = patchSchema.parse(await request.json());

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, facultyId: true, isActive: true },
    });
    if (!target) {
      return adminErrorResponse("NOT_FOUND", "المستخدم غير موجود", 404);
    }

    const nextRole = body.role ?? target.role;
    const nextActive = body.isActive ?? target.isActive;
    const roleChanges = nextRole !== target.role;
    const activeChanges = nextActive !== target.isActive;

    // Hard protections (Ahmed): seeded admin, last active platform admin,
    // and nobody changes their own role or active state.
    if (target.email === SEEDED_ADMIN_EMAIL && (roleChanges || nextActive === false)) {
      return adminErrorResponse("PROTECTED_ACCOUNT", "لا يمكن تعطيل حساب مدير المنصة الأساسي أو تغيير دوره", 403);
    }
    if (target.id === actor.id && (roleChanges || activeChanges)) {
      return adminErrorResponse("SELF_CHANGE", "لا يمكنك تغيير دورك أو حالة حسابك", 403);
    }
    if (
      target.role === "PLATFORM_ADMIN" &&
      target.isActive &&
      (nextRole !== "PLATFORM_ADMIN" || nextActive === false)
    ) {
      const activeAdmins = await prisma.user.count({
        where: { role: "PLATFORM_ADMIN", isActive: true },
      });
      if (activeAdmins <= 1) {
        return adminErrorResponse("LAST_ADMIN", "لا يمكن ترك المنصة دون مدير منصة نشط", 403);
      }
    }

    let facultyId = body.facultyId !== undefined ? body.facultyId : target.facultyId;
    if (nextRole === "PLATFORM_ADMIN") facultyId = null;
    if (nextRole === "FACULTY_OFFICER" && !facultyId) {
      return adminErrorResponse("FACULTY_REQUIRED", "مسؤول الكلية يحتاج كلية مرتبطة", 422);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        role: nextRole,
        facultyId,
        isActive: nextActive,
        ...(body.password ? { passwordHash: await bcrypt.hash(body.password, 10) } : {}),
      },
      select: { id: true, name: true, email: true, role: true, facultyId: true, isActive: true },
    });
    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleAdminRouteError(error, {
      logMessage: "Error updating user:",
      validation: { message: "بيانات غير صالحة" },
      unexpected: { code: "INTERNAL_SERVER_ERROR", message: "حدث خطأ غير متوقع", status: 500 },
    });
  }
}
