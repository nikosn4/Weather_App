import express from 'express';
import cors from 'cors';
import axios from 'axios';
import 'dotenv/config';
import path from 'path';
    import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route for WeatherAPI.com
app.post('/api/weather', async (req, res) => {
    try {
        const { city } = req.body;
        const apiKey = process.env.WEATHERAPI_KEY; // New env variable name

        if (!city) return res.status(400).json({ error: 'City name is required' });
        if (!apiKey) {
            console.error("CRITICAL ERROR: WEATHERAPI_KEY is missing in .env file.");
            return res.status(500).json({ error: 'Server misconfiguration: API key missing.' });
        }

        // WeatherAPI.com URL structure
        const url = `http://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}&aqi=no`;

        const response = await axios.get(url);
        res.json(response.data);

    } catch (error) {
        if (error.response) {
            console.error("WeatherAPI Error:", error.response.data);
            // WeatherAPI sends nice error messages, let's use them
            res.status(error.response.status).json({ error: error.response.data.error.message });
        } else {
            console.error('Server Error:', error.message);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});