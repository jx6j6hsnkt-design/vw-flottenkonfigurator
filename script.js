let latestInputs = null;
let latestVehicles = [];
let latestScores = null;
let latestMix = null;

function goToWizardStep(stepNumber) {
  document.querySelectorAll(".wizard-screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.querySelector(`#wizard-${stepNumber}`).classList.add("active");

  document.querySelectorAll(".wizard-step").forEach(step => {
    step.classList.remove("active");
  });

  document
    .querySelector(`.wizard-step[data-step="${stepNumber}"]`)
    .classList.add("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.querySelectorAll(".wizard-step").forEach(step => {
  step.addEventListener("click", () => {
    const stepNumber = Number(step.dataset.step);

    if (stepNumber === 1) {
      goToWizardStep(1);
      return;
    }

    if (stepNumber === 2) {
      showSummary();
      return;
    }

    if (stepNumber === 3 && latestVehicles.length > 0) {
      goToWizardStep(3);
    }
  });
});

function showSummary() {
  const inputs = getCustomerInputs();

  document.getElementById("summaryFleetSize").innerText =
    `${inputs.fleetSize} Fahrzeuge`;
  document.getElementById("summaryAcquisitionType").innerText =
    getAcquisitionTypeLabel(inputs.acquisitionType);

  document.getElementById("summaryFleetStructure").innerText =
    getFleetStructureLabel(inputs.fleetStructure);

  document.getElementById("summaryUsage").innerText =
    getUsageLabel(inputs.usage);

  document.getElementById("summaryDuration").innerText =
    `${inputs.duration} Monate`;

  document.getElementById("summaryBudget").innerText =
    `${inputs.budget.toLocaleString("de-DE")} € / Fahrzeug / Monat`;

  document.getElementById("summaryCo2Limit").innerText =
    getCo2LimitLabel(inputs.co2Limit);

  document.getElementById("summaryAnnualKm").innerHTML =
    `${inputs.annualKm.toLocaleString("de-DE")} km / Jahr<br><small>≈ ${calculateDailyKm(inputs.annualKm)} km pro Einsatztag · ${getMileageIntensityLabel(inputs.annualKm)}</small>`;

  const fuelPreferenceSummary = document.getElementById("summaryFuelPreference");
  if (fuelPreferenceSummary) {
    fuelPreferenceSummary.innerText = getFuelPreferenceLabel(inputs.fuelPreference);
  }

  document.getElementById("summaryCharging").innerText =
    getChargingLabel(inputs.charging);

  document.getElementById("summaryPriority").innerText =
    getPriorityLabel(inputs.priority);

  document.getElementById("summarySpecialRequests").innerText =
    getSpecialRequestSummary(inputs);

  goToWizardStep(2);
}

function generateRecommendation() {
  const inputs = getCustomerInputs();
  latestInputs = inputs;

  const scoredVehicles = vehicleData
    .map(vehicle => ({
      ...vehicle,
      match: calculateMatch(vehicle, inputs)
    }))
    .sort((a, b) => b.match - a.match);

  const scores = calculateProfileScores(scoredVehicles, inputs);
  const recommendation = createFleetRecommendation(inputs, scoredVehicles);

  latestVehicles = scoredVehicles;
  latestScores = scores;
  latestMix = recommendation;

  document.getElementById("costScore").innerText = `${scores.cost}%`;
  document.getElementById("usageScore").innerText = `${scores.usage}%`;
  document.getElementById("co2Score").innerText = `${scores.co2}%`;
  document.getElementById("chargeScore").innerText = `${scores.charging}%`;

  document.getElementById("analysisText").innerText =
    createAnalysisText(inputs, scoredVehicles[0]);

  document.getElementById("fleetMix").innerText = recommendation.text;
  document.getElementById("overallMatch").innerText = `${recommendation.match}%`;

  renderVehicles(scoredVehicles);

  goToWizardStep(3);
}
function parseFormattedNumber(value) {
  return Number(String(value).replace(/\./g, "").replace(/,/g, ""));
}

function formatAnnualKmInput(input) {
  const numericValue = String(input.value).replace(/\D/g, "");

  if (!numericValue) {
    input.value = "";
    return;
  }

  input.value = Number(numericValue).toLocaleString("de-DE");
}

function getCustomerInputs() {
  const specialEnabled = document.getElementById("specialRequestsEnabled").checked;

  return {
    fleetSize: Number(document.getElementById("fleetSize").value),
    acquisitionType: document.getElementById("acquisitionType")
      ? document.getElementById("acquisitionType").value
      : "leasing",
    fleetStructure: document.getElementById("fleetStructure")
      ? document.getElementById("fleetStructure").value
      : "uniform",
    usage: document.getElementById("usage").value,
    duration: Number(document.getElementById("duration").value),
    budget: Number(document.getElementById("budget").value),
    co2Limit: document.getElementById("co2Limit").value,
    annualKm: parseFormattedNumber(document.getElementById("annualKm").value),
    charging: document.getElementById("charging").value,
    priority: document.getElementById("priority").value,
    fuelPreference: document.getElementById("fuelPreference")
      ? document.getElementById("fuelPreference").value
      : "balanced",
    specialRequestsEnabled: specialEnabled,
    specialRequestType: specialEnabled
      ? document.getElementById("specialRequestType").value
      : "none",
    specialRequestText: specialEnabled
      ? document.getElementById("specialRequestText").value.trim()
      : ""
  };
}
function createFleetRecommendation(inputs, vehicles) {
  if (inputs.fleetStructure === "uniform") {
    const bestVehicle = vehicles[0];

    return {
      text: `${inputs.fleetSize}× ${bestVehicle.name}`,
      match: bestVehicle.match
    };
  }

  return createFleetMix(inputs.fleetSize, vehicles);
}

function toggleSpecialRequests() {
  const enabled = document.getElementById("specialRequestsEnabled").checked;
  const fields = document.getElementById("specialRequestFields");

  fields.classList.toggle("active", enabled);

  if (!enabled) {
    document.getElementById("specialRequestType").value = "none";
    document.getElementById("specialRequestText").value = "";
  }
}

function calculateMatch(vehicle, inputs) {
  let score = 50;

  if (vehicle.useCases.includes(inputs.usage)) score += 20;
  if (vehicle.useCases.includes("mixed") && inputs.usage === "mixed") score += 10;

  if (inputs.priority === "co2" && vehicle.drivetrain === "Elektro") score += 18;
  if (inputs.priority === "co2" && vehicle.drivetrain === "Plug-in-Hybrid") score += 10;

  if (inputs.priority === "cost" && vehicle.costLevel === "niedrig") score += 16;
  if (inputs.priority === "cost" && vehicle.costLevel === "mittel") score += 8;

  if (inputs.priority === "payload" && vehicle.payloadScore === "hoch") score += 18;
  if (inputs.priority === "payload" && vehicle.payloadScore === "mittel") score += 8;

  if (inputs.priority === "comfort" && vehicle.comfortScore === "hoch") score += 16;
  if (inputs.priority === "comfort" && vehicle.comfortScore === "mittel") score += 8;

  if (inputs.charging === "yes" && vehicle.drivetrain === "Elektro") score += 15;
  if (inputs.charging === "yes" && vehicle.drivetrain === "Plug-in-Hybrid") score += 8;

  if (inputs.charging === "partial" && vehicle.drivetrain === "Elektro") score += 5;
  if (inputs.charging === "partial" && vehicle.drivetrain === "Plug-in-Hybrid") score += 12;

  if (inputs.charging === "no" && vehicle.drivetrain === "Elektro") score -= 18;
  if (inputs.charging === "no" && vehicle.drivetrain !== "Elektro") score += 10;

  if (inputs.co2Limit === "strict" && vehicle.drivetrain === "Elektro") score += 18;
  if (inputs.co2Limit === "strict" && vehicle.drivetrain === "Plug-in-Hybrid") score += 8;
  if (inputs.co2Limit === "strict" && vehicle.drivetrain === "Verbrenner") score -= 15;

  if (inputs.co2Limit === "flexible" && vehicle.drivetrain === "Verbrenner") score += 8;

  if (inputs.fuelPreference === "electric" && vehicle.drivetrain === "Elektro") score += 18;
  if (inputs.fuelPreference === "electric" && vehicle.drivetrain === "Plug-in-Hybrid") score += 8;
  if (inputs.fuelPreference === "electric" && vehicle.drivetrain === "Verbrenner") score -= 12;

  if (inputs.fuelPreference === "combustion" && vehicle.drivetrain === "Verbrenner") score += 16;
  if (inputs.fuelPreference === "combustion" && vehicle.drivetrain === "Plug-in-Hybrid") score += 6;
  if (inputs.fuelPreference === "combustion" && vehicle.drivetrain === "Elektro") score -= 10;

  if (inputs.fuelPreference === "hybrid" && vehicle.drivetrain === "Plug-in-Hybrid") score += 16;
  if (inputs.fuelPreference === "hybrid" && vehicle.drivetrain === "Elektro") score += 4;

  if (inputs.annualKm > 30000 && vehicle.rangeKm && vehicle.rangeKm >= 450) score += 12;
  if (inputs.annualKm > 30000 && vehicle.drivetrain === "Plug-in-Hybrid") score += 6;
  if (inputs.annualKm < 15000 && vehicle.drivetrain === "Elektro") score += 6;

  if (inputs.duration >= 48 && vehicle.drivetrain === "Elektro") score += 6;
  if (inputs.duration <= 24 && vehicle.costLevel === "niedrig") score += 6;

  if (inputs.budget < 500 && vehicle.costLevel === "hoch") score -= 14;
  if (inputs.budget < 500 && vehicle.costLevel === "niedrig") score += 12;

  if (inputs.budget >= 700 && vehicle.comfortScore === "hoch") score += 8;
  if (inputs.budget >= 700 && vehicle.drivetrain === "Elektro") score += 5;

  if (inputs.specialRequestsEnabled) {
    if (inputs.specialRequestType === "branding") {
      if (vehicle.drivetrain === "Elektro" || vehicle.name.includes("Caddy")) score += 4;
    }

    if (inputs.specialRequestType === "equipment") {
      if (vehicle.payloadScore === "hoch" || vehicle.payloadScore === "mittel") score += 6;
    }

    if (inputs.specialRequestType === "paint") {
      score += 2;
    }

    if (inputs.specialRequestType === "mixed") {
      if (vehicle.payloadScore === "hoch" || vehicle.comfortScore === "hoch") score += 5;
    }
  }

  return clamp(score);
}

function calculateProfileScores(vehicles, inputs) {
  const avgMatch = Math.round(
    vehicles.reduce((sum, vehicle) => sum + vehicle.match, 0) / vehicles.length
  );

  return {
    cost: clamp(inputs.priority === "cost" ? avgMatch + 8 : avgMatch - 2),
    usage: clamp(avgMatch + 4),
    co2: clamp(
      inputs.co2Limit === "strict" || inputs.priority === "co2"
        ? avgMatch + 10
        : avgMatch
    ),
    charging: clamp(inputs.charging === "yes" ? 91 : inputs.charging === "partial" ? 77 : 58)
  };
}

function createFleetMix(fleetSize, vehicles) {
  const totalWeight = vehicles.reduce((sum, vehicle) => sum + vehicle.match, 0);

  let quantities = vehicles.map(vehicle => ({
    name: vehicle.name,
    quantity: Math.max(0, Math.round((vehicle.match / totalWeight) * fleetSize)),
    match: vehicle.match
  }));

  let currentTotal = quantities.reduce((sum, item) => sum + item.quantity, 0);

  while (currentTotal < fleetSize) {
    quantities[0].quantity += 1;
    currentTotal++;
  }

  while (currentTotal > fleetSize) {
    const removable = quantities
      .slice()
      .reverse()
      .find(item => item.quantity > 0);

    removable.quantity -= 1;
    currentTotal--;
  }

  const text = quantities
    .filter(item => item.quantity > 0)
    .map(item => `${item.quantity}× ${item.name}`)
    .join(" · ");

  const match = Math.round(
    quantities.reduce((sum, item) => sum + item.match * item.quantity, 0) / fleetSize
  );

  return { text, match };
}

function renderVehicles(vehicles) {
  const grid = document.getElementById("vehicleGrid");
  grid.innerHTML = "";

  vehicles.forEach((vehicle, index) => {
    const card = document.createElement("div");
    card.className = "vehicle-card";

    const rankingLabel =
      index === 0
        ? "Top-Empfehlung"
        : index === 1
          ? "Alternative 1"
          : index === 2
            ? "Alternative 2"
            : "Ergänzende Option";

    card.innerHTML = `
      <div class="vehicle-image">
        <img src="${vehicle.image}" alt="${vehicle.name}">
      </div>

      <div class="vehicle-content">
        <div class="vehicle-header">
          <div>
            <span class="ranking-label">${rankingLabel}</span>
            <h3>${vehicle.name}</h3>
            <p>${vehicle.type}</p>
          </div>

          <div class="match-badge">
            <strong>${vehicle.match}%</strong>
            <span>Match</span>
          </div>
        </div>

        <div class="tag-row">
          ${vehicle.strengths.map(tag => `<span class="tag">${tag}</span>`).join("")}
        </div>

        <div class="vehicle-specs">
          <div>
            <span>Antrieb</span>
            <strong>${vehicle.drivetrain}</strong>
          </div>

          <div>
            <span>Reichweite</span>
            <strong>${getRangeText(vehicle)}</strong>
          </div>

          <div>
            <span>Verbrauch</span>
            <strong>${vehicle.consumption}</strong>
          </div>

          <div>
            <span>CO₂</span>
            <strong>${vehicle.co2}</strong>
          </div>

          <div>
            <span>Lade-/Gepäckraum</span>
            <strong>${vehicle.cargoVolume}</strong>
          </div>

          <div>
            <span>Sitze</span>
            <strong>${vehicle.seats}</strong>
          </div>
        </div>

        <p class="recommendation-text">
          ${createVehicleReason(vehicle)}
        </p>

        <p class="source-note">
          Datenbasis: ${vehicle.source}. ${vehicle.sourceNote}
        </p>
      </div>
    `;

    grid.appendChild(card);
  });
}

function openExplanationModal() {
  if (!latestInputs || latestVehicles.length === 0) {
    generateRecommendation();
  }

  const topVehicle = latestVehicles[0];

  document.getElementById("explanationMainText").innerText =
    `Die höchste Bewertung erhält ${topVehicle.name}, weil das Modell am besten zu den gewählten Anforderungen passt. 
Besonders relevant waren ${getPriorityLabel(latestInputs.priority)}, das CO₂-Ziel "${getCo2LimitLabel(latestInputs.co2Limit)}", die Ladeinfrastruktur "${getChargingLabel(latestInputs.charging)}" sowie die Antriebspräferenz "${getFuelPreferenceLabel(latestInputs.fuelPreference)}". Die Jahreskilometer entsprechen einer geschätzten täglichen Streckenbelastung von ca. ${calculateDailyKm(latestInputs.annualKm)} km pro Einsatztag. 
${latestInputs.specialRequestsEnabled ? `Zusätzlich wurden die angegebenen Sonderwünsche berücksichtigt: ${getSpecialRequestSummary(latestInputs)}.` : "Es wurden keine Sonderwünsche angegeben."}
Die Empfehlung ist unverbindlich und dient als transparente Entscheidungsunterstützung für das anschließende Beratungsgespräch.`;

  document.getElementById("barCost").style.width = `${latestScores.cost}%`;
  document.getElementById("barUsage").style.width = `${latestScores.usage}%`;
  document.getElementById("barCo2").style.width = `${latestScores.co2}%`;
  document.getElementById("barCharging").style.width = `${latestScores.charging}%`;

  document.getElementById("explanationModal").classList.add("active");
}

function closeExplanationModal() {
  document.getElementById("explanationModal").classList.remove("active");
}

function sendDealerRequest() {
  if (!latestInputs || latestVehicles.length === 0) {
    generateRecommendation();
  }

  const selectedDealer = getSelectedDealerLabel();

  document.getElementById("dealerRequestText").innerText =
    `Die unverbindliche Empfehlung wurde für ${selectedDealer} vorbereitet. 
Ein Volkswagen-Partner würde sich im nächsten Schritt mit dem Flottenkunden in Verbindung setzen, um die Empfehlung final zu prüfen und ein verbindliches Angebot zu erstellen.`;

  document.getElementById("dealerRequestModal").classList.add("active");
}

function closeDealerRequestModal() {
  document.getElementById("dealerRequestModal").classList.remove("active");
}

function resetConfiguration() {
  document.getElementById("fleetSize").value = 12;
  if (document.getElementById("acquisitionType")) {
    document.getElementById("acquisitionType").value = "leasing";
  }

  if (document.getElementById("fleetStructure")) {
    document.getElementById("fleetStructure").value = "uniform";
  }

  document.getElementById("usage").value = "mixed";
  document.getElementById("duration").value = "36";
  document.getElementById("budget").value = 650;
  document.getElementById("co2Limit").value = "balanced";
  document.getElementById("annualKm").value = "25.000";
  document.getElementById("charging").value = "partial";
  document.getElementById("priority").value = "cost";

  if (document.getElementById("fuelPreference")) {
    document.getElementById("fuelPreference").value = "balanced";
  }

  document.getElementById("specialRequestsEnabled").checked = false;
  document.getElementById("specialRequestType").value = "none";
  document.getElementById("specialRequestText").value = "";
  document.getElementById("specialRequestFields").classList.remove("active");

  latestInputs = null;
  latestVehicles = [];
  latestScores = null;
  latestMix = null;

  document.getElementById("costScore").innerText = "–";
  document.getElementById("usageScore").innerText = "–";
  document.getElementById("co2Score").innerText = "–";
  document.getElementById("chargeScore").innerText = "–";
  document.getElementById("overallMatch").innerText = "–";
  document.getElementById("fleetMix").innerText = "Noch keine Empfehlung generiert";

  document.getElementById("analysisText").innerText =
    "Die KI analysiert Beschaffungsform, Nutzungsprofil, Kostenbudget, Laufzeit, CO₂-Ziel, Ladefähigkeit, Antriebspräferenz, Sonderwünsche und gewünschte Flottenstruktur. Generiere eine Empfehlung, um die passende Flottenlösung anzuzeigen.";

  document.getElementById("vehicleGrid").innerHTML = "";

  document.getElementById("barCost").style.width = "0%";
  document.getElementById("barUsage").style.width = "0%";
  document.getElementById("barCo2").style.width = "0%";
  document.getElementById("barCharging").style.width = "0%";

  document.getElementById("explanationMainText").innerText =
    "Die Empfehlung wird auf Basis der Kundeneingaben und der hinterlegten Fahrzeugdaten berechnet.";

  closeExplanationModal();
  closeDealerRequestModal();

  goToWizardStep(1);
}

function getRangeText(vehicle) {
  if (vehicle.rangeKm) {
    return `bis ${vehicle.rangeKm} km`;
  }

  if (vehicle.electricRangeKm) {
    return `elektrisch bis ${vehicle.electricRangeKm} km`;
  }

  return "modellabhängig";
}

function createAnalysisText(inputs, topVehicle) {
  const structureText = inputs.fleetStructure === "uniform"
    ? "Da eine einheitliche Flotte bevorzugt wird, empfiehlt die KI trotz weiterer Alternativen eine homogene Lösung auf Basis des höchsten Gesamtmatches."
    : "Da der Kunde offen für einen Fahrzeugmix ist, verteilt die KI die Empfehlung auf mehrere passende Modelle, um unterschiedliche Nutzungsanforderungen innerhalb der Flotte abzudecken.";

  const acquisitionText = inputs.acquisitionType === "purchase"
    ? "Als Beschaffungsform wurde Kauf ausgewählt. Die monatlichen Kosten werden in diesem Mockup weiterhin als kalkulatorischer Vergleichswert genutzt, um Alternativen vergleichbar zu halten."
    : "Als Beschaffungsform wurde Leasing ausgewählt. Laufzeit, Jahreskilometer und monatliches Budget fließen deshalb direkt in die Bewertung ein.";

  return `Die KI bewertet ${getUsageLabel(inputs.usage)} mit Fokus auf ${getPriorityLabel(inputs.priority)}.
${acquisitionText}
${getCo2LogicText(inputs.co2Limit)} ${getChargingLogicText(inputs.charging)}
${getFuelPreferenceLogicText(inputs.fuelPreference)}
${structureText}
${inputs.specialRequestsEnabled ? `Die Sonderwünsche werden als Zusatzanforderung berücksichtigt.` : `Es wurden keine Sonderwünsche hinterlegt.`}
Bei ${inputs.fleetSize} Fahrzeugen, ${inputs.annualKm.toLocaleString("de-DE")} Jahreskilometern und ${inputs.duration} Monaten Laufzeit ergibt sich eine geschätzte tägliche Streckenbelastung von ca. ${calculateDailyKm(inputs.annualKm)} km pro Einsatztag. ${topVehicle.name} wird aktuell als stärkste Einzeloption identifiziert.`;
}

function createVehicleReason(vehicle) {
  if (vehicle.drivetrain === "Elektro") {
    return `${vehicle.name} eignet sich besonders für planbare Fahrprofile, niedrige lokale Emissionen und eine stärkere Elektrifizierung der Flotte.`;
  }

  if (vehicle.drivetrain === "Plug-in-Hybrid") {
    return `${vehicle.name} kombiniert elektrische Kurzstreckenfähigkeit mit hoher Flexibilität für längere oder wechselnde Einsatzprofile.`;
  }

  return `${vehicle.name} ist eine robuste und kosteneffiziente Option für flexible Einsätze, insbesondere wenn Ladeinfrastruktur nur eingeschränkt vorhanden ist.`;
}

function getSpecialRequestSummary(inputs) {
  if (!inputs.specialRequestsEnabled) {
    return "Keine Sonderwünsche angegeben";
  }

  const typeLabel = getSpecialRequestTypeLabel(inputs.specialRequestType);
  const text = inputs.specialRequestText || "Keine Detailbeschreibung angegeben";

  return `${typeLabel}: ${text}`;
}

function getSpecialRequestTypeLabel(value) {
  const labels = {
    none: "Keine Angabe",
    branding: "Firmenbranding / Logo-Folierung",
    equipment: "Spezielle Fahrzeugeinrichtung",
    paint: "Individuelle Lackierung",
    mixed: "Mehrere Sonderwünsche"
  };

  return labels[value] || value;
}

function getSelectedDealerLabel() {
  const selected = document.querySelector('input[name="dealer"]:checked');

  const labels = {
    "vw-braunschweig": "Volkswagen Zentrum Braunschweig",
    "vw-wolfsburg": "Volkswagen Partner Wolfsburg",
    "vw-hannover": "Volkswagen Nutzfahrzeuge Hannover"
  };

  return labels[selected.value] || "den ausgewählten Volkswagen-Partner";
}

function getUsageLabel(value) {
  const labels = {
    mixed: "Gemischte Nutzung",
    cargo: "Transport & Ladevolumen",
    sales: "Außendienst & Langstrecke",
    people: "Personentransport"
  };

  return labels[value] || value;
}

function getCo2LimitLabel(value) {
  const labels = {
    strict: "Streng emissionsarm",
    balanced: "Ausgewogen",
    flexible: "Flexibel"
  };

  return labels[value] || value;
}

function getChargingLabel(value) {
  const labels = {
    yes: "Ja, am Standort",
    partial: "Teilweise vorhanden",
    no: "Nein"
  };

  return labels[value] || value;
}

function getPriorityLabel(value) {
  const labels = {
    cost: "Kostenoptimierung",
    co2: "CO₂-Reduktion",
    comfort: "Komfort & Akzeptanz",
    payload: "Ladevolumen"
  };

  return labels[value] || value;
}

function getFuelPreferenceLabel(value) {
  const labels = {
    balanced: "Offen für alle Antriebe",
    electric: "Elektro bevorzugt",
    combustion: "Verbrenner bevorzugt",
    hybrid: "Hybrid bevorzugt"
  };

  return labels[value] || labels.balanced;
}

function getFuelPreferenceLogicText(value) {
  const texts = {
    balanced: "Bei der Antriebsart besteht keine harte Präferenz, daher werden Elektro-, Hybrid- und Verbrennermodelle anhand des Gesamtfits bewertet.",
    electric: "Da Elektrofahrzeuge bevorzugt werden, werden vollelektrische Modelle in der Empfehlung stärker gewichtet.",
    combustion: "Da Verbrenner bevorzugt werden, werden klassische Nutzfahrzeug- und Kostenaspekte stärker berücksichtigt.",
    hybrid: "Da Hybridfahrzeuge bevorzugt werden, werden flexible Plug-in-Hybrid-Lösungen stärker gewichtet."
  };

  return texts[value] || texts.balanced;
}

function calculateDailyKm(annualKm) {
  return Math.round(Number(annualKm) / 220);
}

function getMileageIntensityLabel(annualKm) {
  if (annualKm < 15000) return "niedrige Fahrleistung";
  if (annualKm < 30000) return "mittlere Fahrleistung";
  if (annualKm < 50000) return "hohe Fahrleistung";
  return "sehr hohe Fahrleistung";
}

function getCo2LogicText(value) {
  const texts = {
    strict: "Das CO₂-Limit ist streng, daher werden elektrische Modelle stärker gewichtet.",
    balanced: "Das CO₂-Ziel ist ausgewogen, daher wird ein Mix aus Wirtschaftlichkeit und Elektrifizierung empfohlen.",
    flexible: "Das CO₂-Limit ist flexibel, daher können Kosten- und Nutzwertaspekte stärker berücksichtigt werden."
  };

  return texts[value] || "";
}

function getChargingLogicText(value) {
  const texts = {
    yes: "Die vorhandene Ladeinfrastruktur unterstützt einen hohen Elektrifizierungsanteil.",
    partial: "Die teilweise vorhandene Ladeinfrastruktur spricht für einen ausgewogenen Mix aus Elektro-, Hybrid- und Verbrennerfahrzeugen.",
    no: "Da keine Ladeinfrastruktur vorhanden ist, wird der Elektrifizierungsanteil vorsichtiger bewertet."
  };

  return texts[value] || "";
}

function clamp(value) {
  return Math.max(0, Math.min(99, value));
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".dealer-option").forEach(option => {
    option.addEventListener("click", () => {
      document.querySelectorAll(".dealer-option").forEach(item => {
        item.classList.remove("selected");
      });

      option.classList.add("selected");
      option.querySelector("input").checked = true;
    });
  });
});
function getAcquisitionTypeLabel(value) {
  const labels = {
    leasing: "Leasing",
    purchase: "Kauf"
  };

  return labels[value] || labels.leasing;
}

function getFleetStructureLabel(value) {
  const labels = {
    uniform: "Einheitliche Flotte bevorzugt",
    mix: "Offen für Fahrzeugmix"
  };

  return labels[value] || labels.uniform;
}