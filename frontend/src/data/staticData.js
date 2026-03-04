export const initialEquipments = [
  // --- Magasin (OK propreté) ---
  {
    ref: "EQP-0001",
    description: "Jeu de format A",
    qrValue: "EQP-0001",
    lastCleanedAt: "2026-02-26T08:00:00.000Z",
    cleanUntil: "2026-03-20T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0003",
    description: "Guide latéral",
    qrValue: "EQP-0003",
    lastCleanedAt: "2026-02-23T10:00:00.000Z",
    cleanUntil: "2026-03-18T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0005",
    description: "Bac inox",
    qrValue: "EQP-0005",
    lastCleanedAt: "2026-02-28T09:30:00.000Z",
    cleanUntil: "2026-03-22T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0006",
    description: "Clé de réglage",
    qrValue: "EQP-0006",
    lastCleanedAt: "2026-03-01T08:00:00.000Z",
    cleanUntil: "2026-03-25T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0007",
    description: "Matrice 8mm",
    qrValue: "EQP-0007",
    lastCleanedAt: "2026-03-01T09:00:00.000Z",
    cleanUntil: "2026-03-26T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0010",
    description: "Rouleau d’entraînement",
    qrValue: "EQP-0010",
    lastCleanedAt: "2026-03-02T07:30:00.000Z",
    cleanUntil: "2026-03-27T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0011",
    description: "Jeu de format C",
    qrValue: "EQP-0011",
    lastCleanedAt: "2026-03-01T08:00:00.000Z",
    cleanUntil: "2026-03-19T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0012",
    description: "Guide latéral renforcé",
    qrValue: "EQP-0012",
    lastCleanedAt: "2026-03-01T08:30:00.000Z",
    cleanUntil: "2026-03-21T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0013",
    description: "Bac inox (grand)",
    qrValue: "EQP-0013",
    lastCleanedAt: "2026-03-01T09:00:00.000Z",
    cleanUntil: "2026-03-23T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0014",
    description: "Pince de serrage",
    qrValue: "EQP-0014",
    lastCleanedAt: "2026-03-02T09:00:00.000Z",
    cleanUntil: "2026-03-28T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0015",
    description: "Gabarit de contrôle",
    qrValue: "EQP-0015",
    lastCleanedAt: "2026-03-02T10:00:00.000Z",
    cleanUntil: "2026-03-24T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },

  // --- Cas "bloqué nettoyage <3j" (utile pour tester le message) ---
  {
    ref: "EQP-0025",
    description: "Joint silicone (bloqué <3j)",
    qrValue: "EQP-0025",
    lastCleanedAt: "2026-02-25T10:00:00.000Z",
    cleanUntil: "2026-03-04T23:59:59.000Z", // ⚠️ proche / <3j
    locationStatus: "en_magasin",
    lineName: null
  },

  // --- Sur ligne (à récupérer) : propreté non bloquante ---
  {
    ref: "EQP-0002",
    description: "Poussoir 12mm (à récupérer)",
    qrValue: "EQP-0002",
    lastCleanedAt: "2026-02-24T10:00:00.000Z",
    cleanUntil: "2026-03-03T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 1"
  },
  {
    ref: "EQP-0004",
    description: "Entonnoir (à récupérer)",
    qrValue: "EQP-0004",
    lastCleanedAt: "2026-02-22T10:00:00.000Z",
    cleanUntil: "2026-03-01T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 2"
  },
  {
    ref: "EQP-0008",
    description: "Buse (ancienne) – à récupérer",
    qrValue: "EQP-0008",
    lastCleanedAt: "2026-02-15T10:00:00.000Z",
    cleanUntil: "2026-02-20T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 1"
  },
  {
    ref: "EQP-0009",
    description: "Tige de guidage – à récupérer",
    qrValue: "EQP-0009",
    lastCleanedAt: "2026-02-16T10:00:00.000Z",
    cleanUntil: "2026-02-22T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 2"
  },
  {
    ref: "EQP-0016",
    description: "Bavette – à récupérer",
    qrValue: "EQP-0016",
    lastCleanedAt: "2026-02-10T10:00:00.000Z",
    cleanUntil: "2026-02-18T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 3"
  },
  {
    ref: "EQP-0017",
    description: "Étoile de transfert – à récupérer",
    qrValue: "EQP-0017",
    lastCleanedAt: "2026-02-12T10:00:00.000Z",
    cleanUntil: "2026-02-19T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 1"
  },
  {
    ref: "EQP-0020",
    description: "Capot de protection – à récupérer",
    qrValue: "EQP-0020",
    lastCleanedAt: "2026-02-18T10:00:00.000Z",
    cleanUntil: "2026-02-25T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: "Ligne 3"
  }
];

export const initialCarts = [
  { ref: "CRT-001", qrValue: "CRT-001", status: "disponible" },
  { ref: "CRT-002", qrValue: "CRT-002", status: "disponible" },
  { ref: "CRT-003", qrValue: "CRT-003", status: "maintenance" },
  { ref: "CRT-004", qrValue: "CRT-004", status: "disponible" },
  { ref: "CRT-005", qrValue: "CRT-005", status: "disponible" },
  { ref: "CRT-006", qrValue: "CRT-006", status: "disponible" }
];

export const initialCartRequests = [
  /**
   * USE CASE 1 — À livrer : à faire + pas de chariot assigné
   * USE CASE 1bis — À récupérer : existe, mais "en attente (livraison)"
   */
  {
    id: "REQ-0001",
    demandeur: "Theo",
    outilleurResponsable: "Quentin",
    ligneProduction: "Ligne 1",
    dateDemande: "2026-03-01T07:30:00.000Z",
    dateSouhaitee: "2026-03-03T07:30:00.000Z",
    status: "à faire",
    cartRef: null,
    requiredEquipmentRefs: ["EQP-0001", "EQP-0005"],
    pickedEquipmentRefs: [],
    retrieveEquipmentRefs: ["EQP-0002", "EQP-0008"],
    // scannés par l’opérateur sur ligne (avant que ce soit "prêt à récupérer")
    retrieveScannedRefs: [],
    retrieveReceivedByToolingAt: null
  },

  /**
   * USE CASE 2 — À livrer : en cours (partiel)
   * À récupérer : existe mais pas prêt car livraison pas complète
   */
  {
    id: "REQ-0002",
    demandeur: "Christophe",
    outilleurResponsable: "Karim",
    ligneProduction: "Ligne 2",
    dateDemande: "2026-03-01T12:00:00.000Z",
    dateSouhaitee: "2026-03-04T12:00:00.000Z",
    status: "en cours",
    cartRef: "CRT-002",
    requiredEquipmentRefs: ["EQP-0003", "EQP-0006", "EQP-0007"],
    pickedEquipmentRefs: ["EQP-0003"],
    retrieveEquipmentRefs: ["EQP-0004", "EQP-0009"],
    retrieveScannedRefs: [],
    retrieveReceivedByToolingAt: null
  },

  /**
   * USE CASE 3 — Livraison OK (prêt) + récupération PAS ENCORE SCANNÉE
   * => Onglet "À récupérer" doit afficher "Pas encore scanné"
   */
  {
    id: "REQ-0003",
    demandeur: "Sofia",
    outilleurResponsable: "Quentin",
    ligneProduction: "Ligne 1",
    dateDemande: "2026-03-02T08:10:00.000Z",
    dateSouhaitee: "2026-03-03T10:00:00.000Z",
    status: "prêt",
    cartRef: "CRT-001",
    requiredEquipmentRefs: ["EQP-0011", "EQP-0012", "EQP-0013"],
    pickedEquipmentRefs: ["EQP-0011", "EQP-0012", "EQP-0013"],
    retrieveEquipmentRefs: ["EQP-0002", "EQP-0017"],
    retrieveScannedRefs: [], // 👈 pas encore scanné par l'opérateur
    retrieveReceivedByToolingAt: null,

    // optionnel : pour ton futur flux opérateur (signature + OF)
    operatorReceivedAt: "2026-03-03T10:30:00.000Z",
    operatorName: "Amine",
    ofCode: null
  },

  /**
   * USE CASE 4 — Livraison OK + récupération SCAN PARTIEL
   * => Onglet "À récupérer" : "Scan en cours"
   */
  {
    id: "REQ-0004",
    demandeur: "Mehdi",
    outilleurResponsable: "Karim",
    ligneProduction: "Ligne 3",
    dateDemande: "2026-03-02T11:20:00.000Z",
    dateSouhaitee: "2026-03-03T14:00:00.000Z",
    status: "prêt",
    cartRef: "CRT-004",
    requiredEquipmentRefs: ["EQP-0010", "EQP-0014"],
    pickedEquipmentRefs: ["EQP-0010", "EQP-0014"],
    retrieveEquipmentRefs: ["EQP-0016", "EQP-0020"],
    retrieveScannedRefs: ["EQP-0016"], // 👈 1/2 scanné
    retrieveReceivedByToolingAt: null,

    operatorReceivedAt: "2026-03-03T14:10:00.000Z",
    operatorName: "Ines",
    ofCode: "OF-2026-00031"
  },

  /**
   * USE CASE 5 — Livraison OK + récupération TOUT SCANNÉ => PRÊT À RÉCUPÉRER
   */
  {
    id: "REQ-0005",
    demandeur: "Claire",
    outilleurResponsable: "Karim",
    ligneProduction: "Ligne 2",
    dateDemande: "2026-03-02T14:00:00.000Z",
    dateSouhaitee: "2026-03-03T15:00:00.000Z",
    status: "prêt",
    cartRef: "CRT-005",
    requiredEquipmentRefs: ["EQP-0006", "EQP-0015"],
    pickedEquipmentRefs: ["EQP-0006", "EQP-0015"],
    retrieveEquipmentRefs: ["EQP-0004", "EQP-0009"],
    retrieveScannedRefs: ["EQP-0004", "EQP-0009"], // 👈 2/2 scanné
    retrieveReceivedByToolingAt: null,

    operatorReceivedAt: "2026-03-03T15:05:00.000Z",
    operatorName: "Yanis",
    ofCode: "OF-2026-00044"
  },

  /**
   * USE CASE 6 — Livraison OK + récupération scannée + OUTILLEUR A DÉJÀ RÉCUPÉRÉ (VALIDÉ)
   * => Onglet "À récupérer" : "Récupéré"
   */
  {
    id: "REQ-0006",
    demandeur: "Nina",
    outilleurResponsable: "Quentin",
    ligneProduction: "Ligne 3",
    dateDemande: "2026-03-02T16:10:00.000Z",
    dateSouhaitee: "2026-03-03T16:30:00.000Z",
    status: "prêt",
    cartRef: "CRT-006",
    requiredEquipmentRefs: ["EQP-0001", "EQP-0007"],
    pickedEquipmentRefs: ["EQP-0001", "EQP-0007"],
    retrieveEquipmentRefs: ["EQP-0016", "EQP-0020"],
    retrieveScannedRefs: ["EQP-0016", "EQP-0020"],
    retrieveReceivedByToolingAt: "2026-03-03T17:10:00.000Z",
    retrieveReceivedByToolingName: "Quentin",

    operatorReceivedAt: "2026-03-03T16:35:00.000Z",
    operatorName: "Salma",
    ofCode: "OF-2026-00055"
  },

  /**
   * USE CASE 7 — Livraison OK mais aucune récupération (n’apparait PAS dans l’onglet récupérer)
   */
  {
    id: "REQ-0007",
    demandeur: "Lucas",
    outilleurResponsable: "Karim",
    ligneProduction: "Ligne 1",
    dateDemande: "2026-03-03T06:40:00.000Z",
    dateSouhaitee: "2026-03-05T08:00:00.000Z",
    status: "prêt",
    cartRef: "CRT-002",
    requiredEquipmentRefs: ["EQP-0011"],
    pickedEquipmentRefs: ["EQP-0011"],
    retrieveEquipmentRefs: [],
    retrieveScannedRefs: [],
    retrieveReceivedByToolingAt: null
  },

  /**
   * USE CASE 8 — Cas "bloqué nettoyage" (équipement <3j) présent dans la demande
   * -> tu verras que l’outilleur ne pourra pas l’ajouter tant que nettoyage non fait (selon ta règle actuelle)
   */
  {
    id: "REQ-0008",
    demandeur: "Sarah",
    outilleurResponsable: "Quentin",
    ligneProduction: "Ligne 2",
    dateDemande: "2026-03-03T07:15:00.000Z",
    dateSouhaitee: "2026-03-04T09:00:00.000Z",
    status: "en cours",
    cartRef: "CRT-004",
    requiredEquipmentRefs: ["EQP-0025", "EQP-0005"],
    pickedEquipmentRefs: ["EQP-0005"],
    retrieveEquipmentRefs: ["EQP-0004"],
    retrieveScannedRefs: [],
    retrieveReceivedByToolingAt: null
  }
];