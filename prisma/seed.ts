import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const PASSWORD = "123456";

function joinCode() {
  return `MQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

async function upsertClinicAdmin(
  email: string,
  firstName: string,
  lastName: string,
  clinicId: string
) {
  const passwordHash = await hash(PASSWORD, 10);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      firstName,
      lastName,
      passwordHash,
      role: "CLINIC_ADMIN",
      clinicId,
    },
  });
}

async function upsertDoctor(
  email: string,
  firstName: string,
  lastName: string,
  clinicId: string,
  data: {
    specialtyUz: string;
    specialtyRu: string;
    specialtyEn: string;
    experience: number;
    room: string;
    departmentId?: string;
  }
) {
  const passwordHash = await hash(PASSWORD, 10);
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      firstName,
      lastName,
      passwordHash,
      role: "DOCTOR",
      clinicId,
    },
  });

  const existing = await prisma.doctor.findUnique({
    where: { userId: user.id },
  });
  if (existing) return existing;

  return prisma.doctor.create({
    data: {
      userId: user.id,
      clinicId,
      ...data,
    },
  });
}

async function upsertDepartment(
  clinicId: string,
  names: { nameUz: string; nameRu: string; nameEn: string }
) {
  const existing = await prisma.department.findFirst({
    where: { clinicId, nameUz: names.nameUz },
  });
  if (existing) return existing;
  return prisma.department.create({
    data: { clinicId, ...names },
  });
}

async function main() {
  const patientPasswordHash = await hash(PASSWORD, 10);
  await prisma.user.upsert({
    where: { phone: "+998901234567" },
    update: {},
    create: {
      phone: "+998901234567",
      firstName: "Ali",
      lastName: "Karimov",
      passwordHash: patientPasswordHash,
      role: "PATIENT",
      birthDate: new Date("1992-04-15"),
    },
  });
  console.log("✓ Bemor demo hisobi: +998901234567 / 123456");

  const clinic1 = await prisma.clinic.upsert({
    where: { slug: "toshkent-1-son-poliklinika" },
    update: {},
    create: {
      slug: "toshkent-1-son-poliklinika",
      joinCode: joinCode(),
      nameUz: "Toshkent 1-son poliklinika",
      nameRu: "Ташкентская поликлиника №1",
      nameEn: "Tashkent Polyclinic No.1",
      type: "POLYCLINIC",
      district: "Yunusobod",
      address: "Amir Temur ko'chasi, 12",
      phone: "+998712001234",
      email: "info@p1.uz",
      workingHours: "08:00 - 20:00",
      descriptionUz:
        "Tuman aholisiga xizmat ko'rsatadigan davlat poliklinikasi. Keng shifokorlar jamoasi va zamonaviy diagnostika.",
      descriptionRu:
        "Государственная поликлиника, обслуживающая население района. Большой коллектив врачей и современная диагностика.",
      descriptionEn:
        "Public polyclinic serving the district population. A large team of doctors and modern diagnostics.",
    },
  });
  await upsertClinicAdmin("admin@p1.uz", "Dilnoza", "Rahimova", clinic1.id);
  console.log("✓ Poliklinika №1 + admin admin@p1.uz / 123456");

  const depTherapy1 = await upsertDepartment(clinic1.id, {
    nameUz: "Terapiya",
    nameRu: "Терапия",
    nameEn: "Therapy",
  });
  const depCardio1 = await upsertDepartment(clinic1.id, {
    nameUz: "Kardiologiya",
    nameRu: "Кардиология",
    nameEn: "Cardiology",
  });

  const clinic2 = await prisma.clinic.upsert({
    where: { slug: "shifo-med" },
    update: {},
    create: {
      slug: "shifo-med",
      joinCode: joinCode(),
      nameUz: "Shifo Med xususiy klinikasi",
      nameRu: "Частная клиника Шифо Мед",
      nameEn: "Shifo Med Private Clinic",
      type: "PRIVATE_CLINIC",
      district: "Mirzo Ulug'bek",
      address: "Buyuk Ipak yo'li ko'chasi, 58",
      phone: "+998712345678",
      email: "info@shifomed.uz",
      workingHours: "09:00 - 21:00",
      descriptionUz:
        "Zamonaviy xususiy klinika: kardiologiya, nevrologiya, terapiya va stomatologiya yo'nalishlari.",
      descriptionRu:
        "Современная частная клиника: кардиология, неврология, терапия и стоматология.",
      descriptionEn:
        "Modern private clinic: cardiology, neurology, therapy and dentistry.",
    },
  });
  await upsertClinicAdmin("admin@shifomed.uz", "Jasur", "Toshmatov", clinic2.id);
  console.log("✓ Shifo Med + admin admin@shifomed.uz / 123456");

  const depNeuro2 = await upsertDepartment(clinic2.id, {
    nameUz: "Nevrologiya",
    nameRu: "Неврология",
    nameEn: "Neurology",
  });
  const depStoma2 = await upsertDepartment(clinic2.id, {
    nameUz: "Stomatologiya",
    nameRu: "Стоматология",
    nameEn: "Dentistry",
  });

  const clinic3 = await prisma.clinic.upsert({
    where: { slug: "chilonzor-markaziy-shifoxonasi" },
    update: {},
    create: {
      slug: "chilonzor-markaziy-shifoxonasi",
      joinCode: joinCode(),
      nameUz: "Chilonzor markaziy shifoxonasi",
      nameRu: "Чиланзарская центральная больница",
      nameEn: "Chilonzor Central Hospital",
      type: "HOSPITAL",
      district: "Chilonzor",
      address: "Cho'pon ota ko'chasi, 3",
      phone: "+998712009876",
      email: "info@chilonzor.uz",
      workingHours: "Kun-u tun",
      descriptionUz:
        "Ko'p tarmoqli davlat shifoxonasi. Shoshilinch yordam, terapiya, jarrohlik bo'limlari.",
      descriptionRu:
        "Многопрофильная государственная больница. Отделения скорой помощи, терапии, хирургии.",
      descriptionEn:
        "Multidisciplinary public hospital. Emergency, therapy and surgery departments.",
    },
  });
  await upsertClinicAdmin("admin@chilonzor.uz", "Nigora", "Yusupova", clinic3.id);
  console.log("✓ Chilonzor shifoxonasi + admin admin@chilonzor.uz / 123456");

  const depSurgery3 = await upsertDepartment(clinic3.id, {
    nameUz: "Jarrohlik",
    nameRu: "Хирургия",
    nameEn: "Surgery",
  });

  const d1 = await upsertDoctor("doc.azizov@p1.uz", "Aziz", "Azizov", clinic1.id, {
    specialtyUz: "Terapevt",
    specialtyRu: "Терапевт",
    specialtyEn: "Therapist",
    experience: 12,
    room: "201",
    departmentId: depTherapy1.id,
  });
  const d2 = await upsertDoctor("doc.saidova@p1.uz", "Malika", "Saidova", clinic1.id, {
    specialtyUz: "Kardiolog",
    specialtyRu: "Кардиолог",
    specialtyEn: "Cardiologist",
    experience: 9,
    room: "305",
    departmentId: depCardio1.id,
  });
  await upsertDoctor("doc.hamidov@shifomed.uz", "Bekzod", "Hamidov", clinic2.id, {
    specialtyUz: "Nevrolog",
    specialtyRu: "Невролог",
    specialtyEn: "Neurologist",
    experience: 15,
    room: "12",
    departmentId: depNeuro2.id,
  });
  await upsertDoctor("doc.turdiyeva@shifomed.uz", "Zilola", "Turdiyeva", clinic2.id, {
    specialtyUz: "Stomatolog",
    specialtyRu: "Стоматолог",
    specialtyEn: "Dentist",
    experience: 7,
    room: "5",
    departmentId: depStoma2.id,
  });
  await upsertDoctor("doc.nazarov@chilonzor.uz", "Sardor", "Nazarov", clinic3.id, {
    specialtyUz: "Jarroh",
    specialtyRu: "Хирург",
    specialtyEn: "Surgeon",
    experience: 20,
    room: "110",
    departmentId: depSurgery3.id,
  });
  console.log("✓ Shifokorlar qo'shildi (parol: 123456)");

  const services = [
    { clinicId: clinic1.id, doctorId: d1.id, nameUz: "Umumiy tekshiruv", nameRu: "Общий осмотр", nameEn: "General checkup", duration: 15, price: 0 },
    { clinicId: clinic1.id, doctorId: d2.id, nameUz: "EKG kardiogramma", nameRu: "ЭКГ кардиограмма", nameEn: "ECG cardiogram", duration: 20, price: 0 },
    { clinicId: clinic1.id, doctorId: null, nameUz: "Laboratoriya tahlillari", nameRu: "Лабораторные анализы", nameEn: "Laboratory tests", duration: 10, price: 0 },
  ];
  for (const s of services) {
    const exists = await prisma.service.findFirst({
      where: { clinicId: s.clinicId, nameUz: s.nameUz },
    });
    if (!exists) {
      await prisma.service.create({ data: s });
    }
  }
  console.log("✓ Xizmatlar qo'shildi");

  const scheduleRows = [
    { doctorId: d1.id, dayOfWeek: 1, startTime: "08:00", endTime: "17:00" },
    { doctorId: d1.id, dayOfWeek: 3, startTime: "08:00", endTime: "17:00" },
    { doctorId: d1.id, dayOfWeek: 5, startTime: "08:00", endTime: "14:00" },
    { doctorId: d2.id, dayOfWeek: 2, startTime: "09:00", endTime: "16:00" },
    { doctorId: d2.id, dayOfWeek: 4, startTime: "09:00", endTime: "16:00" },
  ];
  for (const { doctorId, ...rest } of scheduleRows) {
    const exists = await prisma.schedule.findFirst({
      where: { doctorId, ...rest },
    });
    if (!exists) {
      await prisma.schedule.create({
        data: { clinicId: clinic1.id, doctorId, ...rest, slotDurationMinutes: 20 },
      });
    }
  }
  console.log("✓ Jadvallar qo'shildi");
  console.log("\nDemo hisoblar:");
  console.log("  Bemor:  +998901234567 / 123456");
  console.log("  Klinika adminlari: admin@p1.uz, admin@shifomed.uz, admin@chilonzor.uz / 123456");
  console.log("  Shifokorlar: doc.*@... / 123456");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
