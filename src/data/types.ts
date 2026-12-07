export interface Channel { name: string; brand: string; handle: string; channel_id: string; url: string; subscribe_url: string; intro: string; topics: string[]; playlists: { id: string; title: string; thumbnail_video_id: string }[] }
export interface Material { id: string; label: string; accent: string; title: string; pages: number; size: string; version: string; file: string; cover: string; download_name: string }
export interface Materials { sections: { id: string; title: string; tag?: string; status: 'open' | 'soon'; message?: string; items: Material[] }[] }
export interface Videos { updated_at: string; channel_id: string; videos: { id: string; title: string; published: string }[] }
export interface Schedule { year: number; source: { title: string; url: string; published: string }; checked_at: string; exams: { id: string; name: string; rounds: { round: number; kind: '필기' | '실기' | null; apply: [string,string]; exam: string; pre_score: [string,string]; result: string }[] }[] }
