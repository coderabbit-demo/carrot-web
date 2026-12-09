// Lightweight markup for product descriptions: suppliers can use **bold** and *italic*
// without us pulling in a full markdown renderer for two tags.
export function renderDescription(description: string): string {
  return description
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
