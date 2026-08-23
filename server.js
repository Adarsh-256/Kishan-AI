require("dotenv").config();
const path = require("path");
const openai = require("openai");
const multer = require("multer");
const client = new openai.OpenAI({
     baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY
});
const express = require("express");
const app = express();
 const cors = require("cors");
 app.use(cors());
 app.use(express.json());
 app.use(express.static(path.join(__dirname, "../frontend")));
const upload = multer({storage: multer.memoryStorage()});
 app.get("/", (req,res) => {
   res.sendFile(path.join(__dirname, "../frontend/index.html"));c
 });
 app.post("/api/chat",  async (req,res) => {
    const chatMessage = req.body.message;
    try{
  const response = await client.chat.completions.create({
    model: "openrouter/free",
    messages: [
        {
            role: "user",
            content: chatMessage
        }
    ]
});
 res.json({
            reply: response.choices[0].message.content
        });
 } catch(error){
    console.error("Error:", error);
    res.status(500).json({error:"Internal Server Error"});
 }
});
app.post("/api/analyze-image", upload.single("image"), async (req, res) =>{
    try{
    if(!req.file){
        res.status(404).json({
            error: "image not uploaded"
        });
    }
    const base64Image = req.file.buffer.toString("base64");
    const userMessage = req.body.message || "Analyse the image";

    const response = await client.chat.completions.create({
        model:"openrouter/free",
        messages: [
            {
                role: "user",
                content: [
                    {
                        type:"text",
                        text:userMessage
                    },
                    {
                        type: "image_url",
                        image_url: {
                            url:`data:${req.file.mimetype};base64,${base64Image}`
                        }
                    }
                ]
            }
        ]
    });
    res.json({
            reply: response.choices[0].message.content
        });

    } catch (error) {

        console.error("Image Error:", error);

        res.status(500).json({
            error: "Image analysis failed"
        });
    }
});

app.listen( 8080, ()=>{
    console.log("app is listening");
});