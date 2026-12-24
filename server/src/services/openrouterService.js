export const generateQuestions = async ({ role, mode, resumeText }) => {
  const prompt = `
You are an expert interviewer.
Candidate Role: ${role}
Interview Mode: ${mode}
Candidate Resume:
${resumeText}
Generate exactly 5 relevant ${mode} interview questions tailored to this resume and role.
Return ONLY a valid JSON array of 5 question strings. No extra text, no numbering, no markdown.
Example: ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]
`;
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    }),
  });


  const data = await response.json();
  
  // fetch() doesn't throw on 401/500 errors, so check response.ok manually
  if (!response.ok) {
    throw new Error(data.error?.message || "OpenRouter AI request failed");
  }

  // Extract the AI's reply text from choices[0]
  const rawText = data.choices[0].message.content;
  // Strip any ```json ... ``` markdown fences and extra spaces/newlines
  const cleaned = rawText.replace(/```json|```/g, "").trim();
  // Convert the JSON string into a real JavaScript array of questions
  return JSON.parse(cleaned);
};




// example response 

// {
//   "id": "gen-17350...",
//   "model": "openai/gpt-4o-mini",
//   "choices": [
//     {
//       "index": 0,
//       "message": {
//         "role": "assistant",
//         "content": "```json\n[\"Explain useEffect in React.\", \"How does JWT work?\", \"...\", \"...\", \"...\"]\n```"
//       }
//     }
//   ]
// }

  