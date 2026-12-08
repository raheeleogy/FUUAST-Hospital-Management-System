/**
 * CENTRALIZED HOSPITAL INFORMATION & CONTENT CONFIGURATION
 * ---------------------------------------------------------
 * Edit this file to update the hospital name, address, phone,
 * email, logo path, hero text, about text, services, and facilities
 * across the entire website in one place.
 */

export const hospitalInfo = {
  name: 'Fuuast Medical Inventry',
  shortName: 'Fuuast Medical',
  tagline: 'Compassionate Care & Modern Medical Management',
  address: 'FUUAST University Islamabad, Pakistan',
  location: 'Islamabad, Pakistan',
  phone: '+92 3351989483',
  whatsappNumber: '923351989483',
  whatsappMessage:
    'Hello, I would like to get information about hospital services and appointments.',
  email: 'mraofficial000@gmail.com',
  website: 'https://fuuastmedical.pk',
  workingHours: 'Mon - Sat: 8:00 AM - 10:00 PM | Emergency: 24/7',
  logoPath: '/images/logo.png',

  // Google Maps embed URL centered on FUUAST University Islamabad
  mapEmbedUrl:
    'https://www.google.com/maps?q=Federal+Urdu+University+of+Arts,+Sciences+%26+Technology+Islamabad&output=embed',

  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://twitter.com',
  },

  hero: {
    badge: 'FUUAST University Islamabad Healthcare Center',
    headline: 'Quality Healthcare & Smart Medical Inventory Management',
    subtext:
      'Providing trusted medical consultations, emergency care, diagnostics, pharmacy services, and organized digital healthcare for students, faculty, and families in Islamabad.',
    // Royalty-free hospital background photo (local override possible in /images/hospital/)
    backgroundImage:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80',
  },

  about: {
    title: 'Committed to Accessible, Reliable Healthcare in Islamabad',
    summary:
      'Fuuast Medical Inventry combines experienced medical professionals with a modern Hospital & Medical Inventory Management System to ensure timely patient care, accurate diagnostics, and uninterrupted medicine availability.',
    highlights: [
      {
        title: 'Comprehensive Hospital Services',
        text: 'From routine outpatient checkups to 24/7 emergency response, laboratory diagnostics, and in-house pharmacy support under one roof.',
      },
      {
        title: 'Patient-First Care',
        text: 'Dedicated physicians, organized appointment scheduling, and transparent medical records designed around patient comfort and safety.',
      },
      {
        title: 'Modern Medical Facilities',
        text: 'Equipped consultation rooms, diagnostic laboratory equipment, and temperature-monitored pharmacy storage.',
      },
      {
        title: 'Professional Healthcare Management',
        text: 'Real-time medical inventory tracking, batch/expiry monitoring, and coordinated staff portals eliminate delays and stockouts.',
      },
    ],
    commitment:
      'Our commitment is to uphold clinical excellence, ethical medical practices, and efficient digital hospital operations for every visitor.',
    image:
      'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80',
  },

  services: [
    {
      id: 'general-consultation',
      title: 'General Consultation',
      icon: 'Stethoscope',
      description:
        'Experienced physicians providing thorough clinical evaluations, preventive checkups, and personalized treatment plans.',
    },
    {
      id: 'emergency-care',
      title: 'Emergency Care',
      icon: 'Ambulance',
      description:
        'Round-the-clock urgent trauma stabilization, acute medical care, and immediate triage support.',
    },
    {
      id: 'laboratory-services',
      title: 'Laboratory Services',
      icon: 'FlaskConical',
      description:
        'Reliable blood chemistry, hematology, pathology, and rapid diagnostic testing with digital result tracking.',
    },
    {
      id: 'pharmacy',
      title: 'Pharmacy',
      icon: 'Pill',
      description:
        'Authorized hospital pharmacy stocking quality-verified prescription medicines synced directly with inventory.',
    },
    {
      id: 'medical-checkups',
      title: 'Medical Checkups',
      icon: 'HeartPulse',
      description:
        'Routine student, staff, and family wellness screenings including blood pressure, glucose, and cardiac checks.',
    },
    {
      id: 'patient-management',
      title: 'Patient Management',
      icon: 'Users',
      description:
        'Centralized digital patient profiles, visit history, lab records, and billing invoices in a secure portal.',
    },
    {
      id: 'appointment-management',
      title: 'Appointment Management',
      icon: 'CalendarCheck',
      description:
        'Convenient online appointment booking with receptionist/admin review, confirmation, and instant email alerts.',
    },
    {
      id: 'medical-inventory',
      title: 'Medical Inventory',
      icon: 'Boxes',
      description:
        'Real-time tracking of medicines, surgical supplies, stock levels, batch numbers, and expiry alerts.',
    },
  ],

  facilities: [
    {
      title: 'Modern Medical Equipment',
      description: 'Calibrated diagnostic monitors, ECG machines, and emergency resuscitation gear.',
      image:
        'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Patient Care Facilities',
      description: 'Clean, comfortable outpatient waiting lounges and observation recovery bays.',
      image:
        'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Diagnostic Laboratory',
      description: 'In-house clinical lab for fast blood counts, lipid profiles, and glucose testing.',
      image:
        'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Hospital Pharmacy',
      description: 'Well-stocked dispensary with batch and expiry verification for safe medication.',
      image:
        'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Emergency Services',
      description: 'Dedicated emergency care bay ready 24/7 for urgent medical interventions.',
      image:
        'https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Consultation Rooms',
      description: 'Private, hygienic specialist rooms designed for focused doctor-patient visits.',
      image:
        'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=900&q=80',
    },
  ],
};
