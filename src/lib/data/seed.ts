import type { Client, Invoice, Organization, UserProfile } from "@/lib/types";

export const seedUser: UserProfile = {
  id: "u_1",
  fullName: "Aminata Diallo",
  email: "aminata@kanakomo.sn",
  phone: "+221 77 412 58 30",
};

export const seedOrganization: Organization = {
  id: "org_1",
  name: "Kanakomo Studio",
  legalName: "Kanakomo Studio SARL",
  email: "contact@kanakomo.sn",
  phone: "+221 33 820 14 75",
  address: "Rue 10, Point E",
  city: "Dakar",
  country: "Sénégal",
  taxId: "NINEA 008765432 2V2",
  rccm: "SN-DKR-2023-B-12345",
  logoUrl: null,
  currency: "XOF",
  defaultTaxRate: 18,
  invoicePrefix: "FAC",
  paymentTermsDays: 30,
  defaultNotes:
    "Merci pour votre confiance. Tout retard de paiement entraîne une pénalité de 1,5 % par mois.",
  paymentDetails: {
    wave: "+221 77 412 58 30",
    orangeMoney: "+221 77 412 58 30",
    bankName: "Ecobank Sénégal",
    iban: "SN08 SN010 01001 000123456789 75",
  },
};

export const seedClients: Client[] = [
  { id: "c_1", name: "Teranga Digital", contactName: "Moussa Ndiaye", email: "moussa@teranga-digital.sn", phone: "+221 77 654 32 10", address: "Immeuble Kebe, Plateau", city: "Dakar", country: "Sénégal", taxId: "NINEA 007654321", createdAt: "2026-03-12" },
  { id: "c_2", name: "Baobab Logistique", contactName: "Fatou Sow", email: "f.sow@baobab-log.com", phone: "+221 78 120 45 67", address: "Zone industrielle, Km 4,5", city: "Dakar", country: "Sénégal", createdAt: "2026-04-02" },
  { id: "c_3", name: "Abidjan Tech Hub", contactName: "Koffi Kouassi", email: "koffi@abidjantechhub.ci", phone: "+225 07 08 45 12 90", address: "Boulevard Latrille, Cocody", city: "Abidjan", country: "Côte d'Ivoire", taxId: "NCC 1904567 K", createdAt: "2026-05-18" },
  { id: "c_4", name: "Sahel Agro SARL", contactName: "Ibrahim Traoré", email: "contact@sahelagro.ml", phone: "+223 76 45 89 12", address: "ACI 2000, Hamdallaye", city: "Bamako", country: "Mali", createdAt: "2026-06-07" },
  { id: "c_5", name: "Keur Immobilier", contactName: "Awa Fall", email: "awa.fall@keurimmo.sn", phone: "+221 76 300 11 22", address: "Almadies, Route de Ngor", city: "Dakar", country: "Sénégal", createdAt: "2026-07-21" },
  { id: "c_6", name: "Lomé Events", contactName: "Kodjo Mensah", email: "hello@lome-events.tg", phone: "+228 90 12 34 56", address: "Boulevard du 13 Janvier", city: "Lomé", country: "Togo", createdAt: "2026-08-15" },
  { id: "c_7", name: "Maison Wax Couture", contactName: "Mariam Ouédraogo", email: "mariam@waxcouture.bf", phone: "+226 70 22 33 44", address: "Avenue Kwame Nkrumah", city: "Ouagadougou", country: "Burkina Faso", createdAt: "2026-09-03" },
  { id: "c_8", name: "Cotonou Pharma Distribution", contactName: "Sènan Houngbo", email: "achats@cpd.bj", phone: "+229 97 65 43 21", address: "Quartier Ganhi", city: "Cotonou", country: "Bénin", taxId: "IFU 3201901234567", createdAt: "2026-10-10" },
  { id: "c_9", name: "Atelier Ndar Architecture", contactName: "Cheikh Diop", email: "cheikh@ndar-archi.sn", phone: "+221 77 310 22 40", address: "Île Nord", city: "Saint-Louis", country: "Sénégal", createdAt: "2026-10-14" },
  { id: "c_10", name: "Yopougon Foods SA", contactName: "Bintou Koné", email: "bkone@yopfoods.ci", phone: "+225 05 44 18 90 11", address: "Zone industrielle Yopougon", city: "Abidjan", country: "Côte d'Ivoire", createdAt: "2026-10-18" },
  { id: "c_11", name: "Dakar Solar Energy", contactName: "Ousmane Ba", email: "ousmane@dakarsolar.sn", phone: "+221 77 880 12 05", address: "VDN, Sacré-Cœur 3", city: "Dakar", country: "Sénégal", taxId: "NINEA 009112233", createdAt: "2026-10-21" },
  { id: "c_12", name: "Douala Maritime Services", contactName: "Jean-Paul Mbarga", email: "jp.mbarga@dms-cm.com", phone: "+237 6 99 12 34 56", address: "Bonanjo, Rue Joss", city: "Douala", country: "Cameroun", createdAt: "2026-10-25" },
  { id: "c_13", name: "Niamey BTP Conseil", contactName: "Mamadou Issoufou", email: "contact@niameybtp.ne", phone: "+227 96 40 21 88", address: "Quartier Plateau", city: "Niamey", country: "Niger", createdAt: "2026-10-29" },
  { id: "c_14", name: "Kigali Coffee Roasters", contactName: "Aline Uwimana", email: "aline@kigalicoffee.rw", phone: "+250 788 123 456", address: "KN 4 Ave", city: "Kigali", country: "Rwanda", createdAt: "2026-11-01" },
  { id: "c_15", name: "Libreville Médias", contactName: "Marc Ondo", email: "mondo@lvbmedias.ga", phone: "+241 07 45 22 19", address: "Boulevard Triomphal", city: "Libreville", country: "Gabon", createdAt: "2026-11-04" },
  { id: "c_16", name: "Faso Transit Express", contactName: "Salif Compaoré", email: "salif@fasotransit.bf", phone: "+226 76 11 22 33", address: "Ouaga 2000", city: "Ouagadougou", country: "Burkina Faso", createdAt: "2026-11-07" },
  { id: "c_17", name: "Plateau Conseil RH", contactName: "Nadia Bamba", email: "nbamba@plateaurh.ci", phone: "+225 07 77 32 10 44", address: "Avenue Chardy, Plateau", city: "Abidjan", country: "Côte d'Ivoire", createdAt: "2026-11-10" },
  { id: "c_18", name: "Saly Resort & Spa", contactName: "Pape Sarr", email: "direction@salyresort.sn", phone: "+221 77 501 99 88", address: "Route de Saly", city: "Mbour", country: "Sénégal", createdAt: "2026-11-12" },
  { id: "c_19", name: "Bobo Textile Moderne", contactName: "Aminata Sanogo", email: "contact@bobotextile.bf", phone: "+226 70 88 45 10", address: "Avenue de la Nation", city: "Bobo-Dioulasso", country: "Burkina Faso", createdAt: "2026-11-15" },
  { id: "c_20", name: "Bamako FinTech Lab", contactName: "Modibo Keita", email: "modibo@bflab.ml", phone: "+223 79 10 20 30", address: "Badalabougou", city: "Bamako", country: "Mali", createdAt: "2026-11-19" },
  { id: "c_21", name: "Porto-Novo Bio", contactName: "Chantal Dossou", email: "chantal@pnbio.bj", phone: "+229 95 14 28 36", address: "Quartier Ouando", city: "Porto-Novo", country: "Bénin", createdAt: "2026-11-22" },
  { id: "c_22", name: "Thiès Équipements", contactName: "Lamine Gueye", email: "lamine@thies-equip.sn", phone: "+221 76 900 41 20", address: "Avenue Léopold Sédar Senghor", city: "Thiès", country: "Sénégal", createdAt: "2026-11-26" },
];

const vat = 18;

export const seedInvoices: Invoice[] = [
  {
    id: "inv_1", number: "FAC-2026-0001", clientId: "c_1", status: "paid", currency: "XOF",
    issueDate: "2026-07-05", dueDate: "2026-08-04", createdAt: "2026-07-05", sentAt: "2026-07-05", paidAt: "2026-07-28",
    items: [
      { id: "l1", description: "Refonte de l'identité visuelle", quantity: 1, unitPrice: 850_000, taxRate: vat },
      { id: "l2", description: "Charte graphique (PDF)", quantity: 1, unitPrice: 250_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 1_298_000, paidOn: "2026-07-28", method: "bank_transfer", reference: "VIR-77812" }],
  },
  {
    id: "inv_2", number: "FAC-2026-0002", clientId: "c_2", status: "paid", currency: "XOF",
    issueDate: "2026-07-22", dueDate: "2026-08-21", createdAt: "2026-07-22", sentAt: "2026-07-22", paidAt: "2026-08-19",
    items: [
      { id: "l1", description: "Application de suivi de flotte — sprint 1", quantity: 10, unitPrice: 120_000, taxRate: vat },
    ],
    discount: { type: "percent", value: 5 }, notes: "",
    payments: [{ id: "p1", amount: 1_345_200, paidOn: "2026-08-19", method: "bank_transfer" }],
  },
  {
    id: "inv_3", number: "FAC-2026-0003", clientId: "c_3", status: "paid", currency: "XOF",
    issueDate: "2026-08-10", dueDate: "2026-09-09", createdAt: "2026-08-10", sentAt: "2026-08-10", paidAt: "2026-09-02",
    items: [
      { id: "l1", description: "Atelier design thinking (journée)", quantity: 2, unitPrice: 300_000, taxRate: vat },
      { id: "l2", description: "Frais de déplacement Dakar–Abidjan", quantity: 1, unitPrice: 185_000, taxRate: 0 },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 893_000, paidOn: "2026-09-02", method: "wave", reference: "WV-4F9K2" }],
  },
  {
    id: "inv_4", number: "FAC-2026-0004", clientId: "c_4", status: "paid", currency: "XOF",
    issueDate: "2026-09-01", dueDate: "2026-10-01", createdAt: "2026-09-01", sentAt: "2026-09-01", paidAt: "2026-10-05",
    items: [
      { id: "l1", description: "Site vitrine 5 pages", quantity: 1, unitPrice: 650_000, taxRate: vat },
      { id: "l2", description: "Hébergement et nom de domaine (1 an)", quantity: 1, unitPrice: 90_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [
      { id: "p1", amount: 400_000, paidOn: "2026-09-15", method: "orange_money", reference: "OM-559201" },
      { id: "p2", amount: 473_200, paidOn: "2026-10-05", method: "orange_money", reference: "OM-602144" },
    ],
  },
  {
    id: "inv_5", number: "FAC-2026-0005", clientId: "c_5", status: "sent", currency: "XOF",
    issueDate: "2026-09-20", dueDate: "2026-10-20", createdAt: "2026-09-20", sentAt: "2026-09-20",
    items: [
      { id: "l1", description: "Shooting photo — 12 biens immobiliers", quantity: 12, unitPrice: 45_000, taxRate: vat },
      { id: "l2", description: "Visite virtuelle 360°", quantity: 4, unitPrice: 75_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 300_000, paidOn: "2026-10-12", method: "wave" }],
  },
  {
    id: "inv_6", number: "FAC-2026-0006", clientId: "c_1", status: "paid", currency: "XOF",
    issueDate: "2026-10-03", dueDate: "2026-11-02", createdAt: "2026-10-03", sentAt: "2026-10-03", paidAt: "2026-10-30",
    items: [
      { id: "l1", description: "Campagne réseaux sociaux — octobre", quantity: 1, unitPrice: 450_000, taxRate: vat },
      { id: "l2", description: "Création de visuels", quantity: 15, unitPrice: 15_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 796_500, paidOn: "2026-10-30", method: "bank_transfer" }],
  },
  {
    id: "inv_7", number: "FAC-2026-0007", clientId: "c_6", status: "sent", currency: "XOF",
    issueDate: "2026-10-18", dueDate: "2026-11-17", createdAt: "2026-10-18", sentAt: "2026-10-18",
    items: [
      { id: "l1", description: "Habillage graphique du festival", quantity: 1, unitPrice: 980_000, taxRate: vat },
      { id: "l2", description: "Impression de kakémonos", quantity: 6, unitPrice: 35_000, taxRate: vat },
    ],
    discount: { type: "amount", value: 50_000 }, notes: "",
    payments: [],
  },
  {
    id: "inv_8", number: "FAC-2026-0008", clientId: "c_7", status: "paid", currency: "XOF",
    issueDate: "2026-11-02", dueDate: "2026-12-02", createdAt: "2026-11-02", sentAt: "2026-11-02", paidAt: "2026-11-25",
    items: [
      { id: "l1", description: "Boutique e-commerce (Shopify)", quantity: 1, unitPrice: 1_200_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 1_416_000, paidOn: "2026-11-25", method: "bank_transfer" }],
  },
  {
    id: "inv_9", number: "FAC-2026-0009", clientId: "c_8", status: "sent", currency: "XOF",
    issueDate: "2026-11-15", dueDate: "2026-12-15", createdAt: "2026-11-15", sentAt: "2026-11-15",
    items: [
      { id: "l1", description: "Audit UX du portail de commande", quantity: 1, unitPrice: 750_000, taxRate: vat },
      { id: "l2", description: "Prototype interactif", quantity: 1, unitPrice: 400_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [],
  },
  {
    id: "inv_10", number: "FAC-2026-0010", clientId: "c_3", status: "sent", currency: "XOF",
    issueDate: "2026-12-01", dueDate: "2026-12-31", createdAt: "2026-12-01", sentAt: "2026-12-01",
    items: [
      { id: "l1", description: "Maintenance plateforme — décembre", quantity: 1, unitPrice: 350_000, taxRate: vat },
      { id: "l2", description: "Développement de fonctionnalités (jour)", quantity: 4.5, unitPrice: 110_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 200_000, paidOn: "2026-12-08", method: "wave" }],
  },
  {
    id: "inv_11", number: "FAC-2026-0011", clientId: "c_2", status: "paid", currency: "XOF",
    issueDate: "2026-12-04", dueDate: "2027-01-03", createdAt: "2026-12-04", sentAt: "2026-12-04", paidAt: "2026-12-11",
    items: [
      { id: "l1", description: "Application de suivi de flotte — sprint 2", quantity: 8, unitPrice: 120_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 1_132_800, paidOn: "2026-12-11", method: "bank_transfer" }],
  },
  {
    id: "inv_12", number: "FAC-2026-0012", clientId: "c_5", status: "cancelled", currency: "XOF",
    issueDate: "2026-11-08", dueDate: "2026-12-08", createdAt: "2026-11-08", sentAt: "2026-11-08",
    items: [
      { id: "l1", description: "Brochure commerciale", quantity: 500, unitPrice: 1_200, taxRate: vat },
    ],
    discount: null, notes: "Annulée à la demande du client.",
    payments: [],
  },
  {
    id: "inv_13", number: "BROUILLON", clientId: "c_4", status: "draft", currency: "XOF",
    issueDate: "2026-12-14", dueDate: "2027-01-13", createdAt: "2026-12-14",
    items: [
      { id: "l1", description: "Application mobile de collecte terrain", quantity: 1, unitPrice: 2_400_000, taxRate: vat },
      { id: "l2", description: "Formation des agents (session)", quantity: 3, unitPrice: 150_000, taxRate: vat },
    ],
    discount: { type: "percent", value: 10 }, notes: "",
    payments: [],
  },
  {
    id: "inv_14", number: "BROUILLON", clientId: "c_6", status: "draft", currency: "XOF",
    issueDate: "2026-12-15", dueDate: "2027-01-14", createdAt: "2026-12-15",
    items: [
      { id: "l1", description: "Couverture vidéo de l'événement", quantity: 2, unitPrice: 275_000, taxRate: vat },
    ],
    discount: null, notes: "",
    payments: [],
  },
  {
    id: "inv_15", number: "FAC-2026-0013", clientId: "c_9", status: "paid", currency: "XOF",
    issueDate: "2026-10-16", dueDate: "2026-11-15", createdAt: "2026-10-16", sentAt: "2026-10-16", paidAt: "2026-11-10",
    items: [{ id: "l1", description: "Site portfolio architecte", quantity: 1, unitPrice: 520_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 613_600, paidOn: "2026-11-10", method: "wave" }],
  },
  {
    id: "inv_16", number: "FAC-2026-0014", clientId: "c_10", status: "sent", currency: "XOF",
    issueDate: "2026-11-05", dueDate: "2026-12-05", createdAt: "2026-11-05", sentAt: "2026-11-05",
    items: [{ id: "l1", description: "Packaging gamme jus locaux", quantity: 3, unitPrice: 180_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [],
  },
  {
    id: "inv_17", number: "FAC-2026-0015", clientId: "c_11", status: "paid", currency: "XOF",
    issueDate: "2026-11-10", dueDate: "2026-12-10", createdAt: "2026-11-10", sentAt: "2026-11-10", paidAt: "2026-11-29",
    items: [{ id: "l1", description: "Plaquette commerciale solaire", quantity: 1, unitPrice: 380_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 448_400, paidOn: "2026-11-29", method: "orange_money" }],
  },
  {
    id: "inv_18", number: "FAC-2026-0016", clientId: "c_12", status: "sent", currency: "XOF",
    issueDate: "2026-12-02", dueDate: "2027-01-01", createdAt: "2026-12-02", sentAt: "2026-12-02",
    items: [{ id: "l1", description: "Portail client suivi conteneurs", quantity: 1, unitPrice: 1_450_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 500_000, paidOn: "2026-12-05", method: "bank_transfer" }],
  },
  {
    id: "inv_19", number: "FAC-2026-0017", clientId: "c_13", status: "paid", currency: "XOF",
    issueDate: "2026-11-12", dueDate: "2026-12-12", createdAt: "2026-11-12", sentAt: "2026-11-12", paidAt: "2026-12-01",
    items: [{ id: "l1", description: "Audit présence digitale", quantity: 1, unitPrice: 290_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 342_200, paidOn: "2026-12-01", method: "bank_transfer" }],
  },
  {
    id: "inv_20", number: "FAC-2026-0018", clientId: "c_15", status: "sent", currency: "XOF",
    issueDate: "2026-12-06", dueDate: "2027-01-05", createdAt: "2026-12-06", sentAt: "2026-12-06",
    items: [{ id: "l1", description: "Habillage chaîne YouTube", quantity: 1, unitPrice: 260_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [],
  },
  {
    id: "inv_21", number: "FAC-2026-0019", clientId: "c_16", status: "paid", currency: "XOF",
    issueDate: "2026-11-18", dueDate: "2026-12-18", createdAt: "2026-11-18", sentAt: "2026-11-18", paidAt: "2026-12-09",
    items: [{ id: "l1", description: "Création logo et papeterie", quantity: 1, unitPrice: 310_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 365_800, paidOn: "2026-12-09", method: "orange_money" }],
  },
  {
    id: "inv_22", number: "FAC-2026-0020", clientId: "c_17", status: "sent", currency: "XOF",
    issueDate: "2026-12-08", dueDate: "2027-01-07", createdAt: "2026-12-08", sentAt: "2026-12-08",
    items: [{ id: "l1", description: "Intégration espace carrières", quantity: 1, unitPrice: 480_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [],
  },
  {
    id: "inv_23", number: "FAC-2026-0021", clientId: "c_18", status: "paid", currency: "XOF",
    issueDate: "2026-11-22", dueDate: "2026-12-22", createdAt: "2026-11-22", sentAt: "2026-11-22", paidAt: "2026-12-10",
    items: [{ id: "l1", description: "Refonte moteur de réservation", quantity: 1, unitPrice: 890_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 1_050_200, paidOn: "2026-12-10", method: "wave" }],
  },
  {
    id: "inv_24", number: "FAC-2026-0022", clientId: "c_20", status: "sent", currency: "XOF",
    issueDate: "2026-12-10", dueDate: "2027-01-09", createdAt: "2026-12-10", sentAt: "2026-12-10",
    items: [{ id: "l1", description: "Design system application mobile", quantity: 1, unitPrice: 1_100_000, taxRate: vat }],
    discount: { type: "percent", value: 5 }, notes: "",
    payments: [],
  },
  {
    id: "inv_25", number: "FAC-2026-0023", clientId: "c_21", status: "paid", currency: "XOF",
    issueDate: "2026-12-03", dueDate: "2027-01-02", createdAt: "2026-12-03", sentAt: "2026-12-03", paidAt: "2026-12-12",
    items: [{ id: "l1", description: "Étiquettes produits bio (série de 5)", quantity: 5, unitPrice: 55_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [{ id: "p1", amount: 324_500, paidOn: "2026-12-12", method: "mtn_momo" }],
  },
  {
    id: "inv_26", number: "BROUILLON", clientId: "c_22", status: "draft", currency: "XOF",
    issueDate: "2026-12-15", dueDate: "2027-01-14", createdAt: "2026-12-15",
    items: [{ id: "l1", description: "Catalogue matériel BTP 2027", quantity: 1, unitPrice: 420_000, taxRate: vat }],
    discount: null, notes: "",
    payments: [],
  },
];
