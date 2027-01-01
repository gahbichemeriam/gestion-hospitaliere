/**
 * seed.js — Données de démonstration
 * Commande : node server/seed.js
 *
 * Ce script vide toutes les collections (sauf l'admin existant)
 * puis insère des médecins, patients, services, profils,
 * rendez-vous et consultations réalistes.
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';

import User         from './models/userModel.js';
import Profile      from './models/profileModel.js';
import Service      from './models/serviceModel.js';
import RendezVous   from './models/rendezVousModel.js';
import Consultation from './models/consultationModel.js';

/* ── connexion ──────────────────────────────────────────────── */
await connectDB(process.env.MONGO_URI);
console.log('✔ Connecté à MongoDB\n');

/* ── nettoyage (on garde l'admin) ──────────────────────────── */
await Consultation.deleteMany({});
await RendezVous.deleteMany({});
await Service.deleteMany({});
await Profile.deleteMany({});
await User.deleteMany({ role: { $ne: 'admin' } });
console.log('✔ Collections nettoyées\n');

/* ── hash commun ─────────────────────────────────────────────── */
const hash = (pwd) => bcrypt.hash(pwd, 10);

/* ══════════════════════════════════════════════════════════════
   1. MÉDECINS
═══════════════════════════════════════════════════════════════ */
const medecinsData = [
  { nom: 'Dr. Sami Hamdi',     email: 'sami.hamdi@hopital.tn',     specialite: 'Cardiologie'     },
  { nom: 'Dr. Leila Mansour',  email: 'leila.mansour@hopital.tn',  specialite: 'Pédiatrie'       },
  { nom: 'Dr. Karim Baccar',   email: 'karim.baccar@hopital.tn',   specialite: 'Orthopédie'      },
  { nom: 'Dr. Nadia Trabelsi', email: 'nadia.trabelsi@hopital.tn', specialite: 'Neurologie'      },
  { nom: 'Dr. Youssef Gara',   email: 'youssef.gara@hopital.tn',   specialite: 'Dermatologie'    },
  { nom: 'Dr. Amira Slama',    email: 'amira.slama@hopital.tn',    specialite: 'Ophtalmologie'   },
];

const medecins = await User.insertMany(
  await Promise.all(
    medecinsData.map(async (m) => ({
      nom: m.nom,
      email: m.email,
      password: await hash('medecin123'),
      role: 'medecin',
    }))
  )
);

// Profils médecins
await Profile.insertMany(
  medecins.map((m, i) => ({
    user: m._id,
    telephone: `2${String(i + 1).padStart(7, '0')}`,
    adresse: `Hôpital Central, Sousse`,
    specialite: medecinsData[i].specialite,
    dateNaissance: new Date(`197${i + 2}-0${i + 1}-15`),
  }))
);

console.log(`✔ ${medecins.length} médecins insérés`);

/* ══════════════════════════════════════════════════════════════
   2. PATIENTS
═══════════════════════════════════════════════════════════════ */
const patientsData = [
  { nom: 'Mohamed Ben Ali',    email: 'mohamed.benali@gmail.com',  telephone: '22334455', adresse: 'Rue de la Liberté, Tunis',     dob: '1990-03-12' },
  { nom: 'Fatima Zahra',       email: 'fatima.zahra@gmail.com',    telephone: '55667788', adresse: 'Avenue Bourguiba, Sfax',        dob: '1985-07-22' },
  { nom: 'Ahmed Chebbi',       email: 'ahmed.chebbi@gmail.com',    telephone: '99001122', adresse: 'Cité Ennasr, Ariana',           dob: '1998-11-05' },
  { nom: 'Sonia Dridi',        email: 'sonia.dridi@gmail.com',     telephone: '33445566', adresse: 'Quartier des Roses, Sousse',    dob: '1992-01-30' },
  { nom: 'Khaled Mzabi',       email: 'khaled.mzabi@gmail.com',    telephone: '77889900', adresse: 'Rue Ibn Khaldoun, Kairouan',    dob: '1978-09-17' },
  { nom: 'Ines Bouaziz',       email: 'ines.bouaziz@gmail.com',    telephone: '44556677', adresse: 'Cité Olympique, Bizerte',       dob: '2000-04-08' },
  { nom: 'Rami Gharbi',        email: 'rami.gharbi@gmail.com',     telephone: '66778899', adresse: 'Avenue de la Paix, Monastir',  dob: '1995-12-25' },
];

const patients = await User.insertMany(
  await Promise.all(
    patientsData.map(async (p) => ({
      nom: p.nom,
      email: p.email,
      password: await hash('patient123'),
      role: 'patient',
    }))
  )
);

await Profile.insertMany(
  patients.map((p, i) => ({
    user: p._id,
    telephone: patientsData[i].telephone,
    adresse:   patientsData[i].adresse,
    dateNaissance: new Date(patientsData[i].dob),
  }))
);

console.log(`✔ ${patients.length} patients insérés`);

/* ══════════════════════════════════════════════════════════════
   3. SERVICES (relation N:N avec médecins)
═══════════════════════════════════════════════════════════════ */
const [m0, m1, m2, m3, m4, m5] = medecins;

const servicesData = [
  { nom: 'Cardiologie',   description: 'Maladies du cœur et des vaisseaux sanguins', medecins: [m0._id, m3._id] },
  { nom: 'Pédiatrie',     description: 'Soins médicaux dédiés aux enfants',           medecins: [m1._id]         },
  { nom: 'Orthopédie',    description: 'Troubles des os, muscles et articulations',   medecins: [m2._id, m0._id] },
  { nom: 'Neurologie',    description: 'Maladies du système nerveux',                 medecins: [m3._id]         },
  { nom: 'Dermatologie',  description: 'Maladies de la peau',                         medecins: [m4._id, m5._id] },
  { nom: 'Ophtalmologie', description: 'Soins de la vision et des yeux',              medecins: [m5._id]         },
];

const services = await Service.insertMany(servicesData);
console.log(`✔ ${services.length} services insérés`);

/* ══════════════════════════════════════════════════════════════
   4. RENDEZ-VOUS
═══════════════════════════════════════════════════════════════ */
// Génère une date future/passée propre (minutes à 00 ou 30)
const date = (daysOffset, hour, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const [sCard, sPed, sOrtho, sNeuro, sDerm, sOphta] = services;
const [p0, p1, p2, p3, p4, p5, p6] = patients;

const rdvData = [
  // ── Passés terminés ──
  { patient: p0._id, medecin: m0._id, service: sCard._id,  date: date(-10, 9,  0),  motif: 'Douleur thoracique récurrente',         statut: 'termine' },
  { patient: p1._id, medecin: m1._id, service: sPed._id,   date: date(-8,  10, 30), motif: 'Fièvre persistante chez enfant',         statut: 'termine' },
  { patient: p2._id, medecin: m2._id, service: sOrtho._id, date: date(-5,  14, 0),  motif: 'Fracture poignet droit',                 statut: 'termine' },
  { patient: p3._id, medecin: m3._id, service: sNeuro._id, date: date(-3,  11, 0),  motif: 'Migraines chroniques',                  statut: 'termine' },
  { patient: p4._id, medecin: m4._id, service: sDerm._id,  date: date(-2,  15, 30), motif: 'Éruption cutanée inexpliquée',           statut: 'termine' },
  // ── Passés annulés ──
  { patient: p5._id, medecin: m5._id, service: sOphta._id, date: date(-6,  9,  30), motif: 'Baisse de vision subite',               statut: 'annule'  },
  { patient: p6._id, medecin: m0._id, service: sCard._id,  date: date(-4,  16, 0),  motif: 'Bilan cardiovasculaire annuel',          statut: 'annule'  },
  // ── Futurs confirmés ──
  { patient: p0._id, medecin: m1._id, service: sPed._id,   date: date(1,   9,  0),  motif: 'Suivi pédiatrique enfant 3 ans',         statut: 'confirme'},
  { patient: p1._id, medecin: m2._id, service: sOrtho._id, date: date(2,   10, 30), motif: 'Contrôle post-opératoire hanche',        statut: 'confirme'},
  { patient: p2._id, medecin: m5._id, service: sOphta._id, date: date(3,   14, 0),  motif: 'Contrôle de la vue',                    statut: 'confirme'},
  // ── Futurs en attente ──
  { patient: p3._id, medecin: m4._id, service: sDerm._id,  date: date(4,   11, 0),  motif: 'Acné sévère, besoin de traitement',      statut: 'en_attente'},
  { patient: p4._id, medecin: m3._id, service: sNeuro._id, date: date(5,   9,  30), motif: 'Tremblements inexpliqués',               statut: 'en_attente'},
  { patient: p5._id, medecin: m0._id, service: sCard._id,  date: date(6,   15, 0),  motif: 'Hypertension artérielle',               statut: 'en_attente'},
  { patient: p6._id, medecin: m1._id, service: sPed._id,   date: date(7,   10, 0),  motif: 'Vaccination rappel',                    statut: 'en_attente'},
  { patient: p0._id, medecin: m4._id, service: sDerm._id,  date: date(9,   11, 30), motif: 'Contrôle grain de beauté suspect',       statut: 'en_attente'},
];

const rdvs = await RendezVous.insertMany(rdvData);
console.log(`✔ ${rdvs.length} rendez-vous insérés`);

/* ══════════════════════════════════════════════════════════════
   5. CONSULTATIONS (uniquement pour les rdv terminés)
═══════════════════════════════════════════════════════════════ */
const termines = rdvs.filter((r) => r.statut === 'termine');

const consultationsData = [
  {
    rendezVous:  termines[0]._id,
    compteRendu: 'Patient présentant des douleurs thoraciques à l\'effort. ECG réalisé, résultats normaux.',
    diagnostic:  'Angine de poitrine stable',
    ordonnance:  'Aspirine 100mg 1×/j, Atorvastatine 20mg 1×/j au coucher. Repos 1 semaine.',
  },
  {
    rendezVous:  termines[1]._id,
    compteRendu: 'Enfant de 4 ans avec fièvre à 39°C depuis 3 jours. Gorge légèrement inflammée.',
    diagnostic:  'Angine bactérienne',
    ordonnance:  'Amoxicilline 500mg 2×/j pendant 7 jours, Paracétamol 250mg si fièvre > 38.5°C.',
  },
  {
    rendezVous:  termines[2]._id,
    compteRendu: 'Fracture de Pouteau-Colles du poignet droit. Radio confirmée. Plâtre posé.',
    diagnostic:  'Fracture du radius distal droit',
    ordonnance:  'Ibuprofène 400mg 3×/j pendant 5 jours, Contrôle radiologique dans 3 semaines.',
  },
  {
    rendezVous:  termines[3]._id,
    compteRendu: 'Migraines invalidantes 3 à 4 fois par semaine. Pas d\'aura. Bilan neurologique normal.',
    diagnostic:  'Migraine sans aura chronique',
    ordonnance:  'Sumatriptan 50mg à la crise, Propranolol 40mg 2×/j en traitement de fond.',
  },
  {
    rendezVous:  termines[4]._id,
    compteRendu: 'Plaques érythémateuses sur les avant-bras et le dos. Prurit modéré. Absence d\'antécédents familiaux.',
    diagnostic:  'Dermatite atopique modérée',
    ordonnance:  'Crème hydrocortisone 1% 2×/j pendant 10 jours, Cétirizine 10mg 1×/j le soir.',
  },
];

await Consultation.insertMany(consultationsData);
console.log(`✔ ${consultationsData.length} consultations insérées`);

/* ── résumé ─────────────────────────────────────────────────── */
console.log('\n══════════════════════════════════════════');
console.log('  Seed terminé avec succès !');
console.log('══════════════════════════════════════════');
console.log('\n  Comptes de connexion :');
console.log('  ┌───────────────────────────────────────────────────────┐');
console.log('  │ ADMIN    admin@hopital.tn          / admin            │');
console.log('  │ MÉDECIN  sami.hamdi@hopital.tn     / medecin123       │');
console.log('  │ MÉDECIN  leila.mansour@hopital.tn  / medecin123       │');
console.log('  │ PATIENT  mohamed.benali@gmail.com  / patient123       │');
console.log('  │ PATIENT  fatima.zahra@gmail.com    / patient123       │');
console.log('  └───────────────────────────────────────────────────────┘\n');

await mongoose.disconnect();
