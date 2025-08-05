const response = await geminiAPI.generateContent({
  model: "models/gemini-pro-vision",
  contents: [
    {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64EncodedImage, // base64 dari gambar yang di-upload
          }
        },
        {
          text: `You are an AI trained to generate metadata for Adobe Stock Contributor. 
Given the input image, return metadata in this strict format: 
Filename,Title,Keywords,Category. 
The title should be SEO-optimized and descriptive (max 180 characters), 
keywords should be 48 single-word, comma-separated keywords sorted by relevance, 
category should follow Adobe Stock official categories.

Example output:
"IMG001.jpg","Serene mountain lake background with sunrise glow","nature,landscape,lake,mountain,reflection,sunrise,morning,silhouette,sky...", "Nature"

Return only the metadata line, no explanation, no markdown, no quotes around the field names.`
        }
      ]
    }
  ]
});
