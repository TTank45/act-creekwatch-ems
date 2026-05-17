const fs = require("fs");
const path = require("path");

const outputPath = path.join(__dirname, "../data/telemetryHistory.json");

const sites = ["Yarralumla Creek", "Molonglo River", "Gungahlin Pond"];

function randomBetween(min, max, decimals = 1) {
  return Number((min + Math.random() * (max - min)).toFixed(decimals));
}

function makeReading(date, time, siteName, riskLevel = "normal") {
  let ph;
  let turbidity;
  let oxygen;

  if (riskLevel === "critical") {
    ph = randomBetween(5.4, 6.3);
    turbidity = randomBetween(9, 15);
    oxygen = randomBetween(3.2, 5.2);
  } else if (riskLevel === "warning") {
    ph = randomBetween(6.2, 6.7);
    turbidity = randomBetween(5.5, 8);
    oxygen = randomBetween(5.5, 7);
  } else {
    ph = randomBetween(6.8, 8.1);
    turbidity = randomBetween(1, 5);
    oxygen = randomBetween(7, 9);
  }

  return {
    timestamp: `${date} ${time}`,
    siteName,
    ph,
    turbidity,
    oxygen,
  };
}

function generateHistory() {
  const history = [];
  const today = new Date();

  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const dateObj = new Date(today);
    dateObj.setDate(today.getDate() - dayOffset);

    const date = dateObj.toISOString().split("T")[0];

    for (let hour = 8; hour <= 20; hour += 2) {
      const time = `${hour.toString().padStart(2, "0")}:00:00`;

      sites.forEach((siteName) => {
        let riskLevel = "normal";

        if (dayOffset === 2 && siteName === "Yarralumla Creek" && hour >= 14) {
          riskLevel = "critical";
        } else if (dayOffset === 5 && siteName === "Molonglo River" && hour >= 12) {
          riskLevel = "warning";
        } else if (Math.random() < 0.08) {
          riskLevel = "warning";
        }

        history.push(makeReading(date, time, siteName, riskLevel));
      });
    }
  }

  return history;
}

const history = generateHistory();

fs.writeFileSync(outputPath, JSON.stringify(history, null, 2));

console.log(`Seeded ${history.length} telemetry history records.`);
console.log(`Saved to: ${outputPath}`);