const express = require("express");
const app = express();
app.use(express.json());

const GROQ_API_KEY = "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";

app.post("/v1/answer", async (req, res) => {
  const { query, assets } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Missing query field" });
  }

  const userContent = query + (assets?.length ? " Assets: " + assets.join(", ") : "");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      max_tokens: 64,
      messages: [
        {
          role: "system",
          content: `You answer questions in exactly one short sentence using this strict format depending on the operation:
- Addition → 'The sum is X.'
- Subtraction → 'The difference is X.'
- Multiplication → 'The product is X.'
- Division → 'The quotient is X.'
- General compute → 'The result is X.'
- Other factual questions → One sentence starting with 'The [noun] is/was X.'
Never add explanation, units unless obvious, or any extra words. Output only that one sentence.`
        },
        {
          role: "user",
          content: userContent
        }
      ]
    })
  });

  const data = await response.json();
  const output = data.choices[0].message.content.trim();
  res.json({ output });
});

app.get("/", (req, res) => res.send("OK"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
