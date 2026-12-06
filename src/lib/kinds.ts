export type GraphNode = { id: string; label: string; kind: string; href: string; tags: string[] };
export const KIND_COLORS: Record<string, string> = {
  article: '#60a5fa', daily: '#34d399', paper: '#f472b6', pick: '#fbbf24', project: '#a78bfa', video: '#f87171', note: '#22d3ee',
};
