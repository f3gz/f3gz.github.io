/* F3GZ PROJECT */
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
    origin: "https://f3gz.github.io"
}));

app.use(express.json({ limit: "50kb" }));

app.get("/", (req, res) => {
    res.json({ status: "F3GZ AI backend online" });
});

app.post("/api/chat", async (req, res) => {
    const messages = req.body?.messages;

    if (!process.env.REWIND_API_KEY) {
        return res.status(500).json({
            error: "Rewind API key is missing from Render."
        });
    }

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
        return res.status(400).json({
            error: "Invalid message history."
        });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
        const response = await fetch(
            "https://api.rewind.ai/v1/chat/completions/",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${process.env.REWIND_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "qwen/qwen3.5-9b",
                    messages: messages,
                    stream: false
                }),
                signal: controller.signal
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Rewind error:", response.status, data);

            return res.status(response.status).json({
                error: data.error?.message ||
                       data.error ||
                       "Rewind API request failed."
            });
        }

        res.json(data);

    } catch (error) {
        console.error("Backend error:", error.message);

        if (error.name === "AbortError") {
            return res.status(504).json({
                error: "Rewind took too long to respond. Please try again."
            });
        }

        res.status(500).json({
            error: "Unable to connect to Rewind."
        });

    } finally {
        clearTimeout(timeout);
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log("F3GZ AI backend online.");
});
