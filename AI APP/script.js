const MODEL_PATH = "model/";
let model, maxPrediction;

const cloudInput = document.getElementById("cloudImage");
const progressBar = document.getElementById("progressBar");
const progressContainer = document.getElementById("progressContainer");
const result = document.getElementById("result");

async function initModel() {
  result.innerHTML = "<em>Loading model...</em>";

  const modelURL = MODEL_PATH + "model.json";
  const metadataURL = MODEL_PATH + "metadata.json";

  try {
    model = await tmImage.load(modelURL, metadataURL);
    maxPrediction = model.getTotalClasses();
    result.innerHTML = "<em>Model loaded! Ready to analyze.</em>";
  } catch (err) {
    console.error("Error loading model:", err);
    result.innerHTML = `<span style="color:red;">Error loading model: ${err.message}</span>`;
  }
}

function showProgress() {
  let progress = 0;
  progressContainer.style.display = "block";
  progressBar.style.width = "0%";

  const interval = setInterval(() => {
    progress += 10;
    progressBar.style.width = `${progress}%`;
    if (progress >= 100) clearInterval(interval);
  }, 300);
}

async function analyzeCloudImage(file) {
  if (!model) {
    result.innerHTML = "<span style='color:red;'>Model not loaded yet!</span>";
    return;
  }

  showProgress();
  result.innerHTML = `<em>Analyzing ${file.name}...</em>`;

  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);
  await img.decode();

  const predictions = await model.predict(img);
  predictions.sort((a, b) => b.probability - a.probability);
  const top = predictions[0];

  result.innerHTML = `
    <h3>☁️ Cloud Analysis Complete</h3>
    <p><strong>Type:</strong> ${top.className}</p>
    <p><strong>Confidence:</strong> ${(top.probability * 100).toFixed(1)}%</p>
  `;

  progressBar.style.width = "100%";
}

cloudInput.addEventListener("change", () => {
  const file = cloudInput.files[0];
  if (!file) return;
  analyzeCloudImage(file);
});

window.addEventListener("load", initModel);
