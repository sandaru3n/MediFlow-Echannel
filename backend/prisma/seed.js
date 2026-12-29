import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";

const id = (prefix, n) => `${prefix}-0000-4000-8000-${String(n).padStart(12, "0")}`;
const SPEC = (n) => id("5e000000", n);
const HOSP = (n) => id("40000000", n);
const DOC = (n) => id("d0000000", n);

const specialties = [
  ["Cardiology", "හෘද රෝග", "இதயவியல்"],
  ["Paediatrics", "ළමා රෝග", "குழந்தை மருத்துவம்"],
  ["Dermatology", "චර්ම රෝග", "தோல் மருத்துவம்"],
  ["Neurology", "ස්නායු රෝග", "நரம்பியல்"],
  ["Obstetrics & Gynaecology", "ප්‍රසව හා නාරිවේද", "மகப்பேறு மற்றும் மகளிர் மருத்துவம்"],
  ["General Medicine", "සාමාන්‍ය වෛද්‍ය", "பொது மருத்துவம்"],
  ["ENT", "කන, නාසය, උගුර", "காது, மூக்கு, தொண்டை"],
  ["Orthopaedics", "අස්ථි රෝග", "எலும்பியல்"],
  ["Psychiatry", "මනෝ වෛද්‍ය", "மனநல மருத்துவம்"],
  ["Ophthalmology", "අක්ෂි රෝග", "கண் மருத்துவம்"],
].map(([nameEn, nameSi, nameTa], i) => ({ id: SPEC(i + 1), nameEn, nameSi, nameTa }));

const hospitals = [
  ["Lanka Central Hospital", "Colombo", "Sample address, Colombo 07"],
  ["Kandy City Medical Centre", "Kandy", "Sample address, Peradeniya Road, Kandy"],
  ["Southern Coast Hospital", "Galle", "Sample address, Wakwella Road, Galle"],
  ["Northern Care Hospital", "Jaffna", "Sample address, Hospital Road, Jaffna"],
  ["Wayamba General Hospital", "Kurunegala", "Sample address, Colombo Road, Kurunegala"],
  ["Negombo Lagoon Hospital", "Gampaha", "Sample address, Main Street, Negombo"],
  ["Eastern Medical Centre", "Batticaloa", "Sample address, Trinco Road, Batticaloa"],
  ["Rajarata Teaching Hospital", "Anuradhapura", "Sample address, Maithripala Senanayake Mw, Anuradhapura"],
].map(([name, district, address], i) => ({ id: HOSP(i + 1), name, district, address }));

const specId = (name) => specialties.find((s) => s.nameEn === name).id;
const hospId = (name) => hospitals.find((h) => h.name === name).id;

const doctorRows = [
  ["Dr. Nimal Perera", "Cardiology", "Lanka Central Hospital", 18, 4500, "Consultant cardiologist focusing on hypertension, chest pain evaluation and preventive heart care."],
  ["Dr. Shalini Fernando", "Paediatrics", "Kandy City Medical Centre", 11, 3000, "Consultant paediatrician providing child wellness checks, vaccination advice and care for common childhood illnesses."],
  ["Dr. Arun Rajan", "Dermatology", "Northern Care Hospital", 9, 2800, "Dermatologist treating eczema, acne, psoriasis and skin allergies for all ages."],
  ["Dr. Kumudu Silva", "Neurology", "Lanka Central Hospital", 21, 5000, "Consultant neurologist with a special interest in headache, epilepsy and stroke follow-up."],
  ["Dr. Dilani Jayasinghe", "Obstetrics & Gynaecology", "Southern Coast Hospital", 14, 3500, "Consultant obstetrician and gynaecologist offering antenatal care and women's health services."],
  ["Dr. Suresh Nadarajah", "General Medicine", "Eastern Medical Centre", 8, 2200, "Physician managing diabetes, blood pressure, thyroid and general adult health."],
  ["Dr. Chaminda Wickrama", "ENT", "Kandy City Medical Centre", 12, 3300, "ENT surgeon handling hearing assessment, sinus problems and throat disorders."],
  ["Dr. Ruwan Bandara", "Orthopaedics", "Wayamba General Hospital", 16, 4000, "Orthopaedic surgeon treating joint pain, sports injuries and fractures."],
  ["Dr. Fathima Rizwan", "Psychiatry", "Lanka Central Hospital", 10, 3800, "Psychiatrist supporting anxiety, depression and sleep problems with a confidential, caring approach."],
  ["Dr. Priyanka Gunawardena", "Ophthalmology", "Negombo Lagoon Hospital", 13, 3200, "Eye specialist for cataract assessment, glaucoma screening and diabetic eye checks."],
  ["Dr. Kavitha Sivakumar", "Paediatrics", "Northern Care Hospital", 7, 2500, "Paediatrician caring for newborns and children, with a focus on nutrition and growth."],
  ["Dr. Mahesh Rathnayake", "Cardiology", "Rajarata Teaching Hospital", 15, 3600, "Cardiologist providing ECG review, heart failure care and cardiac risk assessment."],
  ["Dr. Ayesha Mohamed", "Dermatology", "Negombo Lagoon Hospital", 6, 2600, "Dermatologist with an interest in pigmentation, hair loss and cosmetic skin concerns."],
  ["Dr. Lasantha Herath", "General Medicine", "Wayamba General Hospital", 19, 2400, "Senior physician for chronic disease follow-up, fever and general health checks."],
  ["Dr. Tharindu Senanayake", "Orthopaedics", "Southern Coast Hospital", 9, 3700, "Orthopaedic surgeon focusing on knee and shoulder problems and post-injury rehabilitation."],
  ["Dr. Sanjeewa Abeysekara", "Neurology", "Kandy City Medical Centre", 17, 4600, "Neurologist managing migraine, nerve pain, Parkinson's disease and memory concerns."],
  ["Dr. Meera Thevarajah", "Neurology", "Northern Care Hospital", 12, 3900, "Consultant neurologist offering seizure care, EEG review and stroke rehabilitation planning."],
  ["Dr. Nadeesha Karunaratne", "Obstetrics & Gynaecology", "Lanka Central Hospital", 20, 4800, "Senior obstetrician and gynaecologist for high-risk pregnancy, fertility advice and menopause care."],
  ["Dr. Zainab Hameed", "Obstetrics & Gynaecology", "Eastern Medical Centre", 9, 3000, "Gynaecologist providing antenatal check-ups, family planning and adolescent health guidance."],
  ["Dr. Pradeep Liyanage", "ENT", "Southern Coast Hospital", 14, 3400, "ENT consultant for tonsil and adenoid problems, ear infections and voice disorders."],
  ["Dr. Gayani Dissanayake", "ENT", "Rajarata Teaching Hospital", 8, 2700, "ENT specialist treating allergies, nosebleeds, hearing loss and dizziness."],
  ["Dr. Roshan Ekanayake", "Psychiatry", "Kandy City Medical Centre", 15, 4000, "Psychiatrist experienced in mood disorders, stress management and addiction support."],
  ["Dr. Anushka de Mel", "Psychiatry", "Negombo Lagoon Hospital", 7, 3200, "Child and adolescent psychiatrist helping with attention, behaviour and learning difficulties."],
  ["Dr. Vijay Paramanathan", "Ophthalmology", "Northern Care Hospital", 18, 3500, "Ophthalmologist for cataract surgery assessment, retinal checks and vision problems."],
  ["Dr. Ishara Weerasinghe", "Ophthalmology", "Wayamba General Hospital", 10, 3000, "Eye surgeon focusing on children's eye health, squint and refractive errors."],
  ["Dr. Upul Jayawardena", "Cardiology", "Southern Coast Hospital", 22, 5200, "Interventional cardiologist for angiogram review, cholesterol management and post-stent care."],
  ["Dr. Hiruni Samarasinghe", "Paediatrics", "Lanka Central Hospital", 13, 3400, "Paediatrician with a special interest in childhood asthma, allergies and developmental checks."],
  ["Dr. Imran Farook", "Dermatology", "Kandy City Medical Centre", 11, 3100, "Dermatologist treating fungal infections, skin rashes, nail disorders and scars."],
  ["Dr. Sivapalan Kanagaratnam", "General Medicine", "Northern Care Hospital", 24, 2600, "Senior physician for elderly care, diabetes control and long-term medication reviews."],
  ["Dr. Chathura Gamage", "Orthopaedics", "Rajarata Teaching Hospital", 12, 3600, "Orthopaedic surgeon for back pain, osteoporosis, arthritis and fracture follow-up."],
];

const doctors = doctorRows.map(([name, spec, hosp, experienceYears, fee, bio], i) => ({
  id: DOC(i + 1),
  name,
  specialtyId: specId(spec),
  hospitalId: hospId(hosp),
  experienceYears,
  fee,
  bio,
  photoUrl: null,
  active: true,
}));

function buildAvailability() {
  const out = [];
  let n = 1;
  const add = (doctorId, weekday, startTime, endTime, slotMinutes) =>
    out.push({ id: id("a1000000", n++), doctorId, weekday, startTime, endTime, slotMinutes });
  for (let wd = 0; wd < 7; wd++) {
    add(DOC(1), wd, "09:00:00", "12:00:00", 15);
    add(DOC(1), wd, "16:00:00", "20:00:00", 15);
  }
  doctors.slice(1).forEach((d, i) => {
    const evening = i % 2 === 0;
    [i % 7, (i + 2) % 7, (i + 4) % 7].forEach((wd) =>
      add(d.id, wd, evening ? "16:00:00" : "08:30:00", evening ? "19:00:00" : "11:30:00", i % 3 === 0 ? 20 : 15),
    );
  });
  return out;
}

const addDays = (ymd, n) => {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function seed() {
  const existing = await prisma.doctor.count();
  if (existing > 0) {
    console.log("Doctors already exist, skipping seed");
    return;
  }

  await prisma.specialty.createMany({ data: specialties });
  await prisma.hospital.createMany({ data: hospitals });
  await prisma.doctor.createMany({ data: doctors });
  await prisma.availability.createMany({ data: buildAvailability() });

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  await prisma.blockedDate.create({
    data: {
      id: id("b1000000", 1),
      doctorId: DOC(1),
      blockedOn: addDays(today, 10),
      reason: "Medical conference",
    },
  });

  console.log(`Seeded ${specialties.length} specialties, ${hospitals.length} hospitals and ${doctors.length} doctors`);
}

async function seedStaff() {
  const existing = await prisma.staff.count();
  if (existing > 0) {
    console.log("Staff already exist, skipping staff seed");
    return;
  }

  const password = await bcrypt.hash("demo1234", 10);

  const doctorStaff = await prisma.staff.create({
    data: {
      firstName: "Nimal",
      lastName: "Perera",
      email: "doctor@mediflow.lk",
      password,
      role: "doctor",
    },
  });

  await prisma.staff.create({
    data: {
      firstName: "Demo",
      lastName: "Administrator",
      email: "admin@mediflow.lk",
      password,
      role: "admin",
    },
  });

  await prisma.doctor.update({
    where: { id: DOC(1) },
    data: { staffId: doctorStaff.id },
  });

  console.log("Seeded doctor and admin staff accounts");
}

seed()
  .then(seedStaff)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
