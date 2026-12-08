const mongoose = require('mongoose');

const hospitalSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    hospitalName: { type: String, default: 'Fuuast Medical Inventry' },
    tagline: { type: String, default: 'Compassionate Care & Modern Medical Management' },
    address: { type: String, default: 'FUUAST University Islamabad, Pakistan' },
    location: { type: String, default: 'Islamabad, Pakistan' },
    phone: { type: String, default: '+92 3351989483' },
    whatsappNumber: { type: String, default: '923351989483' },
    email: { type: String, default: 'mraofficial000@gmail.com' },
    website: { type: String, default: 'https://fuuastmedical.pk' },
    workingHours: { type: String, default: 'Mon - Sat: 8:00 AM - 10:00 PM | Emergency: 24/7' },
    heroHeadline: {
      type: String,
      default: 'Quality Healthcare & Smart Medical Inventory Management',
    },
    heroSubtext: {
      type: String,
      default:
        'Serving students, faculty, and families at FUUAST University Islamabad with trusted physicians, modern diagnostics, pharmacy services, and seamless digital care.',
    },
    aboutSummary: {
      type: String,
      default:
        'Fuuast Medical Inventry is a comprehensive healthcare facility and hospital management center dedicated to delivering accessible, patient-first medical services in Islamabad.',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HospitalSetting', hospitalSettingSchema);
