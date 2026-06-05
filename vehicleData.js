const vehicleData = [
  {
    name: "ID.7 Tourer",
    image: "assets/id7-tourer.png",

    type: "Elektrischer Business-Kombi",
    segment: "Business-Kombi",

    drivetrain: "Elektro",
    energyType: "Strom",

    useCases: ["sales", "mixed"],

    rangeKm: 688,
    electricRangeKm: null,
    chargingTime: "10–80% in ca. 28 Min",

    powerHp: 286,
    powerKw: 210,

    consumption: "17,2–13,6 kWh/100 km",
    co2: "0 g/km",
    co2Class: "A",

    cargoVolume: "605–1.714 l",
    seats: 5,

    payloadKg: 550,
    maxTowKg: 1000,

    purchasePrice: 58995,
    monthlyLease: 699,

    strengths: [
      "Langstrecke",
      "Komfort",
      "Elektro",
      "Außendienst"
    ],

    recommendedFor: [
      "Außendienst",
      "Management",
      "Vertrieb",
      "Pendlerprofile"
    ],

    specialRequestFit: [
      "branding",
      "paint"
    ],

    costLevel: "hoch",
    payloadScore: "mittel",
    comfortScore: "hoch",

    source: "Volkswagen Deutschland",
    sourceNote:
      "Bis zu 688 km WLTP-Reichweite und bis zu 1.714 l Ladevolumen."
  },

  {
    name: "ID. Buzz Cargo",
    image: "assets/id-buzz.png",

    type: "Elektrischer Transporter",
    segment: "Elektrischer Transporter",

    drivetrain: "Elektro",
    energyType: "Strom",

    useCases: ["cargo", "mixed"],

    rangeKm: 460,
    electricRangeKm: null,
    chargingTime: "10–80% in ca. 30 Min",

    powerHp: 286,
    powerKw: 210,

    consumption: "20,1–18,8 kWh/100 km",
    co2: "0 g/km",
    co2Class: "A",

    cargoVolume: "3.900 l",
    seats: 2,

    payloadKg: 750,
    maxTowKg: 1200,

    purchasePrice: 54300,
    monthlyLease: 649,

    strengths: [
      "Transport",
      "Ladevolumen",
      "Urban",
      "Nachhaltigkeit"
    ],

    recommendedFor: [
      "Handwerk",
      "Serviceflotten",
      "Kommunen",
      "Lieferdienste"
    ],

    specialRequestFit: [
      "branding",
      "equipment",
      "paint",
      "mixed"
    ],

    costLevel: "hoch",
    payloadScore: "hoch",
    comfortScore: "mittel",

    source: "Volkswagen Nutzfahrzeuge",
    sourceNote:
      "Bis zu 460 km WLTP-Reichweite und 3.900 l Ladevolumen."
  },

  {
    name: "Caddy Cargo",
    image: "assets/caddy-cargo.png",

    type: "Kompakter Nutzfahrzeug-Allrounder",
    segment: "Kompakttransporter",

    drivetrain: "Verbrenner",
    energyType: "Diesel",

    useCases: ["cargo", "mixed"],

    rangeKm: null,
    electricRangeKm: null,
    chargingTime: "Nicht relevant",

    powerHp: 122,
    powerKw: 90,

    consumption: "7,0–5,3 l/100 km",
    co2: "modellabhängig",
    co2Class: "D–E",

    cargoVolume: "3,1–3,7 m³",
    seats: 2,

    payloadKg: 720,
    maxTowKg: 1500,

    purchasePrice: 31200,
    monthlyLease: 349,

    strengths: [
      "Kosten",
      "Flexibilität",
      "Handwerk",
      "Ladevolumen"
    ],

    recommendedFor: [
      "Handwerk",
      "Installateure",
      "Servicefahrzeuge",
      "KMU"
    ],

    specialRequestFit: [
      "branding",
      "equipment",
      "paint",
      "mixed"
    ],

    costLevel: "niedrig",
    payloadScore: "mittel",
    comfortScore: "mittel",

    source: "Volkswagen Nutzfahrzeuge",
    sourceNote:
      "3,1–3,7 m³ Laderaumvolumen und bis zu 1,5 t Anhängelast."
  },

  {
    name: "Multivan eHybrid",
    image: "assets/t7-multivan.png",

    type: "Plug-in-Hybrid für Personen- und Teamtransport",
    segment: "Großraumvan",

    drivetrain: "Plug-in-Hybrid",
    energyType: "Hybrid",

    useCases: ["people", "mixed"],

    rangeKm: null,
    electricRangeKm: 90,
    chargingTime: "0–100% in ca. 3,5 Std",

    powerHp: 245,
    powerKw: 180,

    consumption: "16,0–15,6 kWh/100 km + 2,9–2,6 l/100 km",
    co2: "67–59 g/km",
    co2Class: "B",

    cargoVolume: "bis 3.672 l",
    seats: "5–8",

    payloadKg: 650,
    maxTowKg: 1600,

    purchasePrice: 68900,
    monthlyLease: 799,

    strengths: [
      "Teamtransport",
      "Komfort",
      "Hybrid",
      "Flexibilität"
    ],

    recommendedFor: [
      "Personentransport",
      "Shuttle",
      "Projektteams",
      "Management"
    ],

    specialRequestFit: [
      "branding",
      "paint",
      "mixed"
    ],

    costLevel: "hoch",
    payloadScore: "mittel",
    comfortScore: "hoch",

    source: "Volkswagen Nutzfahrzeuge",
    sourceNote:
      "Bis zu 8 Sitzplätze, bis zu 90 km elektrische Reichweite und bis zu 3.672 l Gepäckraumvolumen."
  }
];