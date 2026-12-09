// ============================================================
// MediFind sample data and helper functions
//
// The backend (Node.js + Express) is not ready yet, so every page
// reads from the lists in this file. When the backend team gives us
// the API, we replace these lists with fetch() calls.
//
// Things the user creates (reservations, alerts, recent searches)
// are saved in the browser with localStorage, so they are still
// there when you move to another page or refresh.
// ============================================================


// For demos and presentations: add ?reset to any address (e.g. home.html?reset)
// to delete everything saved and start again with the sample data.
// (This must stay at the top, before any saved list is read.)
if (new URLSearchParams(window.location.search).has('reset')) {
  localStorage.clear();
}


// ---------- Medicines (the MediFind catalogue) ----------
// needsPrescription: true means the patient must upload a prescription photo.
// alsoSearched: common misspellings and local names, so search still finds the medicine.
// The admin can add medicines, so the list is saved in the browser
// (see "const medicines = loadList(...)" just below the list).
const sampleMedicines = [
  { id: 1, name: 'Amlodipine 5mg', generic: 'amlodipine', brand: 'Norvasc', form: 'Tablet', pack: 'pack of 28', category: 'Blood pressure', alsoSearched: 'amlo, amlodipin, amlodepine', needsPrescription: true },
  { id: 2, name: 'Amlodipine 10mg', generic: 'amlodipine', brand: 'Norvasc', form: 'Tablet', pack: 'pack of 28', category: 'Blood pressure', alsoSearched: 'amlo, amlodipin, amlodepine', needsPrescription: true },
  { id: 3, name: 'Coartem 80/480mg', generic: 'artemether/lumefantrine', brand: 'Coartem', form: 'Tablet', pack: 'pack of 6', category: 'Malaria', alsoSearched: 'coatem, artemeter', needsPrescription: false },
  { id: 4, name: 'Augmentin 625mg', generic: 'co-amoxiclav', brand: 'Augmentin', form: 'Tablet', pack: 'pack of 14', category: 'Antibiotics', alsoSearched: 'augmentine, augmenting', needsPrescription: true },
  { id: 5, name: 'Paracetamol 500mg', generic: 'paracetamol', brand: 'Panadol, Emzor', form: 'Tablet', pack: 'pack of 16', category: 'Pain & fever', alsoSearched: 'pcm, paracetamo', needsPrescription: false },
  { id: 6, name: 'Metformin 500mg', generic: 'metformin', brand: 'Glucophage', form: 'Tablet', pack: 'pack of 28', category: 'Diabetes', alsoSearched: 'metformine, metfomin', needsPrescription: true },
  { id: 7, name: 'Insulin glargine 100 IU/ml', generic: 'insulin glargine', brand: 'Lantus', form: 'Pen', pack: '3ml', category: 'Diabetes', alsoSearched: 'insuline, lantus pen', needsPrescription: true },
  { id: 8, name: 'Ventolin inhaler 100mcg', generic: 'salbutamol', brand: 'Ventolin', form: 'Inhaler', pack: '200 puffs', category: 'Asthma', alsoSearched: 'inhaler, ventoline, salbutamol inhaler', needsPrescription: false },
  { id: 9, name: 'Cetirizine 10mg', generic: 'cetirizine', brand: 'Zyrtec', form: 'Tablet', pack: 'pack of 10', category: 'Allergy', alsoSearched: 'cetrizine, zyrtec', needsPrescription: false },
  { id: 10, name: 'Lisinopril 10mg', generic: 'lisinopril', brand: 'Zestril', form: 'Tablet', pack: 'pack of 28', category: 'Blood pressure', alsoSearched: 'lisinopryl', needsPrescription: true },
  { id: 11, name: 'Lonart DS 80/480mg', generic: 'artemether/lumefantrine', brand: 'Lonart', form: 'Tablet', pack: 'pack of 6', category: 'Malaria', alsoSearched: 'lonart, lonard, lonart ds', needsPrescription: false },
  { id: 12, name: 'P-Alaxin 40/320mg', generic: 'dihydroartemisinin/piperaquine', brand: 'P-Alaxin', form: 'Tablet', pack: 'pack of 9', category: 'Malaria', alsoSearched: 'palaxin, p alaxin, p-alaxin', needsPrescription: false },
  { id: 13, name: 'Ibuprofen 400mg', generic: 'ibuprofen', brand: 'Brufen', form: 'Tablet', pack: 'pack of 10', category: 'Pain & fever', alsoSearched: 'brufen, ibuprofin, ibuprophen', needsPrescription: false },
  { id: 14, name: 'Diclofenac 50mg', generic: 'diclofenac', brand: 'Voltaren, Cataflam', form: 'Tablet', pack: 'pack of 20', category: 'Pain & fever', alsoSearched: 'diclo, diclofenec, cataflam', needsPrescription: true },
  { id: 15, name: 'Paracetamol syrup 120mg/5ml', generic: 'paracetamol', brand: 'Emzor, Calpol', form: 'Syrup', pack: '100ml bottle', category: 'Pain & fever', alsoSearched: 'calpol, pcm syrup, children paracetamol', needsPrescription: false },
  { id: 16, name: 'Amoxicillin 500mg', generic: 'amoxicillin', brand: 'Amoxil', form: 'Capsule', pack: 'pack of 21', category: 'Antibiotics', alsoSearched: 'amoxil, amoxyl, amoxicilin', needsPrescription: true },
  { id: 17, name: 'Ciprofloxacin 500mg', generic: 'ciprofloxacin', brand: 'Ciprotab', form: 'Tablet', pack: 'pack of 10', category: 'Antibiotics', alsoSearched: 'cipro, ciprotab, ciprofloxacine', needsPrescription: true },
  { id: 18, name: 'Metronidazole 400mg', generic: 'metronidazole', brand: 'Flagyl', form: 'Tablet', pack: 'pack of 21', category: 'Antibiotics', alsoSearched: 'flagyl, metro, metronidazol', needsPrescription: true },
  { id: 19, name: 'Azithromycin 500mg', generic: 'azithromycin', brand: 'Zithromax', form: 'Tablet', pack: 'pack of 3', category: 'Antibiotics', alsoSearched: 'azithro, zithromax, azitromycin', needsPrescription: true },
  { id: 20, name: 'Atenolol 50mg', generic: 'atenolol', brand: 'Tenormin', form: 'Tablet', pack: 'pack of 28', category: 'Blood pressure', alsoSearched: 'atenol, tenormin', needsPrescription: true },
  { id: 21, name: 'Glibenclamide 5mg', generic: 'glibenclamide', brand: 'Daonil', form: 'Tablet', pack: 'pack of 28', category: 'Diabetes', alsoSearched: 'daonil, glibenclamid', needsPrescription: true },
  { id: 22, name: 'Omeprazole 20mg', generic: 'omeprazole', brand: 'Losec', form: 'Capsule', pack: 'pack of 14', category: 'Stomach', alsoSearched: 'omeprazol, losec, ulcer drug', needsPrescription: false },
  { id: 23, name: 'Gaviscon liquid', generic: 'sodium alginate', brand: 'Gaviscon', form: 'Syrup', pack: '200ml bottle', category: 'Stomach', alsoSearched: 'gaviscon, antacid, heartburn', needsPrescription: false },
  { id: 24, name: 'Loratadine 10mg', generic: 'loratadine', brand: 'Clarityn', form: 'Tablet', pack: 'pack of 10', category: 'Allergy', alsoSearched: 'claritin, clarityn, loratidine', needsPrescription: false },
  { id: 25, name: 'Chlorphenamine 4mg', generic: 'chlorphenamine', brand: 'Piriton', form: 'Tablet', pack: 'pack of 30', category: 'Allergy', alsoSearched: 'piriton, chlorpheniramine, cpm', needsPrescription: false },
  { id: 26, name: 'Beclometasone inhaler 100mcg', generic: 'beclometasone', brand: 'Clenil', form: 'Inhaler', pack: '200 puffs', category: 'Asthma', alsoSearched: 'becotide, clenil, brown inhaler', needsPrescription: true },
  { id: 27, name: 'Benylin cough syrup', generic: 'diphenhydramine', brand: 'Benylin', form: 'Syrup', pack: '100ml bottle', category: 'Cough & cold', alsoSearched: 'benylin, cough syrup, cough medicine', needsPrescription: false },
  { id: 28, name: 'Folic acid 5mg', generic: 'folic acid', brand: 'Generic', form: 'Tablet', pack: 'pack of 28', category: 'Vitamins', alsoSearched: 'folic, folate, pregnancy vitamin', needsPrescription: false },
  { id: 29, name: 'Ferrous sulphate 200mg', generic: 'ferrous sulphate', brand: 'Generic', form: 'Tablet', pack: 'pack of 28', category: 'Vitamins', alsoSearched: 'iron tablets, fersolate, blood tonic', needsPrescription: false },
  { id: 30, name: 'Albendazole 400mg', generic: 'albendazole', brand: 'Zentel', form: 'Tablet', pack: 'pack of 1', category: 'Deworming', alsoSearched: 'zentel, albendazol, worm tablet', needsPrescription: false },
  { id: 31, name: 'Hydrocortisone cream 1%', generic: 'hydrocortisone', brand: 'Generic', form: 'Cream', pack: '15g tube', category: 'Skin', alsoSearched: 'hydrocortisone, steroid cream, itch cream', needsPrescription: false },
  { id: 32, name: 'Chloramphenicol eye drops 0.5%', generic: 'chloramphenicol', brand: 'Generic', form: 'Drops', pack: '10ml bottle', category: 'Eye care', alsoSearched: 'eye drops, chloramphenicol, eye infection', needsPrescription: true }
];

const medicines = loadList('medifind-medicines', sampleMedicines);


// ---------- Pharmacies (all PCN-verified) ----------
// distanceKm is measured from High Level, Makurdi (sample numbers).
// lat and lng are the real map position (used for directions).
// mapX and mapY say where the pin sits on images/maps/makurdi-map.jpg,
// as a percentage from the left and from the top of the picture.
const pharmacies = [
  { id: 1, name: 'GreenCare Pharmacy', initials: 'GC', area: 'High Level', address: '14 Old Otukpo Road, High Level, Makurdi', landmark: 'Opposite First Baptist Church', phone: '0803 000 1101', distanceKm: 0.4, rating: 4.7, reviews: 41, lat: 7.71785, lng: 8.53541, mapX: 47.6, mapY: 71.8, isOpen: true, hours: 'Open now · closes 9:00 PM' },
  { id: 2, name: 'HealthyPlus Pharmacy', initials: 'HP', area: 'Wurukum', address: 'Wurukum Roundabout, Makurdi', landmark: 'Beside the motor park', phone: '0803 000 1102', distanceKm: 1.8, rating: 4.5, reviews: 28, lat: 7.72458, lng: 8.54825, mapX: 62.7, mapY: 61.2, isOpen: true, hours: 'Open now · closes 10:00 PM' },
  { id: 3, name: 'Bola Care Pharmacy', initials: 'BC', area: 'Old GRA', address: '3 Ankpa Road, Old GRA, Makurdi', landmark: 'Near the GRA police post', phone: '0803 000 1103', distanceKm: 2.6, rating: 4.2, reviews: 17, lat: 7.73795, lng: 8.52845, mapX: 39.4, mapY: 40.0, isOpen: false, hours: 'Closed · opens 8:00 AM' },
  { id: 4, name: 'Doose Family Pharmacy', initials: 'DF', area: 'Modern Market', address: 'Modern Market Road, Makurdi', landmark: 'Gate 2 of Modern Market', phone: '0803 000 1104', distanceKm: 3.4, rating: 4.4, reviews: 22, lat: 7.72458, lng: 8.50759, mapX: 14.9, mapY: 61.2, isOpen: true, hours: 'Open now · closes 8:00 PM' },
  { id: 5, name: 'Benny Pharmacy', initials: 'BP', area: 'North Bank', address: 'Gboko Road, North Bank, Makurdi', landmark: 'After the old bridge', phone: '0803 000 1105', distanceKm: 4.2, rating: 4.8, reviews: 63, lat: 7.74768, lng: 8.54563, mapX: 59.6, mapY: 24.6, isOpen: true, hours: 'Open 24 hours' },
  { id: 6, name: 'Kanshio Community Pharmacy', initials: 'KC', area: 'Kanshio', address: 'Kanshio Junction, Makurdi', landmark: 'Opposite the Kanshio primary school', phone: '0803 000 1106', distanceKm: 4.8, rating: 4.1, reviews: 9, lat: 7.70958, lng: 8.56854, mapX: 86.5, mapY: 84.9, isOpen: true, hours: 'Open now · closes 9:30 PM' },
  { id: 7, name: 'Wadata Health Pharmacy', initials: 'WH', area: 'Wadata', address: 'Wadata Market Road, Wadata, Makurdi', landmark: 'Behind Wadata Market', phone: '0803 000 1107', distanceKm: 3.8, rating: 4.3, reviews: 19, lat: 7.73961, lng: 8.51466, mapX: 22.0, mapY: 36.0, isOpen: true, hours: 'Open now · closes 8:00 PM' },
  { id: 8, name: 'Riverside Pharmacy', initials: 'RP', area: 'North Bank', address: 'Lafia Road, North Bank, Makurdi', landmark: 'On the way to the university', phone: '0803 000 1108', distanceKm: 5.8, rating: 4.0, reviews: 12, lat: 7.75415, lng: 8.55807, mapX: 73.0, mapY: 13.0, isOpen: false, hours: 'Closed · opens 8:00 AM' },
  { id: 9, name: 'Unity Pharmacy', initials: 'UP', area: 'Gboko Road', address: 'Makurdi-Gboko Road, Makurdi', landmark: 'Near the hospital gate', phone: '0803 000 1109', distanceKm: 4.5, rating: 4.6, reviews: 34, lat: 7.72381, lng: 8.56743, mapX: 84.0, mapY: 61.0, isOpen: true, hours: 'Open 24 hours' },
  { id: 10, name: 'Shalom Pharmacy', initials: 'SP', area: 'High Level', address: 'Off Old Otukpo Road, High Level, Makurdi', landmark: 'Behind the filling station', phone: '0803 000 1110', distanceKm: 0.9, rating: 4.4, reviews: 26, lat: 7.70927, lng: 8.53083, mapX: 41.0, mapY: 84.0, isOpen: true, hours: 'Open now · closes 9:30 PM' }
];


// Where the patient is on images/maps/makurdi-map.jpg (High Level).
const userOnMap = { x: 44.2, y: 74.6 };


// ---------- Stock ----------
// Which pharmacy has which medicine, the price of one pack (in Naira)
// and how many packs are left. packs: 0 means out of stock.
// Pharmacies change their stock in the portal, so the list is saved in the browser
// (see the line "const stock = loadList(...)" just below the list).
const sampleStock = [
  { pharmacyId: 1, medicineId: 1, price: 2300, packs: 9 },
  { pharmacyId: 2, medicineId: 1, price: 2100, packs: 12 },
  { pharmacyId: 3, medicineId: 1, price: 2500, packs: 6 },
  { pharmacyId: 4, medicineId: 1, price: 2200, packs: 3 },
  { pharmacyId: 5, medicineId: 1, price: 1950, packs: 15 },
  { pharmacyId: 6, medicineId: 1, price: 2000, packs: 8 },

  { pharmacyId: 1, medicineId: 2, price: 3100, packs: 14 },
  { pharmacyId: 2, medicineId: 2, price: 3000, packs: 5 },
  { pharmacyId: 5, medicineId: 2, price: 2900, packs: 7 },

  { pharmacyId: 1, medicineId: 3, price: 6000, packs: 22 },
  { pharmacyId: 2, medicineId: 3, price: 5800, packs: 10 },
  { pharmacyId: 3, medicineId: 3, price: 5600, packs: 4 },
  { pharmacyId: 4, medicineId: 3, price: 5900, packs: 6 },
  { pharmacyId: 5, medicineId: 3, price: 5500, packs: 9 },

  { pharmacyId: 1, medicineId: 4, price: 9500, packs: 0 },
  { pharmacyId: 5, medicineId: 4, price: 9500, packs: 2 },

  { pharmacyId: 1, medicineId: 5, price: 600, packs: 60 },
  { pharmacyId: 2, medicineId: 5, price: 550, packs: 40 },
  { pharmacyId: 3, medicineId: 5, price: 650, packs: 20 },
  { pharmacyId: 4, medicineId: 5, price: 500, packs: 30 },
  { pharmacyId: 5, medicineId: 5, price: 600, packs: 25 },
  { pharmacyId: 6, medicineId: 5, price: 500, packs: 50 },

  { pharmacyId: 1, medicineId: 6, price: 1800, packs: 0 },
  { pharmacyId: 2, medicineId: 6, price: 1800, packs: 10 },
  { pharmacyId: 4, medicineId: 6, price: 1750, packs: 4 },
  { pharmacyId: 5, medicineId: 6, price: 1700, packs: 6 },

  { pharmacyId: 1, medicineId: 7, price: 14000, packs: 0 },

  { pharmacyId: 1, medicineId: 8, price: 4500, packs: 2 },
  { pharmacyId: 2, medicineId: 8, price: 4300, packs: 5 },

  { pharmacyId: 1, medicineId: 9, price: 900, packs: 18 },
  { pharmacyId: 2, medicineId: 9, price: 850, packs: 10 },
  { pharmacyId: 6, medicineId: 9, price: 800, packs: 12 },

  { pharmacyId: 2, medicineId: 10, price: 2400, packs: 8 },
  { pharmacyId: 5, medicineId: 10, price: 2300, packs: 5 },

  { pharmacyId: 8, medicineId: 1, price: 2300, packs: 26 },
  { pharmacyId: 9, medicineId: 1, price: 2300, packs: 0 },
  { pharmacyId: 10, medicineId: 1, price: 2100, packs: 17 },

  { pharmacyId: 7, medicineId: 2, price: 2900, packs: 4 },
  { pharmacyId: 8, medicineId: 2, price: 3150, packs: 0 },

  { pharmacyId: 7, medicineId: 3, price: 5600, packs: 14 },
  { pharmacyId: 8, medicineId: 3, price: 5800, packs: 12 },
  { pharmacyId: 9, medicineId: 3, price: 6250, packs: 29 },
  { pharmacyId: 10, medicineId: 3, price: 5650, packs: 0 },

  { pharmacyId: 7, medicineId: 5, price: 500, packs: 39 },
  { pharmacyId: 9, medicineId: 5, price: 550, packs: 1 },

  { pharmacyId: 7, medicineId: 6, price: 1900, packs: 4 },
  { pharmacyId: 9, medicineId: 6, price: 1700, packs: 11 },
  { pharmacyId: 10, medicineId: 6, price: 1850, packs: 15 },

  { pharmacyId: 7, medicineId: 8, price: 4450, packs: 24 },
  { pharmacyId: 8, medicineId: 8, price: 4600, packs: 17 },
  { pharmacyId: 9, medicineId: 8, price: 4250, packs: 34 },
  { pharmacyId: 10, medicineId: 8, price: 4650, packs: 26 },

  { pharmacyId: 7, medicineId: 9, price: 900, packs: 2 },
  { pharmacyId: 9, medicineId: 9, price: 800, packs: 1 },

  { pharmacyId: 7, medicineId: 10, price: 2450, packs: 18 },
  { pharmacyId: 10, medicineId: 10, price: 2200, packs: 4 },

  { pharmacyId: 4, medicineId: 11, price: 4550, packs: 36 },
  { pharmacyId: 7, medicineId: 11, price: 4600, packs: 8 },
  { pharmacyId: 10, medicineId: 11, price: 4250, packs: 31 },

  { pharmacyId: 1, medicineId: 12, price: 5050, packs: 30 },
  { pharmacyId: 3, medicineId: 12, price: 4900, packs: 40 },
  { pharmacyId: 5, medicineId: 12, price: 4950, packs: 2 },
  { pharmacyId: 6, medicineId: 12, price: 5100, packs: 21 },
  { pharmacyId: 7, medicineId: 12, price: 5000, packs: 37 },
  { pharmacyId: 9, medicineId: 12, price: 5200, packs: 0 },

  { pharmacyId: 1, medicineId: 13, price: 750, packs: 28 },
  { pharmacyId: 2, medicineId: 13, price: 750, packs: 17 },
  { pharmacyId: 3, medicineId: 13, price: 650, packs: 26 },
  { pharmacyId: 4, medicineId: 13, price: 700, packs: 29 },
  { pharmacyId: 6, medicineId: 13, price: 650, packs: 15 },
  { pharmacyId: 7, medicineId: 13, price: 750, packs: 23 },
  { pharmacyId: 8, medicineId: 13, price: 700, packs: 10 },
  { pharmacyId: 9, medicineId: 13, price: 750, packs: 28 },

  { pharmacyId: 1, medicineId: 14, price: 900, packs: 5 },
  { pharmacyId: 2, medicineId: 14, price: 900, packs: 12 },
  { pharmacyId: 3, medicineId: 14, price: 900, packs: 20 },
  { pharmacyId: 4, medicineId: 14, price: 1000, packs: 8 },
  { pharmacyId: 6, medicineId: 14, price: 900, packs: 21 },
  { pharmacyId: 7, medicineId: 14, price: 850, packs: 22 },
  { pharmacyId: 8, medicineId: 14, price: 950, packs: 29 },
  { pharmacyId: 9, medicineId: 14, price: 850, packs: 28 },

  { pharmacyId: 1, medicineId: 15, price: 1250, packs: 36 },
  { pharmacyId: 3, medicineId: 15, price: 1150, packs: 36 },
  { pharmacyId: 8, medicineId: 15, price: 1150, packs: 26 },
  { pharmacyId: 10, medicineId: 15, price: 1150, packs: 37 },

  { pharmacyId: 1, medicineId: 16, price: 2400, packs: 37 },
  { pharmacyId: 2, medicineId: 16, price: 2700, packs: 17 },
  { pharmacyId: 3, medicineId: 16, price: 2300, packs: 4 },
  { pharmacyId: 4, medicineId: 16, price: 2450, packs: 36 },
  { pharmacyId: 5, medicineId: 16, price: 2350, packs: 3 },
  { pharmacyId: 6, medicineId: 16, price: 2550, packs: 15 },
  { pharmacyId: 7, medicineId: 16, price: 2600, packs: 12 },
  { pharmacyId: 9, medicineId: 16, price: 2600, packs: 29 },
  { pharmacyId: 10, medicineId: 16, price: 2550, packs: 4 },

  { pharmacyId: 1, medicineId: 17, price: 1750, packs: 0 },
  { pharmacyId: 2, medicineId: 17, price: 1850, packs: 30 },
  { pharmacyId: 5, medicineId: 17, price: 1800, packs: 17 },
  { pharmacyId: 6, medicineId: 17, price: 1900, packs: 23 },
  { pharmacyId: 8, medicineId: 17, price: 1950, packs: 0 },
  { pharmacyId: 9, medicineId: 17, price: 1900, packs: 3 },
  { pharmacyId: 10, medicineId: 17, price: 1850, packs: 3 },

  { pharmacyId: 3, medicineId: 18, price: 1000, packs: 0 },
  { pharmacyId: 5, medicineId: 18, price: 850, packs: 7 },
  { pharmacyId: 7, medicineId: 18, price: 900, packs: 7 },

  { pharmacyId: 1, medicineId: 19, price: 3650, packs: 23 },
  { pharmacyId: 4, medicineId: 19, price: 3450, packs: 35 },
  { pharmacyId: 5, medicineId: 19, price: 3850, packs: 24 },
  { pharmacyId: 6, medicineId: 19, price: 3600, packs: 8 },
  { pharmacyId: 7, medicineId: 19, price: 3800, packs: 13 },
  { pharmacyId: 9, medicineId: 19, price: 3400, packs: 1 },
  { pharmacyId: 10, medicineId: 19, price: 3400, packs: 22 },

  { pharmacyId: 1, medicineId: 20, price: 1450, packs: 12 },
  { pharmacyId: 2, medicineId: 20, price: 1550, packs: 0 },
  { pharmacyId: 4, medicineId: 20, price: 1650, packs: 24 },
  { pharmacyId: 5, medicineId: 20, price: 1550, packs: 10 },
  { pharmacyId: 6, medicineId: 20, price: 1450, packs: 37 },

  { pharmacyId: 1, medicineId: 21, price: 1200, packs: 36 },
  { pharmacyId: 4, medicineId: 21, price: 1300, packs: 30 },
  { pharmacyId: 9, medicineId: 21, price: 1200, packs: 24 },
  { pharmacyId: 10, medicineId: 21, price: 1250, packs: 7 },

  { pharmacyId: 1, medicineId: 22, price: 1550, packs: 11 },
  { pharmacyId: 4, medicineId: 22, price: 1650, packs: 4 },
  { pharmacyId: 6, medicineId: 22, price: 1500, packs: 0 },
  { pharmacyId: 10, medicineId: 22, price: 1750, packs: 16 },

  { pharmacyId: 1, medicineId: 23, price: 5250, packs: 34 },
  { pharmacyId: 2, medicineId: 23, price: 5400, packs: 30 },
  { pharmacyId: 3, medicineId: 23, price: 5350, packs: 13 },
  { pharmacyId: 4, medicineId: 23, price: 5800, packs: 27 },
  { pharmacyId: 8, medicineId: 23, price: 5200, packs: 2 },
  { pharmacyId: 9, medicineId: 23, price: 5750, packs: 0 },
  { pharmacyId: 10, medicineId: 23, price: 5700, packs: 36 },

  { pharmacyId: 1, medicineId: 24, price: 950, packs: 24 },
  { pharmacyId: 4, medicineId: 24, price: 1000, packs: 3 },
  { pharmacyId: 6, medicineId: 24, price: 1100, packs: 35 },
  { pharmacyId: 10, medicineId: 24, price: 1000, packs: 24 },

  { pharmacyId: 1, medicineId: 25, price: 550, packs: 3 },
  { pharmacyId: 4, medicineId: 25, price: 500, packs: 35 },
  { pharmacyId: 5, medicineId: 25, price: 500, packs: 29 },
  { pharmacyId: 6, medicineId: 25, price: 500, packs: 21 },
  { pharmacyId: 9, medicineId: 25, price: 500, packs: 0 },

  { pharmacyId: 1, medicineId: 26, price: 9800, packs: 23 },
  { pharmacyId: 3, medicineId: 26, price: 9250, packs: 38 },
  { pharmacyId: 4, medicineId: 26, price: 9550, packs: 25 },
  { pharmacyId: 6, medicineId: 26, price: 8750, packs: 33 },
  { pharmacyId: 7, medicineId: 26, price: 8300, packs: 35 },
  { pharmacyId: 8, medicineId: 26, price: 8500, packs: 33 },
  { pharmacyId: 10, medicineId: 26, price: 9250, packs: 0 },

  { pharmacyId: 1, medicineId: 27, price: 2750, packs: 23 },
  { pharmacyId: 3, medicineId: 27, price: 2600, packs: 34 },
  { pharmacyId: 5, medicineId: 27, price: 2650, packs: 20 },
  { pharmacyId: 6, medicineId: 27, price: 2950, packs: 7 },
  { pharmacyId: 8, medicineId: 27, price: 2700, packs: 33 },
  { pharmacyId: 9, medicineId: 27, price: 2800, packs: 30 },
  { pharmacyId: 10, medicineId: 27, price: 3050, packs: 5 },

  { pharmacyId: 1, medicineId: 28, price: 400, packs: 11 },
  { pharmacyId: 2, medicineId: 28, price: 450, packs: 29 },
  { pharmacyId: 3, medicineId: 28, price: 450, packs: 1 },
  { pharmacyId: 6, medicineId: 28, price: 450, packs: 25 },
  { pharmacyId: 8, medicineId: 28, price: 400, packs: 30 },
  { pharmacyId: 9, medicineId: 28, price: 400, packs: 10 },
  { pharmacyId: 10, medicineId: 28, price: 400, packs: 14 },

  { pharmacyId: 1, medicineId: 29, price: 550, packs: 35 },
  { pharmacyId: 2, medicineId: 29, price: 600, packs: 22 },
  { pharmacyId: 7, medicineId: 29, price: 650, packs: 0 },
  { pharmacyId: 8, medicineId: 29, price: 600, packs: 17 },

  { pharmacyId: 1, medicineId: 30, price: 450, packs: 14 },
  { pharmacyId: 7, medicineId: 30, price: 450, packs: 24 },
  { pharmacyId: 9, medicineId: 30, price: 500, packs: 14 },
  { pharmacyId: 10, medicineId: 30, price: 450, packs: 26 },

  { pharmacyId: 1, medicineId: 31, price: 1450, packs: 22 },
  { pharmacyId: 2, medicineId: 31, price: 1400, packs: 5 },
  { pharmacyId: 3, medicineId: 31, price: 1400, packs: 23 },
  { pharmacyId: 4, medicineId: 31, price: 1450, packs: 16 },
  { pharmacyId: 5, medicineId: 31, price: 1600, packs: 0 },
  { pharmacyId: 6, medicineId: 31, price: 1600, packs: 17 },
  { pharmacyId: 9, medicineId: 31, price: 1450, packs: 26 },
  { pharmacyId: 10, medicineId: 31, price: 1450, packs: 16 },

  { pharmacyId: 1, medicineId: 32, price: 1200, packs: 19 },
  { pharmacyId: 3, medicineId: 32, price: 1400, packs: 32 },
  { pharmacyId: 5, medicineId: 32, price: 1300, packs: 4 },
  { pharmacyId: 6, medicineId: 32, price: 1300, packs: 27 },
  { pharmacyId: 7, medicineId: 32, price: 1250, packs: 22 },
  { pharmacyId: 8, medicineId: 32, price: 1300, packs: 26 },
  { pharmacyId: 10, medicineId: 32, price: 1250, packs: 3 }
];

// The stock list every page uses: the saved one, or the sample above the first time.
const stock = loadList('medifind-stock', sampleStock);

function saveStock() {
  saveList('medifind-stock', stock);
}


// ---------- Finding things ----------

// Find one medicine by its id. Returns null if there is none.
function getMedicine(id) {
  for (const medicine of medicines) {
    if (medicine.id === Number(id)) {
      return medicine;
    }
  }
  return null;
}

// Find one pharmacy by its id. Returns null if there is none.
function getPharmacy(id) {
  for (const pharmacy of pharmacies) {
    if (pharmacy.id === Number(id)) {
      return pharmacy;
    }
  }
  return null;
}

// Medicines whose name, generic name, brand or "also searched as" words contain the search text.
// Example: "amlo" finds Amlodipine 5mg and Amlodipine 10mg; "pcm" finds Paracetamol.
function searchMedicines(text) {
  const query = text.trim().toLowerCase();
  const found = [];
  if (query === '') {
    return found;
  }
  for (const medicine of medicines) {
    const words = (medicine.name + ' ' + medicine.generic + ' ' + medicine.brand + ' ' + medicine.alsoSearched).toLowerCase();
    if (words.includes(query)) {
      found.push(medicine);
    }
  }
  return found;
}

// For spelling mistakes: try again with only the first 4 letters.
// Example: "amlodopine" -> "amlo" -> Amlodipine 5mg and Amlodipine 10mg.
function guessMedicines(text) {
  const query = text.trim().toLowerCase();
  if (query.length < 4) {
    return [];
  }
  return searchMedicines(query.slice(0, 4));
}

// The stock line for one medicine at one pharmacy, or null.
function getStock(pharmacyId, medicineId) {
  for (const item of stock) {
    if (item.pharmacyId === Number(pharmacyId) && item.medicineId === Number(medicineId)) {
      return item;
    }
  }
  return null;
}

// Every pharmacy that has this medicine in stock, nearest first.
// Each result looks like: { pharmacy: {...}, price: 2300, packs: 9 }
function findStock(medicineId) {
  const results = [];
  for (const item of stock) {
    if (item.medicineId === Number(medicineId) && item.packs > 0) {
      results.push({ pharmacy: getPharmacy(item.pharmacyId), price: item.price, packs: item.packs });
    }
  }
  results.sort(function (a, b) {
    return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
  });
  return results;
}

// Everything one pharmacy lists, in stock or not.
// Each result looks like: { medicine: {...}, price: 600, packs: 60 }
function stockAtPharmacy(pharmacyId) {
  const results = [];
  for (const item of stock) {
    if (item.pharmacyId === Number(pharmacyId)) {
      results.push({ medicine: getMedicine(item.medicineId), price: item.price, packs: item.packs });
    }
  }
  return results;
}


// ---------- Formatting ----------

// 2300 -> "₦2,300"
function formatNaira(amount) {
  return '₦' + amount.toLocaleString('en-NG');
}

// A time saved with Date.now() -> "2:30 PM"
function formatTime(time) {
  return new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// A time saved with Date.now() -> "1 Dec"
function formatDay(time) {
  return new Date(time).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

// How many whole minutes are left until a time. 0 if it has passed.
function minutesLeft(untilTime) {
  const minutes = Math.floor((untilTime - Date.now()) / 60000);
  return Math.max(minutes, 0);
}

// "Good morning", "Good afternoon" or "Good evening", depending on the time now.
function greetingWord() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

// Makes text the patient typed safe to put inside HTML,
// so "<b>hi</b>" shows up as those letters instead of bold text.
function safeText(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// "0806 000 2210" -> "0806 ··· 2210" (keeps a phone number private on staff screens)
function hidePhone(phone) {
  return phone.slice(0, 4) + ' ··· ' + phone.slice(-4);
}

// 161 -> "2 h 41 min",  25 -> "25 min"
function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return rest + ' min';
  }
  return hours + ' h ' + rest + ' min';
}


// ---------- Saved in the browser (localStorage) ----------
// localStorage can only store text. JSON.stringify turns a list into
// text, and JSON.parse turns the text back into a list.

const ONE_MINUTE = 60 * 1000;
const ONE_DAY = 24 * 60 * ONE_MINUTE;
const CONFIRM_TIME = 30 * ONE_MINUTE;  // pharmacy must reply within 30 minutes
const HOLD_TIME = 3 * 60 * ONE_MINUTE; // pack is held for 3 hours after confirming

// Read a saved list. If nothing is saved yet, use the sample list.
function loadList(key, sampleList) {
  const saved = localStorage.getItem(key);
  if (saved === null) {
    return sampleList;
  }
  return JSON.parse(saved);
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}


// The logged-in patient. Signing up saves a new one.
function getUser() {
  const saved = localStorage.getItem('medifind-user');
  if (saved === null) {
    return { firstName: 'Mama', lastName: 'Doose', phone: '0803 000 4417' };
  }
  return JSON.parse(saved);
}

function saveUser(user) {
  localStorage.setItem('medifind-user', JSON.stringify(user));
}


// ---------- Demo accounts (for testing until the backend is ready) ----------
// login.html lists these, so anyone can test the site as a patient,
// as the staff of any of the 10 pharmacies, or as a MediFind admin.
// They are made-up people. Every account uses the same password.
const DEMO_PASSWORD = 'demo1234';

const demoAccounts = [
  { role: 'patient', firstName: 'Mama', lastName: 'Doose', phone: '0803 000 4417', email: 'patient@example.com' },
  { role: 'admin', name: 'MediFind Admin', phone: '', email: 'admin@example.com' },
  // role 'pharmacy': job is shown under their name in the portal
  { role: 'pharmacy', pharmacyId: 1, name: 'Pharm. Aondoakaa', initials: 'PA', job: 'Owner', phone: '0803 000 1101', email: 'greencare@example.com' },
  { role: 'pharmacy', pharmacyId: 2, name: 'Pharm. Ngozi Eze', initials: 'NE', job: 'Owner', phone: '0803 000 1102', email: 'healthyplus@example.com' },
  { role: 'pharmacy', pharmacyId: 3, name: 'Pharm. Bola Adeyemi', initials: 'BA', job: 'Owner', phone: '0803 000 1103', email: 'bolacare@example.com' },
  { role: 'pharmacy', pharmacyId: 4, name: 'Pharm. Doose Agber', initials: 'DA', job: 'Owner', phone: '0803 000 1104', email: 'doosefamily@example.com' },
  { role: 'pharmacy', pharmacyId: 5, name: 'Pharm. Benedict Ochoga', initials: 'BO', job: 'Owner', phone: '0803 000 1105', email: 'benny@example.com' },
  { role: 'pharmacy', pharmacyId: 6, name: 'Pharm. Mnena Tyokase', initials: 'MT', job: 'Pharmacist', phone: '0803 000 1106', email: 'kanshio@example.com' },
  { role: 'pharmacy', pharmacyId: 7, name: 'Pharm. Musa Abdullahi', initials: 'MA', job: 'Owner', phone: '0803 000 1107', email: 'wadata@example.com' },
  { role: 'pharmacy', pharmacyId: 8, name: 'Pharm. Ene Ogbu', initials: 'EO', job: 'Owner', phone: '0803 000 1108', email: 'riverside@example.com' },
  { role: 'pharmacy', pharmacyId: 9, name: 'Pharm. Terkaa Iorliam', initials: 'TI', job: 'Owner', phone: '0803 000 1109', email: 'unity@example.com' },
  { role: 'pharmacy', pharmacyId: 10, name: 'Pharm. Grace Ochai', initials: 'GO', job: 'Pharmacist', phone: '0803 000 1110', email: 'shalom@example.com' }
];

// "0803 000 4417" -> "08030004417" and "Admin@Example.com" -> "admin@example.com",
// so people can type a phone number with or without spaces.
function cleanLogin(text) {
  if (!text) {
    return '';
  }
  return text.replaceAll(' ', '').toLowerCase();
}

// The demo account with this phone number or email, or null if there is none.
function findDemoAccount(phoneOrEmail) {
  const typed = cleanLogin(phoneOrEmail);
  if (typed === '') {
    return null;
  }
  for (const account of demoAccounts) {
    if (cleanLogin(account.email) === typed || cleanLogin(account.phone) === typed) {
      return account;
    }
  }
  return null;
}


// Reservations.
// status is one of: 'pending' (waiting for the pharmacy), 'confirmed' (ready for pickup),
// 'rejected', 'expired', 'cancelled' or 'collected'.
// One list holds everybody's reservations, like the database will:
// patients only see their own (myReservations), pharmacies only see theirs (pharmacyReservations).
// The first five belong to the sample patient (Mama Doose); the rest are other patients
// at GreenCare Pharmacy, so the pharmacy portal has a queue to work on.
const sampleReservations = [
  {
    code: 'MF-4827', medicineId: 1, pharmacyId: 1, quantity: 1, price: 2300,
    name: 'Mama Doose', phone: '0803 000 4417', hasPrescription: true,
    status: 'confirmed', createdAt: Date.now() - 40 * ONE_MINUTE, confirmedAt: Date.now() - 25 * ONE_MINUTE
  },
  {
    code: 'MF-5172', medicineId: 3, pharmacyId: 5, quantity: 1, price: 5500,
    name: 'Mama Doose', phone: '0803 000 4417', hasPrescription: false,
    status: 'pending', createdAt: Date.now() - 8 * ONE_MINUTE, confirmedAt: null
  },
  // Finished ones, for the "Past" tab
  {
    code: 'MF-3391', medicineId: 5, pharmacyId: 2, quantity: 2, price: 550,
    name: 'Mama Doose', phone: '0803 000 4417', hasPrescription: false,
    status: 'collected', createdAt: Date.now() - 3 * ONE_DAY, confirmedAt: Date.now() - 3 * ONE_DAY + 12 * ONE_MINUTE
  },
  {
    code: 'MF-2764', medicineId: 9, pharmacyId: 6, quantity: 1, price: 800,
    name: 'Mama Doose', phone: '0803 000 4417', hasPrescription: false,
    status: 'expired', createdAt: Date.now() - 6 * ONE_DAY, confirmedAt: Date.now() - 6 * ONE_DAY + 9 * ONE_MINUTE
  },
  {
    code: 'MF-2105', medicineId: 4, pharmacyId: 1, quantity: 1, price: 9500,
    name: 'Mama Doose', phone: '0803 000 4417', hasPrescription: true,
    status: 'rejected', createdAt: Date.now() - 9 * ONE_DAY, confirmedAt: null
  },
  // Other patients at GreenCare Pharmacy (for the pharmacy portal)
  {
    code: 'MF-6018', medicineId: 2, pharmacyId: 1, quantity: 1, price: 3100,
    name: 'Ngozi Okafor', phone: '0806 000 2210', hasPrescription: true,
    status: 'pending', createdAt: Date.now() - 11 * ONE_MINUTE, confirmedAt: null
  },
  {
    code: 'MF-6031', medicineId: 3, pharmacyId: 1, quantity: 2, price: 6000,
    name: 'Terna Akaa', phone: '0703 000 3321', hasPrescription: false,
    status: 'pending', createdAt: Date.now() - 4 * ONE_MINUTE, confirmedAt: null
  },
  {
    code: 'MF-5940', medicineId: 5, pharmacyId: 1, quantity: 3, price: 600,
    name: 'Aondona Tor', phone: '0809 000 5512', hasPrescription: false,
    status: 'confirmed', createdAt: Date.now() - 70 * ONE_MINUTE, confirmedAt: Date.now() - 62 * ONE_MINUTE
  },
  {
    code: 'MF-5822', medicineId: 9, pharmacyId: 1, quantity: 1, price: 900,
    name: 'Ada Eze', phone: '0813 000 7745', hasPrescription: false,
    status: 'confirmed', createdAt: Date.now() - 130 * ONE_MINUTE, confirmedAt: Date.now() - 121 * ONE_MINUTE
  },
  {
    code: 'MF-5710', medicineId: 3, pharmacyId: 1, quantity: 1, price: 6000,
    name: 'Emeka Uche', phone: '0802 000 6630', hasPrescription: false,
    status: 'collected', createdAt: Date.now() - 200 * ONE_MINUTE, confirmedAt: Date.now() - 190 * ONE_MINUTE
  },
  {
    code: 'MF-5655', medicineId: 1, pharmacyId: 1, quantity: 2, price: 2300,
    name: 'Blessing Ikwue', phone: '0805 000 8891', hasPrescription: true,
    status: 'collected', createdAt: Date.now() - 260 * ONE_MINUTE, confirmedAt: Date.now() - 250 * ONE_MINUTE
  },

  // Patients at two of the other pharmacies (log in as their staff to see them)
  {
    code: 'MF-7104', medicineId: 16, pharmacyId: 7, quantity: 1, price: 2600,
    name: 'Aisha Bello', phone: '0806 000 7741', hasPrescription: true,
    status: 'pending', createdAt: Date.now() - 6 * ONE_MINUTE, confirmedAt: null
  },
  {
    code: 'MF-7230', medicineId: 13, pharmacyId: 9, quantity: 2, price: 750,
    name: 'Peter Agbo', phone: '0703 000 5520', hasPrescription: false,
    status: 'confirmed', createdAt: Date.now() - 50 * ONE_MINUTE, confirmedAt: Date.now() - 42 * ONE_MINUTE
  }
];

function getReservations() {
  return loadList('medifind-reservations', sampleReservations);
}

// Find one reservation by its pickup code, e.g. "MF-4827". Returns null if there is none.
function findReservation(code) {
  for (const reservation of getReservations()) {
    if (reservation.code === code) {
      return reservation;
    }
  }
  return null;
}

// Add a new reservation at the top of the list.
function addReservation(reservation) {
  const list = getReservations();
  list.unshift(reservation);
  saveList('medifind-reservations', list);
}

// Change the status of one reservation, e.g. updateReservationStatus('MF-4827', 'cancelled')
function updateReservationStatus(code, status) {
  const list = getReservations();
  for (const reservation of list) {
    if (reservation.code === code) {
      reservation.status = status;
      if (status === 'confirmed') {
        reservation.confirmedAt = Date.now();
      }
    }
  }
  saveList('medifind-reservations', list);
}

// A new pickup code like "MF-4827"
function makeCode() {
  const number = Math.floor(1000 + Math.random() * 9000);
  return 'MF-' + number;
}

// Reservations whose time ran out become 'expired':
// confirmed ones after the 3-hour hold, pending ones if the pharmacy did not reply within 30 minutes.
// Pages call this before they show reservations.
function expireOldReservations() {
  const list = getReservations();
  for (const reservation of list) {
    if (reservation.status === 'confirmed' && Date.now() > reservation.confirmedAt + HOLD_TIME) {
      reservation.status = 'expired';
    }
    if (reservation.status === 'pending' && Date.now() > reservation.createdAt + CONFIRM_TIME) {
      reservation.status = 'expired';
    }
  }
  saveList('medifind-reservations', list);
}

// Only the reservations of the patient who is logged in (we match their phone number).
function myReservations() {
  const myPhone = getUser().phone;
  const mine = [];
  for (const reservation of getReservations()) {
    if (reservation.phone === myPhone) {
      mine.push(reservation);
    }
  }
  return mine;
}

// The logged-in patient's reservations that are still going on (not finished).
function activeReservations() {
  const active = [];
  for (const reservation of myReservations()) {
    if (reservation.status === 'pending' || reservation.status === 'confirmed') {
      active.push(reservation);
    }
  }
  return active;
}


// Back-in-stock alerts.
// status 'waiting' = still out of stock, 'back' = a pharmacy restocked it.
const sampleAlerts = [
  { medicineId: 4, status: 'back', pharmacyId: 5, since: '1 Dec' },
  { medicineId: 7, status: 'waiting', pharmacyId: null, since: '1 Dec' }
];

function getAlerts() {
  return loadList('medifind-alerts', sampleAlerts);
}

function saveAlerts(list) {
  saveList('medifind-alerts', list);
}

// Start watching a medicine. Does nothing if we already watch it.
function addAlert(medicineId) {
  const list = getAlerts();
  for (const alert of list) {
    if (alert.medicineId === Number(medicineId)) {
      return;
    }
  }
  list.push({ medicineId: Number(medicineId), status: 'waiting', pharmacyId: null, since: formatDay(Date.now()) });
  saveAlerts(list);
}

// Stop watching a medicine.
function removeAlert(medicineId) {
  const list = getAlerts();
  const kept = [];
  for (const alert of list) {
    if (alert.medicineId !== Number(medicineId)) {
      kept.push(alert);
    }
  }
  saveAlerts(kept);
}


// Recent searches (the last 5 things the patient searched for).
function getRecentSearches() {
  return loadList('medifind-recent', []);
}

function addRecentSearch(text) {
  const list = getRecentSearches();
  const kept = [text];
  for (const item of list) {
    if (item.toLowerCase() !== text.toLowerCase() && kept.length < 5) {
      kept.push(item);
    }
  }
  saveList('medifind-recent', kept);
}


// ============================================================
// Pharmacy portal
// The pages that start with "portal-" use everything below.
// ============================================================

// The pharmacy staff member who is logged in to the portal (sample).
// The pharmacy staff member using the portal. Logging in with a pharmacy
// demo account saves them (see login.html). Before that, it is GreenCare's owner.
const portalUser = getPortalUser();

function getPortalUser() {
  const saved = localStorage.getItem('medifind-staff');
  if (saved === null) {
    return { name: 'Pharm. Aondoakaa', initials: 'PA', role: 'Owner', pharmacyId: 1 };
  }
  return JSON.parse(saved);
}

function savePortalUser(staff) {
  localStorage.setItem('medifind-staff', JSON.stringify(staff));
}

// Low stock = fewer than 5 packs left (the PRD's reorder level).
const LOW_STOCK = 5;

// Sample numbers the backend will calculate later.
const portalStats = { pickupRate: 84, pickupGoal: 80 };

// Is this time today?
function isToday(time) {
  return new Date(time).toDateString() === new Date().toDateString();
}


// ---------- Reservations at one pharmacy ----------

// Reservations at one pharmacy with one status, oldest first
// (so the request that has waited longest is at the top of the queue).
// Example: pharmacyReservations(1, 'pending')
function pharmacyReservations(pharmacyId, status) {
  const found = [];
  for (const reservation of getReservations()) {
    if (reservation.pharmacyId === Number(pharmacyId) && reservation.status === status) {
      found.push(reservation);
    }
  }
  found.sort(function (a, b) {
    return a.createdAt - b.createdAt;
  });
  return found;
}

// The pharmacist says no, and tells the patient why.
function declineReservation(code, reason) {
  const list = getReservations();
  for (const reservation of list) {
    if (reservation.code === code) {
      reservation.status = 'rejected';
      reservation.declineReason = reason;
    }
  }
  saveList('medifind-reservations', list);
}

// The patient showed their code and paid. The packs leave the shelf, so stock goes down.
function collectReservation(code) {
  const list = getReservations();
  for (const reservation of list) {
    if (reservation.code === code) {
      reservation.status = 'collected';
      reservation.collectedAt = Date.now();
      const item = getStock(reservation.pharmacyId, reservation.medicineId);
      if (item !== null) {
        item.packs = Math.max(item.packs - reservation.quantity, 0);
        saveStock();
      }
    }
  }
  saveList('medifind-reservations', list);
}


// ---------- Changing stock ----------

// Set the price and number of packs of one medicine at one pharmacy.
// If the pharmacy did not list this medicine before, it is added.
function setStock(pharmacyId, medicineId, price, packs) {
  const item = getStock(pharmacyId, medicineId);
  if (item === null) {
    stock.push({ pharmacyId: Number(pharmacyId), medicineId: Number(medicineId), price: Number(price), packs: Number(packs) });
  } else {
    item.price = Number(price);
    item.packs = Number(packs);
  }
  saveStock();
}


// ---------- Accepting reservations (the on/off switch on the dashboard) ----------

function isAccepting(pharmacyId) {
  return localStorage.getItem('medifind-paused-' + pharmacyId) === null;
}

function setAccepting(pharmacyId, yes) {
  if (yes) {
    localStorage.removeItem('medifind-paused-' + pharmacyId);
  } else {
    localStorage.setItem('medifind-paused-' + pharmacyId, 'yes');
  }
}

// Patients can only reserve when the pharmacy is open AND accepting reservations.
function canReserve(pharmacy) {
  return pharmacy.isOpen && isAccepting(pharmacy.id);
}


// ---------- Demand: what patients near the pharmacy looked for this week ----------
// searches: how many people searched for it
// notFound: how many searched and found no stock nearby (unmet demand)
// waiting:  how many asked to be told when it is back in stock
const sampleDemand = [
  { medicineId: 1, searches: 64, notFound: 0, waiting: 0 },
  { medicineId: 3, searches: 58, notFound: 0, waiting: 0 },
  { medicineId: 5, searches: 47, notFound: 0, waiting: 0 },
  { medicineId: 4, searches: 31, notFound: 12, waiting: 9 },
  { medicineId: 8, searches: 22, notFound: 5, waiting: 0 },
  { medicineId: 6, searches: 19, notFound: 2, waiting: 1 },
  { medicineId: 7, searches: 14, notFound: 8, waiting: 6 },
  { medicineId: 9, searches: 12, notFound: 0, waiting: 0 }
];

const demand = loadList('medifind-demand', sampleDemand);

function getDemand(medicineId) {
  for (const item of demand) {
    if (item.medicineId === Number(medicineId)) {
      return item;
    }
  }
  return null;
}

// The "Notify waiting patients" button.
// Everyone watching this medicine is told it is back at this pharmacy.
// Returns how many patients were told (for the "SMS sent to 9 patients" message).
function notifyWaitingPatients(pharmacyId, medicineId) {
  let count = 0;

  // The sample patient's own alert (shows on their home page and My reservations).
  const alerts = getAlerts();
  for (const alert of alerts) {
    if (alert.medicineId === Number(medicineId) && alert.status === 'waiting') {
      alert.status = 'back';
      alert.pharmacyId = Number(pharmacyId);
      count = count + 1;
    }
  }
  saveAlerts(alerts);

  // The other waiting patients (sample numbers).
  const item = getDemand(medicineId);
  if (item !== null) {
    count = Math.max(count, item.waiting);
    item.waiting = 0;
    saveList('medifind-demand', demand);
  }
  return count;
}


// ============================================================
// Admin (the MediFind team)
// The pages that start with "admin-" use everything below.
// ============================================================

const adminUser = { name: 'Admin', team: 'Group 3 ops team', initials: 'AD' };


// ---------- Pharmacy applications (licence verification) ----------
// A pharmacy registers on pharmacy-signup.html. An admin checks the PCN licence
// and then verifies, rejects, or asks for more information.
// status: 'pending' | 'more-info' | 'verified' | 'rejected'
// hours: one row per day, like { day: 'Monday', closed: false, opens: '08:00', closes: '21:00' }

// Opening hours for the samples: Monday to Saturday the same, Sunday different.
function makeHours(opens, closes, sundayOpens, sundayCloses) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hours = [];
  for (const day of days) {
    if (day === 'Sunday') {
      hours.push({ day: day, closed: sundayOpens === '', opens: sundayOpens, closes: sundayCloses });
    } else {
      hours.push({ day: day, closed: false, opens: opens, closes: closes });
    }
  }
  return hours;
}

const sampleApplications = [
  {
    id: 'APP-101', name: 'North Bank Medics', address: '22 Gboko Road', area: 'North Bank', state: 'Benue',
    phone: '0806 000 3381', email: '', licenceNumber: 'PCN/PR/BN/0412-26', superintendent: 'Pharm. Terver Iorliam',
    licenceFileName: 'licence-northbank.jpg', open24: false, hours: makeHours('08:00', '21:00', '13:00', '18:00'),
    status: 'pending', submittedAt: Date.now() - 2 * 60 * ONE_MINUTE, resubmitted: false, reviewNote: ''
  },
  {
    id: 'APP-102', name: 'Allen Care Pharmacy', address: '15 Allen Avenue', area: 'Ikeja', state: 'Lagos',
    phone: '0703 000 9154', email: 'allencare@example.com', licenceNumber: 'PCN/PR/LA/0388-26', superintendent: 'Pharm. Hauwa Musa',
    licenceFileName: 'pcn-certificate.jpg', open24: false, hours: makeHours('07:30', '22:00', '', ''),
    status: 'pending', submittedAt: Date.now() - ONE_DAY, resubmitted: false, reviewNote: ''
  },
  {
    id: 'APP-103', name: 'Wuse Family Pharmacy', address: '12 Aminu Kano Crescent', area: 'Wuse 2', state: 'FCT (Abuja)',
    phone: '0814 000 2276', email: '', licenceNumber: 'PCN/PR/FC/0251-26', superintendent: 'Pharm. Ene Ochai',
    licenceFileName: 'licence-clear-photo.jpg', open24: true, hours: makeHours('00:00', '23:59', '00:00', '23:59'),
    status: 'pending', submittedAt: Date.now() - 3 * ONE_DAY, resubmitted: true,
    reviewNote: 'The licence photo was blurry. Please upload a clearer photo.'
  },
  {
    id: 'APP-098', name: 'Logo Health Pharmacy', address: 'Logo 1 Junction', area: 'Makurdi', state: 'Benue',
    phone: '0805 000 7712', email: '', licenceNumber: 'PCN/PR/BN/0199-26', superintendent: 'Pharm. Sesugh Akpera',
    licenceFileName: 'logo-health-licence.jpg', open24: false, hours: makeHours('08:00', '20:00', '', ''),
    status: 'verified', submittedAt: Date.now() - 6 * ONE_DAY, resubmitted: false, reviewNote: ''
  },
  {
    id: 'APP-095', name: 'Quick Meds Store', address: 'Wurukum Market', area: 'Makurdi', state: 'Benue',
    phone: '0909 000 4410', email: '', licenceNumber: 'BN-0000-QM', superintendent: '',
    licenceFileName: 'receipt.jpg', open24: false, hours: makeHours('09:00', '19:00', '', ''),
    status: 'rejected', submittedAt: Date.now() - 8 * ONE_DAY, resubmitted: false,
    reviewNote: 'This licence number is not on the PCN register. Patent medicine stores cannot be listed.'
  }
];

function getApplications() {
  return loadList('medifind-applications', sampleApplications);
}

function saveApplications(list) {
  saveList('medifind-applications', list);
}

function findApplication(id) {
  for (const application of getApplications()) {
    if (application.id === id) {
      return application;
    }
  }
  return null;
}

// The admin's decision. note is the message the pharmacy sees (can be '').
function reviewApplication(id, status, note) {
  const list = getApplications();
  for (const application of list) {
    if (application.id === id) {
      application.status = status;
      application.reviewNote = note;
      application.reviewedAt = Date.now();
    }
  }
  saveApplications(list);
}

// The application of the pharmacy using pharmacy-signup.html in this browser (or null).
function getMyApplication() {
  const myId = localStorage.getItem('medifind-my-application');
  if (myId === null) {
    return null;
  }
  return findApplication(myId);
}

// Save the form from pharmacy-signup.html.
// The first time it is added to the list; after "Edit my details" it replaces the old one
// and goes back to 'pending', so an admin checks it again.
function saveMyApplication(application) {
  const list = getApplications();
  const old = getMyApplication();
  application.status = 'pending';
  application.submittedAt = Date.now();

  if (old === null) {
    application.id = 'APP-' + (100 + list.length + 1);
    application.resubmitted = false;
    application.reviewNote = '';
    list.push(application);
    localStorage.setItem('medifind-my-application', application.id);
  } else {
    application.id = old.id;
    application.resubmitted = true;
    application.reviewNote = old.reviewNote;
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === old.id) {
        list[i] = application;
      }
    }
  }
  saveApplications(list);
  return application.id;
}

// Applications an admin still has to look at, oldest first.
function waitingApplications() {
  const waiting = [];
  for (const application of getApplications()) {
    if (application.status === 'pending') {
      waiting.push(application);
    }
  }
  waiting.sort(function (a, b) {
    return a.submittedAt - b.submittedAt;
  });
  return waiting;
}

// Pharmacies patients can find now, plus the ones admins verified in the portal demo.
function verifiedPharmacyCount() {
  let count = pharmacies.length;
  for (const application of getApplications()) {
    if (application.status === 'verified') {
      count = count + 1;
    }
  }
  return count;
}


// ---------- Medicine catalogue ----------

// Add a medicine to the catalogue. It gets the next free id.
function addMedicine(medicine) {
  let biggestId = 0;
  for (const item of medicines) {
    biggestId = Math.max(biggestId, item.id);
  }
  medicine.id = biggestId + 1;
  medicines.push(medicine);
  saveList('medifind-medicines', medicines);
  return medicine.id;
}

// Medicines pharmacies asked us to add (from the Stock page).
const sampleCatalogueRequests = [
  { id: 1, name: 'Losartan 50mg Tablet', pharmacyId: 1, note: 'Many hypertension patients ask for it', requestedAt: Date.now() - 3 * 60 * ONE_MINUTE },
  { id: 2, name: 'Vitamin C 1000mg Effervescent', pharmacyId: 1, note: '', requestedAt: Date.now() - 5 * 60 * ONE_MINUTE },
  { id: 3, name: 'Nifedipine 20mg Tablet', pharmacyId: 4, note: 'Retard tablets', requestedAt: Date.now() - 4 * ONE_DAY }
];

function getCatalogueRequests() {
  return loadList('medifind-catalogue-requests', sampleCatalogueRequests);
}

function addCatalogueRequest(pharmacyId, name, note) {
  const list = getCatalogueRequests();
  let biggestId = 0;
  for (const item of list) {
    biggestId = Math.max(biggestId, item.id);
  }
  list.push({ id: biggestId + 1, name: name, pharmacyId: Number(pharmacyId), note: note, requestedAt: Date.now() });
  saveList('medifind-catalogue-requests', list);
}

// Remove a request once the admin has added the medicine (or said no).
function removeCatalogueRequest(id) {
  const kept = [];
  for (const item of getCatalogueRequests()) {
    if (item.id !== Number(id)) {
      kept.push(item);
    }
  }
  saveList('medifind-catalogue-requests', kept);
}


// ---------- Moderation & flags ----------
// Things the team must decide about. status: 'open' or 'done' (decision says what was done).
const sampleFlags = [
  {
    id: 1, type: 'No-stock declines', title: 'Bola Care Pharmacy, Old GRA', pharmacyId: 3,
    detail: 'Declined 3 reservations for "no stock" in 30 days. Their stock list may be out of date.',
    actions: ['Message owner', 'Hide listing for 7 days'], status: 'open', decision: ''
  },
  {
    id: 2, type: 'Reported review', title: '"Rude staff, avoid this place. Call me on 0805..."', pharmacyId: 4,
    detail: 'On Doose Family Pharmacy. Contains a phone number.',
    actions: ['Keep', 'Remove review'], status: 'open', decision: ''
  },
  {
    id: 3, type: 'Repeat no-shows', title: 'Patient 0814 ··· 2276', pharmacyId: null,
    detail: '4 reservations expired without pickup in 30 days.',
    actions: ['Send reminder', 'Limit to 1 active reservation'], status: 'open', decision: ''
  }
];

function getFlags() {
  return loadList('medifind-flags', sampleFlags);
}

function openFlagCount() {
  let count = 0;
  for (const flag of getFlags()) {
    if (flag.status === 'open') {
      count = count + 1;
    }
  }
  return count;
}

// The team decided: remember what they chose.
function resolveFlag(id, decision) {
  const list = getFlags();
  for (const flag of list) {
    if (flag.id === Number(id)) {
      flag.status = 'done';
      flag.decision = decision;
    }
  }
  saveList('medifind-flags', list);
}


// ---------- Platform numbers for the analytics page (sample, last 30 days) ----------
// The backend will calculate these. Goals come from the PRD.
const adminStats = {
  collected: 1284, collectedChange: 38,                       // reservations collected, % up on the 30 days before
  weeklyCollected: [142, 160, 171, 196, 230, 262, 301, 361],  // the last 8 weeks, oldest first
  searchToReservation: 17, searchToReservationGoal: 20,       // %
  pickupRate: 81, pickupRateGoal: 80,                         // %
  declinedNoStock: 7, declinedNoStockGoal: 10,                // % (goal: under 10%)
  medianReserveSeconds: 160, medianReserveGoalSeconds: 180,   // time to find and reserve (goal: under 3 min)
  pharmacyGoal: '20–30',
  unmetByArea: [
    { area: 'Lagos', count: 96 },
    { area: 'Abuja', count: 71 },
    { area: 'Makurdi', count: 64 },
    { area: 'Port Harcourt', count: 38 },
    { area: 'Kano', count: 21 }
  ]
};
