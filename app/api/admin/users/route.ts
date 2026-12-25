import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { requireActor } from "@/server/auth/actor";
import { adminErrorResponse, handleAdminRouteError } from "@/server/http/errors";

const createSchema = z
  .object({
    name: z.string().trim().min(1),
    email: z.string().trim().toLowerCase().email("بريد إلكتروني غير صالح"),
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف"),
    role: z.enum(["PLATFORM_ADMIN", "FACULTY_OFFICER"]),
    facultyId: z.string().nullable().optional(),
  })
  .strict();

export async function POST(request: Request) {
  try {
    await requireActor(["PLATFORM_ADMIN"]);
    const body = createSchema.parse(await request.json());
    const facultyId = body.role === "PLATFORM_ADMIN" ? null : body.facultyId ?? null;

    if (body.role === "FACULTY_OFFICER" && !facultyId) {
      return adminErrorResponse("FACULTY_REQUIRED", "مسؤول الكلية يحتاج كلية مرتبطة", 422);
    }

    const existing = await prisma.user.findUnique({
      where: { email: body.email },
      select: { id: true },
    });
    if (existing) {
      return adminErrorResponse("EMAIL_TAKEN", "هذا البريد الإلكتروني مستخدم بالفعل", 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
      data: { name: body.name, email: body.email, passwordHash, role: body.role, facultyId },
      select: { id: true, name: true, email: true, role: true, facultyId: true, isActive: true },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleAdminRouteError(error, {
      logMessage: "Error creating user:",
      validation: { message: "بيانات غير صالحة" },
      unexpected: { code: "INTERNAL_SERVER_ERROR", message: "حدث خطأ غير متوقع", status: 500 },
    });
  }
}
