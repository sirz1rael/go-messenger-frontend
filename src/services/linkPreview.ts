// src/services/linkPreview.ts
export interface LinkPreviewData {
  url: string
  title?: string
  description?: string
  image?: string
}

export async function getLinkPreview(url: string): Promise<LinkPreviewData | null> {
  try {
    // Используем публичный Microlink API (бесплатно до определённого лимита)
    const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}&palette=true`);

    if (!response.ok) return null;

    const data = await response.json();

    if (data.status === 'success' && data.data) {
      return {
        url,
        title: data.data.title,
        description: data.data.description,
        image: data.data.image?.url || data.data.logo?.url,
      };
    }

    return null;
  } catch (error) {
    console.error('Failed to fetch link preview:', error);
    return null;
  }
}