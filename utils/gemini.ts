import { GoogleGenerativeAI } from "@google/generative-ai";
import { products } from "../data/products";
import * as Speech from 'expo-speech';

// SUSTITUYE ESTO CON TU PROPIA API KEY DE GOOGLE AI STUDIO
const API_KEY = "TU_API_KEY_AQUI"; 

const genAI = new GoogleGenerativeAI(API_KEY);

export const getGeminiResponse = async (prompt: string, userContext?: any) => {
  if (API_KEY === "TU_API_KEY_AQUI") {
    return "Hola! Soy tu asistente IA. Para activarme de verdad, por favor inserta una API Key válida en el archivo utils/gemini.ts.";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    let systemPrompt = "Actúa como un experto en venta de computadoras. Responde de forma muy concisa y amable.";
    
    if (userContext) {
      const { name, coins, level, ordersCount } = userContext;
      systemPrompt += ` El usuario se llama ${name}, tiene ${coins} PC Coins, nivel ${level} y ha realizado ${ordersCount} pedidos. Usa esta información para personalizar tu respuesta si es relevante.`;
    }

    const result = await model.generateContent(`${systemPrompt}\n\nConsulta del usuario: ${prompt}`);
    const response = await result.response;
    const text = response.text();
    
    // Speak the response automatically (Fase 26)
    Speech.speak(text, { language: 'es-MX', rate: 0.9 });
    
    return text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lo siento, tuve un problema procesando tu consulta de IA. ¿En qué más puedo ayudarte?";
  }
};

export const identifyHardware = async (base64Image: string) => {
  if (API_KEY === "TU_API_KEY_AQUI") {
    return "Para usar la visión por IA, inserta una API Key válida.";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = "Actúa como un Ingeniero de Hardware experto. Analiza esta imagen. Si es una computadora completa, identifícala. Si es un componente interno (RAM, GPU, CPU, SSD, Motherboard), identifícalo con precisión extrema. Da 3 especificaciones técnicas clave y un consejo de mantenimiento o compatibilidad.";
    
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg"
        }
      }
    ]);
    
    const response = await result.response;
    const text = response.text();
    
    Speech.speak("Análisis completado.", { language: 'es-MX' });
    
    return text;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "No pude identificar el componente. Asegúrate de que la foto sea clara y esté bien iluminada.";
  }
};

export const getSmartFilter = async (query: string): Promise<string[]> => {
  if (API_KEY === "TU_API_KEY_AQUI") return [];

  const catalogContext = products.map(p => `ID:${p.id}, Nombre:${p.name}, Precio:${p.price}, Desc:${p.description}`).join('\n');

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Basándote en este catálogo de computadoras:
${catalogContext}

El usuario busca: "${query}"

Devuelve ÚNICAMENTE una lista de los IDs (separados por coma) de los productos que mejor encajen. Si ninguno encaja, devuelve una cadena vacía. No expliques nada más.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text.split(',').map(id => id.trim()).filter(id => id !== "");
  } catch (error) {
    console.error("Smart Filter Error:", error);
    return [];
  }
};
