const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const transcribeAudio = async (fileBase64: string, mimeType: string): Promise<string> => {
  try {
    const response = await fetch(`${API_BASE_URL}/transcribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileBase64: fileBase64,
        mimeType: mimeType
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '转写服务暂时不可用，请稍后再试。');
    }

    const data = await response.json();

    if (data.success) {
      return data.text || "转写内容为空，请重试。";
    } else {
      throw new Error(data.error || '转写失败');
    }
  } catch (error: any) {
    console.error("Transcription error:", error);
    throw new Error(error.message || '转写服务暂时不可用，请稍后再试。');
  }
};
