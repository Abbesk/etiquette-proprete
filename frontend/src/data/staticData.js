export const initialEquipments = [
  {
    ref: "EQP-0001",
    description: "Jeu de format A",
    qrValue: "EQP-0001",
    lastCleanedAt: "2026-02-26T08:00:00.000Z",
    cleanUntil: "2026-03-05T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0002",
    description: "Poussoir 12mm",
    qrValue: "EQP-0002",
    lastCleanedAt: "2026-02-24T10:00:00.000Z",
    cleanUntil: "2026-03-03T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: null
  },
  {
    ref: "EQP-0003",
    description: "Guide latéral",
    qrValue: "EQP-0003",
    lastCleanedAt: "2026-02-23T10:00:00.000Z",
    cleanUntil: "2026-03-02T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  },
  {
    ref: "EQP-0004",
    description: "Entonnoir",
    qrValue: "EQP-0004",
    lastCleanedAt: "2026-02-22T10:00:00.000Z",
    cleanUntil: "2026-03-01T23:59:59.000Z",
    locationStatus: "sur_ligne",
    lineName: null
  },
  {
    ref: "EQP-0005",
    description: "Bac inox",
    qrValue: "EQP-0005",
    lastCleanedAt: "2026-02-28T09:30:00.000Z",
    cleanUntil: "2026-03-07T23:59:59.000Z",
    locationStatus: "en_magasin",
    lineName: null
  }
];

export const initialCarts = [
  { ref: "CRT-001", qrValue: "CRT-001", status: "disponible" },
  { ref: "CRT-002", qrValue: "CRT-002", status: "disponible" },
  { ref: "CRT-003", qrValue: "CRT-003", status: "maintenance" }
];

export const initialCartRequests = [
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
    pickedEquipmentRefs: []
  },
  {
    id: "REQ-0002",
    demandeur: "Christophe",
    outilleurResponsable: "Karim",
    ligneProduction: "Ligne 2",
    dateDemande: "2026-03-01T12:00:00.000Z",
    dateSouhaitee: "2026-03-02T12:00:00.000Z",
    status: "à faire",
    cartRef: null,
    requiredEquipmentRefs: ["EQP-0003", "EQP-0004"],
    pickedEquipmentRefs: []
  }
];