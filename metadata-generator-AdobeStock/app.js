document.addEventListener("DOMContentLoaded", function () {
  const imageUpload = document.getElementById("imageUpload");
  const generateBtn = document.getElementById("generateBtn");
  const exportBtn = document.getElementById("exportBtn");
  const resultsDiv = document.getElementById("results");

  let allResults = [];

  generateBtn.addEventListener("click", async () => {
    const apiKey = document.getElementById("apiKey").value.trim();
    if (!apiKey || imageUpload.files.length === 0) {
      alert("Please enter API key and select image(s).");
      return;
    }

    allResults = [];
    resultsDiv.innerHTML = "";

    for (const file of imageUpload.files) {
      const statusEl = document.createElement("div");
      statusEl.innerHTML = `
        <img src="${URL.createObjectURL(file)}" width="150" /><br />
        <strong>Filename:</strong> ${file.name} <strong>Status:</strong> <span id="status-${file.name}">Processing...</span><br/>
      `;
      resultsDiv.appendChild(statusEl);

      const base64 = await toBase64(file);

      try {
        const res = await fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64,
            apiKey: apiKey
          })
        });

        const data = await res.json();
        const caption = data?.caption || "No caption";

        allResults.push({
          filename: file.name,
          title: caption,
          keywords: generateKeywords(caption),
          category: predictCategory(caption)
        });

        document.getElementById(`status-${file.name}`).innerText = "✅ Success";
      } catch (err) {
        document.getElementById(`status-${file.name}`).innerText = "❌ Failed";
      }
    }

    if (allResults.length > 0) {
      exportBtn.disabled = false;
    }
  });

  exportBtn.addEventListener("click", () => {
    const header = "Filename,Title,Keywords,Category\n";
    const rows = allResults.map(r =>
      `"${r.filename}","${r.title}","${r.keywords.join("; ")}","${r.category}"`
    );
    const csv = header + rows.join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "metadata.csv";
    link.click();
  });

  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function generateKeywords(text) {
    return [...new Set(
      text
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/)
        .filter(w => w.length > 3)
    )].slice(0, 25);
  }

  function predictCategory(text) {
    const categories = {
      "Animals": ["animal", "wildlife", "dog", "cat", "deer", "bird", "fish"],
      "Buildings and Architecture": ["building", "architecture", "structure", "city", "skyscraper", "urban"],
      "Business": ["business", "meeting", "team", "office", "corporate", "deal", "handshake"],
      "Drinks": ["drink", "coffee", "tea", "beverage", "glass", "cup", "bottle"],
      "The Environment": ["environment", "climate", "sustainability", "pollution", "earth", "global warming"],
      "States of Mind": ["emotion", "happy", "sad", "stress", "mental", "mood", "feeling"],
      "Food": ["food", "dish", "meal", "plate", "snack", "cuisine", "recipe"],
      "Graphic Resources": ["template", "mockup", "vector", "graphic", "icon", "banner"],
      "Hobbies and Leisure": ["hobby", "leisure", "play", "game", "fun", "music", "painting"],
      "Industry": ["factory", "worker", "industry", "machine", "manufacturing", "production"],
      "Landscape": ["mountain", "landscape", "valley", "nature", "scenery", "sunset"],
      "Lifestyle": ["lifestyle", "daily", "activity", "home", "indoor", "routine"],
      "People": ["people", "person", "man", "woman", "adult", "child", "face", "portrait"],
      "Plants and Flowers": ["flower", "plant", "tree", "blossom", "nature", "botany"],
      "Culture and Religion": ["religion", "temple", "mosque", "church", "culture", "ritual", "tradition"],
      "Science": ["science", "experiment", "microscope", "lab", "biology", "physics", "space"],
      "Social Issues": ["poverty", "protest", "racism", "equality", "rights", "justice", "violence"],
      "Sports": ["sport", "soccer", "basketball", "tennis", "athlete", "exercise"],
      "Technology": ["technology", "device", "computer", "ai", "robot", "code", "smartphone"],
      "Transport": ["car", "train", "transport", "vehicle", "bike", "bus", "traffic"],
      "Travel": ["travel", "tourism", "vacation", "trip", "journey", "explore"]
    };

    const t = text.toLowerCase();
    for (const [cat, keys] of Object.entries(categories)) {
      if (keys.some(k => t.includes(k))) return cat;
    }
    return "Lifestyle";
  }
});
