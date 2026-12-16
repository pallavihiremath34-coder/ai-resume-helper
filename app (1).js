const PROMPTS = {
  review: "Compare the resume with the job. Give a match score out of 100, strengths, and missing skills.",
  improve: "Suggest clear improvements and rewrite weak lines. Do not invent skills or experience.",
  questions: "Ask 8 likely interview questions for this candidate and job, each with a short tip on answering.",
  letter: "Write a short cover letter using only facts from the resume."
};
const URL_API = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent";
const $ = id => document.getElementById(id);
const buttons = document.querySelectorAll("button");

async function ask(mode) {
  const key = $("key").value.trim();
  const resume = $("resume").value.trim();
  const job = $("job").value.trim();
  if (!key || !resume || !job) { $("out").textContent = "Fill in the key, resume and job description first."; return; }
  buttons.forEach(b => b.disabled = true);
  $("out").textContent = "Thinking...";
  try {
    const res = await fetch(URL_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${PROMPTS[mode]} Use simple plain text, no markdown.\n\nRESUME:\n${resume}\n\nJOB:\n${job}` }] }] })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || res.status);
    $("out").textContent = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "No answer returned. Please try again.";
  } catch (err) {
    $("out").textContent = "Request failed: " + err.message;
  } finally {
    buttons.forEach(b => b.disabled = false);
  }
}
buttons.forEach(b => b.addEventListener("click", () => ask(b.dataset.mode)));
