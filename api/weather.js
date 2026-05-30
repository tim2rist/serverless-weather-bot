/**
 * Vercel Serverless Function to fetch weather from Open-Meteo.
 * Accepts POST request with latitude and longitude.
 */
module.exports = async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method Not Allowed',
      message: 'This endpoint only accepts POST requests.'
    });
  }

  const { latitude, longitude } = req.body || {};

  // Basic error handling: check if latitude and longitude are provided
  if (latitude === undefined || longitude === undefined || latitude === null || longitude === null) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Both latitude and longitude must be provided in the request body.'
    });
  }

  // Validate that the coordinates can be parsed as numbers
  const latNum = parseFloat(latitude);
  const lonNum = parseFloat(longitude);

  if (isNaN(latNum) || isNaN(lonNum)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'latitude and longitude must be valid numbers.'
    });
  }

  try {
    // Call the Open-Meteo API
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latNum}&longitude=${lonNum}&current_weather=true`;
    
    // Node.js 18+ has native fetch support
    const apiResponse = await fetch(apiUrl);

    if (!apiResponse.ok) {
      return res.status(apiResponse.status).json({
        error: 'Open-Meteo API Error',
        message: `Failed to fetch weather data from external API: ${apiResponse.statusText}`
      });
    }

    const data = await apiResponse.json();

    if (!data.current_weather) {
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'Open-Meteo API did not return current weather data.'
      });
    }

    const { temperature, windspeed } = data.current_weather;

    // Build the formatted response in Russian with emojis
    const weatherText = `Держи свежий прогноз! ☕️\nТемпература за окном: ${temperature}°C\nСкорость ветра: ${windspeed} км/ч`;

    // Return the response as JSON
    return res.status(200).json({
      text: weatherText
    });

  } catch (error) {
    console.error('Error fetching weather:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'An unexpected error occurred.'
    });
  }
};
