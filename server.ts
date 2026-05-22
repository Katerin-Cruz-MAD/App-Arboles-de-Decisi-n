import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy-loaded or server-initialized GoogleGenAI client with the required User-Agent
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is not defined.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // API Route for generating insights
  app.post('/api/generate-insights', async (req, res) => {
    try {
      const { prompt, context } = req.body;

      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const ai = getAiClient();
      const systemContext = `Contexto del negocio: ${context || 'Estudio de preferencias de desayuno (Avena, Cereales o Barrita) en 880 consumidores'}\n\nPerfiles identificados en el árbol de decisión:\n` + 
        `- Avena: Adultos >45 años (46.8% de la muestra, 88% afinidad).\n` +
        `- Barritas: Joven soltero de 18-45 años con entrenamiento activo o muy activo (17.7% de la muestra, 85% afinidad).\n` +
        `- Cereales: Jóvenes 18-45 casados o solteros sedentarios (35.5% de la muestra, 72% afinidad).\n\n`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${systemContext}Resuelve la siguiente consulta analítica sobre perfiles de consumo:\n"${prompt}"`,
        config: {
          systemInstruction: "Eres un Consultor analítico de desayuno y estratega de marketing de primer nivel. Proporcionas respuestas estratégicas, ejecutivas y con impacto creativo de alta fidelidad basadas estrictamente en la segmentación del árbol de rpart. Responde SIEMPRE en ESPAÑOL resaltando las métricas en negrita. Usa una cabecera elegante en Markdown, tablas sencillas y sugerencias accionables (por ejemplo, copys de publicidad, estrategias específicas para redes). Evita términos técnicos de IA excesivos, concéntrate en el perfil humano del consumidor.",
        },
      });

      res.json({ text: response.text || 'No se generó respuesta.' });
    } catch (error: any) {
      console.error('Error in /api/generate-insights:', error);
      res.status(500).json({ 
        error: error.message || 'Error al conectar con la IA de Analytica. Por favor, verifique su clave API.' 
      });
    }
  });

  // Vite Middleware for Serving Frontend Assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Listen on port 3000, binding to host 0.0.0.0 (required for container preview)
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start fullstack server:', error);
});
