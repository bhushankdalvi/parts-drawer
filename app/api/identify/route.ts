// POST /api/identify - receives one module photo and returns a guess.
//
// This is the "server" half of the scan flow. The browser sends the photo
// here, and this code is the only place that may ever talk to an AI model -
// that is how an API key stays out of the browser.
//
// For now the guess is a demo: no AI model is connected yet. When one is,
// only the marked part below changes.
export async function POST(request: Request) {
  const form = await request.formData();
  const photo = form.get("photo");

  if (!(photo instanceof File)) {
    return Response.json({ error: "no photo received" }, { status: 400 });
  }

  if (!photo.type.startsWith("image/")) {
    return Response.json({ error: "that file is not an image" }, { status: 400 });
  }

  // --- demo guess, replace with a real model call later ---
  const name = photo.name.toLowerCase().includes("esp32")
    ? "ESP32 DevKit board"
    : "unknown module";
  const guess = {
    name,
    category: name === "unknown module" ? "unknown" : "boards",
    confidence: name === "unknown module" ? "low" : "high",
    demo: true,
  };
  // --------------------------------------------------------

  return Response.json(guess);
}
