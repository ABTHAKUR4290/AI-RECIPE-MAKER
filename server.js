require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { OpenAI } = require('openai');

const app = express();
const PORT = 3000;

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const upload = multer({ storage: multer.memoryStorage() });

app.use(express.json());
app.use(express.static('public'));

app.post('/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Bhai, photo toh upload karo pehle!" });
        }

        const { dietType, dietGoal } = req.body;
        const base64Image = req.file.buffer.toString('base64');

        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                {
                    role: "user",
                    content: [
                        { 
                            type: "text", 
                            text: `Identify the food ingredients in this picture and give a delicious recipe. 
                                   CRITICAL RULES: 
                                   1. The diet type MUST be strictly: ${dietType}. 
                                   2. The fitness goal for this recipe is: ${dietGoal}.
                                   Include: Title, Ingredients List, and Step-by-Step cooking instructions. Reply nicely in simple words.` 
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:${req.file.mimetype};base64,${base64Image}`
                            }
                        }
                    ]
                }
            ],
            max_tokens: 1000
        });

        res.json({ recipe: response.choices.message.content });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Kuch toh gadbad hui hai dimaag ke sath!" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});