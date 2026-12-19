import { OpenAI } from "openai";
import { prompt } from "../model/user.prompt.js";

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPEN_API_KEY
});

export const sendPromt = async (req, res) => {

    const { content } = req.body; // frontend se aa rha hai
    const userID = req.userID;

    if (!content || content.trim() === "") {
        return res.status(400).json({ errors: "prompt content is required" });
    }

    try {
        // 1. Pichle 20 messages lo (newest pehle), phir seedha order me karo
        const history = await prompt.find({ userID })
            .sort({ createdAt: -1 })
            .limit(20);

        history.reverse(); // oldest -> newest

        // 2. OpenAI format me convert karo
        const messages = history.map((msg) => ({
            role: msg.role,
            content: msg.content
        }));

        // 3. Current user message add karo
        messages.push({ role: "user", content });

        // 4. User prompt DB me save karo
        await prompt.create({ userID, role: "user", content });

        // 5. Poori conversation AI ko bhejo
        const completion = await openai.chat.completions.create({
            messages,
            model: "openai/gpt-4o",
            max_tokens: 500
        });

        const aicontent = completion.choices[0].message.content;

        // 6. AI ka answer DB me save karo
        await prompt.create({ userID, role: "assistant", content: aicontent });

        return res.status(200).json({ reply: aicontent });

    } catch (error) {
        console.error("AI error:", error.message);

        const status = error.status || 500;

        return res.status(status).json({
            error: status === 402
                ? "AI credits khatam ho gaye hain, thodi der baad try karo."
                : "Something went wrong"
        });
    }
};