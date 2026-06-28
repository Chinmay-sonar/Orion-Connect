/**
 * GEMINI CLIENT (Proxy to Server)
 * Ensures API keys never leak to the browser.
 */

export async function analyzeImageWithAgent(base64Image: string) {
  const response = await fetch('/api/analyze-vision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image.split(',')[1] || base64Image }),
  });
  if (!response.ok) throw new Error('Agent analysis failed');
  return response.json();
}

export async function prioritizeIssueWithAgent(issue: any) {
  const response = await fetch('/api/prioritize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ issue }),
  });
  if (!response.ok) throw new Error('Architect agent failed');
  return response.json();
}
