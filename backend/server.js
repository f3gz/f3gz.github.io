const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
    origin: "https://f3gz.github.io"
}));

app.use(express.json({ limit: "50kb" }));

app.post("/api/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        if (!Array.isArray(messages)) {
            return res.status(400).json({
                error: "Invalid messages"
            });
        }

        if (messages.length > 20) {
            return res.status(400).json({
                error: "Too many messages"
            });
        }

        const response = await fetch(
            "https://api.rewind.ai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${process.env.REWIND_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "qwen/qwen-2.5-7b-instruct",
                    messages
                })
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        console.error("AI error:", error.message);

        res.status(500).json({
            error: "AI service unavailable"
        });
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log("F3GZ AI backend online");
});
