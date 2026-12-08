const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Supplier = require('../models/Supplier');
const Inventory = require('../models/Inventory');
const StockTransaction = require('../models/StockTransaction');
const Medicine = require('../models/Medicine');
const LaboratoryTest = require('../models/LaboratoryTest');
const LabRequest = require('../models/LabRequest');
const Invoice = require('../models/Invoice');
const HospitalSetting = require('../models/HospitalSetting');
const Notification = require('../models/Notification');
const hospitalConfig = require('../config/hospitalConfig');

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Seeding Fuuast Medical Inventry database...');

    // 1. Hospital Settings
    await HospitalSetting.findOneAndUpdate(
      { key: 'primary' },
      {
        key: 'primary',
        ...hospitalConfig,
      },
      { upsert: true, new: true }
    );

    // 2. Demo & Admin Users (only create if not existing)
    const ensureUser = async ({ name, email, password, phone, role }) => {
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({ name, email, password, phone, role });
        console.log(`Created ${role} user: ${email}`);
      }
      return user;
    };

    const adminUser = await ensureUser({
      name: process.env.ADMIN_NAME || 'System Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@fuuastmedical.pk',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      phone: '+92 3351989483',
      role: 'Admin',
    });

    const doctorUser1 = await ensureUser({
      name: 'Dr. Usman Tariq',
      email: 'doctor@fuuastmedical.pk',
      password: 'Password@123',
      phone: '+92 3001112233',
      role: 'Doctor',
    });

    const doctorUser2 = await ensureUser({
      name: 'Dr. Ayesha Siddiqui',
      email: 'ayesha.cardio@fuuastmedical.pk',
      password: 'Password@123',
      phone: '+92 3002223344',
      role: 'Doctor',
    });

    const receptionistUser = await ensureUser({
      name: 'Sana Mir (Receptionist)',
      email: 'reception@fuuastmedical.pk',
      password: 'Password@123',
      phone: '+92 3004445566',
      role: 'Receptionist',
    });

    const inventoryUser = await ensureUser({
      name: 'Hamza Khan (Inventory Staff)',
      email: 'inventory@fuuastmedical.pk',
      password: 'Password@123',
      phone: '+92 3007778899',
      role: 'Inventory Staff',
    });

    const patientUser = await ensureUser({
      name: 'Ali Raza',
      email: 'patient@fuuastmedical.pk',
      password: 'Password@123',
      phone: '+92 3129998877',
      role: 'Patient',
    });

    // 3. Departments
    const deptData = [
      {
        name: 'General Medicine',
        code: 'GENM',
        description: 'Comprehensive primary healthcare, chronic illness management, and routine medical checkups.',
        headOfDepartment: 'Dr. Usman Tariq',
      },
      {
        name: 'Cardiology',
        code: 'CARD',
        description: 'Heart health diagnostics, ECG monitoring, hypertension care, and cardiovascular consultations.',
        headOfDepartment: 'Dr. Ayesha Siddiqui',
      },
      {
        name: 'Neurology',
        code: 'NEUR',
        description: 'Diagnosis and treatment for neurological disorders, migraines, and nervous system care.',
        headOfDepartment: 'Dr. Kamran Malik',
      },
      {
        name: 'Orthopedics',
        code: 'ORTH',
        description: 'Bone, joint, sports injury, and musculoskeletal rehabilitation services.',
        headOfDepartment: 'Dr. Farhan Ahmed',
      },
      {
        name: 'Pediatrics',
        code: 'PEDI',
        description: 'Dedicated medical care, immunizations, and growth monitoring for infants and children.',
        headOfDepartment: 'Dr. Hina Javed',
      },
      {
        name: 'Dermatology',
        code: 'DERM',
        description: 'Clinical skin care, allergy evaluation, and dermatological treatment services.',
        headOfDepartment: 'Dr. Zara Qureshi',
      },
      {
        name: 'Gynecology',
        code: 'GYNE',
        description: 'Women’s health, maternal care, and specialized gynecological consultations.',
        headOfDepartment: 'Dr. Nida Farooq',
      },
      {
        name: 'Emergency Department',
        code: 'EMER',
        description: '24/7 urgent trauma response, stabilization, and acute emergency medical care.',
        headOfDepartment: 'Dr. Salman Haider',
      },
      {
        name: 'Laboratory',
        code: 'LABS',
        description: 'Accurate blood chemistry, pathology, microbiology, and rapid diagnostic testing.',
        headOfDepartment: 'Dr. Tariq Mehmood',
      },
    ];

    const departments = {};
    for (const d of deptData) {
      let existing = await Department.findOne({ name: d.name });
      if (!existing) {
        existing = await Department.create(d);
      }
      departments[d.name] = existing;
    }

    // 4. Doctors
    if ((await Doctor.countDocuments()) === 0) {
      await Doctor.insertMany([
        {
          doctorId: 'DOC-0001',
          user: doctorUser1._id,
          fullName: 'Dr. Usman Tariq',
          email: 'doctor@fuuastmedical.pk',
          phone: '+92 3001112233',
          specialization: 'Internal Medicine Specialist',
          department: departments['General Medicine']._id,
          qualification: 'MBBS, FCPS (Medicine)',
          experience: 11,
          consultationFee: 1500,
          availability: {
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            startTime: '09:00',
            endTime: '16:00',
            status: 'Available',
          },
          bio: 'Senior physician specializing in preventive care, diabetes, and infectious diseases.',
        },
        {
          doctorId: 'DOC-0002',
          user: doctorUser2._id,
          fullName: 'Dr. Ayesha Siddiqui',
          email: 'ayesha.cardio@fuuastmedical.pk',
          phone: '+92 3002223344',
          specialization: 'Consultant Cardiologist',
          department: departments['Cardiology']._id,
          qualification: 'MBBS, FCPS (Cardiology)',
          experience: 9,
          consultationFee: 2500,
          availability: {
            days: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
            startTime: '10:00',
            endTime: '17:00',
            status: 'Available',
          },
          bio: 'Expert in clinical cardiology, echocardiography, and preventive heart health.',
        },
        {
          doctorId: 'DOC-0003',
          fullName: 'Dr. Kamran Malik',
          email: 'kamran.neuro@fuuastmedical.pk',
          phone: '+92 3015556677',
          specialization: 'Neurologist',
          department: departments['Neurology']._id,
          qualification: 'MBBS, MD (Neurology)',
          experience: 12,
          consultationFee: 2500,
          availability: {
            days: ['Tuesday', 'Thursday', 'Saturday'],
            startTime: '11:00',
            endTime: '18:00',
            status: 'Available',
          },
          bio: 'Focused on headache management, epilepsy, and neuromuscular care.',
        },
        {
          doctorId: 'DOC-0004',
          fullName: 'Dr. Farhan Ahmed',
          email: 'farhan.ortho@fuuastmedical.pk',
          phone: '+92 3028889900',
          specialization: 'Orthopedic Surgeon',
          department: departments['Orthopedics']._id,
          qualification: 'MBBS, MS (Orthopedics)',
          experience: 8,
          consultationFee: 2000,
          availability: {
            days: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
            startTime: '09:30',
            endTime: '15:30',
            status: 'Available',
          },
          bio: 'Specializes in fracture care, joint pain therapy, and sports injury recovery.',
        },
        {
          doctorId: 'DOC-0005',
          fullName: 'Dr. Hina Javed',
          email: 'hina.peds@fuuastmedical.pk',
          phone: '+92 3334445511',
          specialization: 'Consultant Pediatrician',
          department: departments['Pediatrics']._id,
          qualification: 'MBBS, DCH, FCPS (Pediatrics)',
          experience: 7,
          consultationFee: 1800,
          availability: {
            days: ['Monday', 'Tuesday', 'Wednesday', 'Friday', 'Saturday'],
            startTime: '09:00',
            endTime: '14:00',
            status: 'Available',
          },
          bio: 'Committed to compassionate pediatric care, nutrition, and childhood vaccination.',
        },
        {
          doctorId: 'DOC-0006',
          fullName: 'Dr. Zara Qureshi',
          email: 'zara.derm@fuuastmedical.pk',
          phone: '+92 3347771122',
          specialization: 'Dermatologist',
          department: departments['Dermatology']._id,
          qualification: 'MBBS, FCPS (Dermatology)',
          experience: 6,
          consultationFee: 1800,
          availability: {
            days: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
            startTime: '12:00',
            endTime: '19:00',
            status: 'Available',
          },
          bio: 'Provides evidence-based clinical dermatology and skin allergy care.',
        },
      ]);
    }

    const firstDoctor = await Doctor.findOne({ doctorId: 'DOC-0001' });
    const secondDoctor = await Doctor.findOne({ doctorId: 'DOC-0002' });

    // 5. Patients
    if ((await Patient.countDocuments()) === 0) {
      await Patient.insertMany([
        {
          patientId: 'PAT-2026-0001',
          user: patientUser._id,
          fullName: 'Ali Raza',
          email: 'patient@fuuastmedical.pk',
          phone: '+92 3129998877',
          age: 24,
          gender: 'Male',
          bloodGroup: 'B+',
          address: 'G-7/1, Islamabad, Pakistan',
          emergencyContact: '+92 3001234567',
          registeredBy: adminUser._id,
        },
        {
          patientId: 'PAT-2026-0002',
          fullName: 'Fatima Noor',
          email: 'fatima.noor@example.com',
          phone: '+92 3214567890',
          age: 31,
          gender: 'Female',
          bloodGroup: 'O+',
          address: 'F-10 Markaz, Islamabad',
          emergencyContact: '+92 3017654321',
          registeredBy: receptionistUser._id,
        },
      ]);
    }

    const samplePatient1 = await Patient.findOne({ patientId: 'PAT-2026-0001' });
    const samplePatient2 = await Patient.findOne({ patientId: 'PAT-2026-0002' });

    // 6. Suppliers, Inventory & Medicines
    if ((await Supplier.countDocuments()) === 0) {
      const sup1 = await Supplier.create({
        name: 'Islamabad Pharma Distributors',
        contactPerson: 'Rashid Mehmood',
        phone: '+92 51 2233445',
        email: 'orders@isbpharma.pk',
        address: 'Industrial Area I-9, Islamabad',
      });
      const sup2 = await Supplier.create({
        name: 'MedEquip Pakistan Pvt Ltd',
        contactPerson: 'Nadia Khan',
        phone: '+92 51 8899001',
        email: 'sales@medequip.pk',
        address: 'Blue Area, Islamabad',
      });

      const futureLong = new Date();
      futureLong.setMonth(futureLong.getMonth() + 14);
      const futureNear = new Date();
      futureNear.setDate(futureNear.getDate() + 15);
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);

      const invItems = await Inventory.insertMany([
        {
          itemId: 'INV-0001',
          itemName: 'Panadol 500mg (Paracetamol)',
          category: 'Medicine',
          description: 'Pain reliever and fever reducer tablets',
          manufacturer: 'GSK Pakistan',
          supplier: sup1._id,
          supplierName: sup1.name,
          quantity: 450,
          unit: 'Tablets',
          reorderLevel: 100,
          purchasePrice: 3,
          sellingPrice: 5,
          batchNumber: 'GSK-2026-A1',
          expiryDate: futureLong,
        },
        {
          itemId: 'INV-0002',
          itemName: 'Augmentin 625mg (Amoxicillin)',
          category: 'Medicine',
          description: 'Broad-spectrum antibiotic',
          manufacturer: 'GSK Pakistan',
          supplier: sup1._id,
          supplierName: sup1.name,
          quantity: 18,
          unit: 'Tablets',
          reorderLevel: 40,
          purchasePrice: 35,
          sellingPrice: 48,
          batchNumber: 'AUG-2026-B4',
          expiryDate: futureLong,
        },
        {
          itemId: 'INV-0003',
          itemName: 'Brufen 400mg (Ibuprofen)',
          category: 'Medicine',
          description: 'Anti-inflammatory analgesic',
          manufacturer: 'Abbott',
          supplier: sup1._id,
          supplierName: sup1.name,
          quantity: 120,
          unit: 'Tablets',
          reorderLevel: 50,
          purchasePrice: 6,
          sellingPrice: 10,
          batchNumber: 'ABT-2026-C2',
          expiryDate: futureNear,
        },
        {
          itemId: 'INV-0004',
          itemName: 'Sterile Surgical Gloves (Medium)',
          category: 'Surgical Supplies',
          description: 'Latex powder-free sterile gloves',
          manufacturer: 'MedSafe',
          supplier: sup2._id,
          supplierName: sup2.name,
          quantity: 15,
          unit: 'Boxes',
          reorderLevel: 25,
          purchasePrice: 650,
          sellingPrice: 800,
          batchNumber: 'MS-9921',
          expiryDate: futureLong,
        },
        {
          itemId: 'INV-0005',
          itemName: 'Ciprofloxacin Eye Drops 5ml',
          category: 'Medicine',
          description: 'Ophthalmic antibiotic solution',
          manufacturer: 'Sante Pharma',
          supplier: sup1._id,
          supplierName: sup1.name,
          quantity: 12,
          unit: 'Bottles',
          reorderLevel: 10,
          purchasePrice: 120,
          sellingPrice: 160,
          batchNumber: 'SNT-2024-X9',
          expiryDate: pastDate,
        },
      ]);

      await StockTransaction.insertMany(
        invItems.map((item) => ({
          inventoryItem: item._id,
          itemName: item.itemName,
          transactionType: 'Purchase',
          quantity: item.quantity,
          previousStock: 0,
          newStock: item.quantity,
          reason: 'Initial hospital inventory setup',
          performedBy: inventoryUser._id,
          performedByName: inventoryUser.name,
        }))
      );

      await Medicine.insertMany([
        {
          medicineCode: 'MED-0001',
          inventoryItem: invItems[0]._id,
          genericName: 'Paracetamol',
          brandName: 'Panadol',
          category: 'Antipyretic',
          dosageForm: 'Tablet',
          strength: '500mg',
          prescriptionRequired: false,
          instructions: '1-2 tablets every 6-8 hours after meal',
        },
        {
          medicineCode: 'MED-0002',
          inventoryItem: invItems[1]._id,
          genericName: 'Amoxicillin + Clavulanic Acid',
          brandName: 'Augmentin',
          category: 'Antibiotic',
          dosageForm: 'Tablet',
          strength: '625mg',
          prescriptionRequired: true,
          instructions: 'Twice daily for 5-7 days as prescribed',
        },
        {
          medicineCode: 'MED-0003',
          inventoryItem: invItems[2]._id,
          genericName: 'Ibuprofen',
          brandName: 'Brufen',
          category: 'Analgesic',
          dosageForm: 'Tablet',
          strength: '400mg',
          prescriptionRequired: false,
          instructions: 'Take after meals for pain or inflammation',
        },
      ]);
    }

    // 7. Laboratory Tests & Requests
    if ((await LaboratoryTest.countDocuments()) === 0) {
      const tests = await LaboratoryTest.insertMany([
        {
          testCode: 'TEST-0001',
          testName: 'Complete Blood Count (CBC)',
          category: 'Hematology',
          sampleType: 'Whole Blood (EDTA)',
          normalRange: 'WBC: 4.0-11.0 x10^9/L | Hb: 12-17 g/dL',
          price: 900,
          description: 'Evaluates red blood cells, white blood cells, and platelets.',
        },
        {
          testCode: 'TEST-0002',
          testName: 'Fasting Blood Glucose',
          category: 'Biochemistry',
          sampleType: 'Blood Plasma',
          normalRange: '70 - 99 mg/dL',
          price: 500,
          description: 'Measures fasting blood sugar levels for diabetes screening.',
        },
        {
          testCode: 'TEST-0003',
          testName: 'Lipid Profile',
          category: 'Biochemistry',
          sampleType: 'Serum',
          normalRange: 'Total Cholesterol < 200 mg/dL',
          price: 1800,
          description: 'Cholesterol, HDL, LDL, and triglycerides panel.',
        },
      ]);

      if (samplePatient1 && firstDoctor) {
        await LabRequest.create({
          requestId: 'LAB-2026-0001',
          patient: samplePatient1._id,
          patientName: samplePatient1.fullName,
          doctor: firstDoctor._id,
          test: tests[0]._id,
          testName: tests[0].testName,
          status: 'Completed',
          resultSummary: 'Normal CBC Parameters',
          resultDetails: 'Hemoglobin: 14.5 g/dL, WBC: 6.8 x10^9/L, Platelets: 245 x10^9/L',
          completedAt: new Date(),
          requestedBy: doctorUser1._id,
        });
      }
    }

    // 8. Sample Appointments
    if ((await Appointment.countDocuments()) === 0 && firstDoctor && secondDoctor) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 2);

      await Appointment.insertMany([
        {
          appointmentRef: 'APT-2026-0001',
          patient: samplePatient1?._id,
          user: patientUser._id,
          patientName: 'Ali Raza',
          email: 'patient@fuuastmedical.pk',
          phone: '+92 3129998877',
          gender: 'Male',
          age: 24,
          department: departments['General Medicine']._id,
          doctor: firstDoctor._id,
          appointmentDate: tomorrow,
          preferredTime: '10:30 AM',
          confirmedDate: tomorrow,
          confirmedTime: '10:30 AM',
          reason: 'Seasonal fever and routine general health checkup',
          status: 'Confirmed',
          remarks: 'Confirmed at Reception Desk',
          createdBy: patientUser._id,
        },
        {
          appointmentRef: 'APT-2026-0002',
          patient: samplePatient2?._id,
          patientName: 'Fatima Noor',
          email: 'fatima.noor@example.com',
          phone: '+92 3214567890',
          gender: 'Female',
          age: 31,
          department: departments['Cardiology']._id,
          doctor: secondDoctor._id,
          appointmentDate: dayAfter,
          preferredTime: '02:00 PM',
          reason: 'Blood pressure monitoring and ECG consultation',
          status: 'Pending',
        },
      ]);
    }

    // 9. Sample Invoice
    if ((await Invoice.countDocuments()) === 0 && samplePatient1) {
      await Invoice.create({
        invoiceNumber: 'BILL-2026-0001',
        patient: samplePatient1._id,
        patientName: samplePatient1.fullName,
        consultationCharges: 1500,
        laboratoryCharges: 900,
        medicineCharges: 250,
        discount: 0,
        totalAmount: 2650,
        paidAmount: 2650,
        paymentStatus: 'Paid',
        notes: 'OPD Consultation + CBC Lab Test + Prescribed Medicines',
        createdBy: receptionistUser._id,
      });
    }

    // 10. Sample Notification
    if ((await Notification.countDocuments()) === 0) {
      await Notification.create({
        targetRole: 'Admin',
        title: 'System Ready',
        message: 'Fuuast Medical Inventry database seeded successfully with demo data.',
        type: 'System',
      });
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
