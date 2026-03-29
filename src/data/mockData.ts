export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  language: string;
  mood: string[];
  duration: number;
  category: "general" | "kids";
}

export interface Artist {
  id: string;
  name: string;
  arabicName: string;
  languages: string[];
  moods: string[];
  trackCount: number;
  initial: string;
}

export interface Collection {
  id: string;
  type: "curated" | "user";
  name: string;
  description: string;
  mood: string[];
  trackCount: number;
  gradient: string;
}

export const moods = [
  "Peaceful", "Uplifting", "Reflective", "Joyful",
  "Meditative", "Dua", "Night", "Ishq"
];

export const tracks: Track[] = [
  { id: "t1", title: "Tala Al Badru", artist: "Maher Zain", artistId: "a1", language: "Arabic", mood: ["peaceful", "spiritual"], duration: 227, category: "general" },
  { id: "t2", title: "Ya Nabi Salam", artist: "Maher Zain", artistId: "a1", language: "Arabic", mood: ["peaceful", "reflective"], duration: 312, category: "general" },
  { id: "t3", title: "Hasbi Rabbi", artist: "Sami Yusuf", artistId: "a2", language: "Arabic", mood: ["meditative", "peaceful"], duration: 265, category: "general" },
  { id: "t4", title: "Supplication", artist: "Sami Yusuf", artistId: "a2", language: "English", mood: ["dua", "reflective"], duration: 198, category: "general" },
  { id: "t5", title: "Barakallah", artist: "Maher Zain", artistId: "a1", language: "Arabic", mood: ["joyful", "uplifting"], duration: 245, category: "general" },
  { id: "t6", title: "Salawat", artist: "Mesut Kurtis", artistId: "a3", language: "Arabic", mood: ["peaceful", "ishq"], duration: 280, category: "general" },
  { id: "t7", title: "The Way of Love", artist: "Mesut Kurtis", artistId: "a3", language: "English", mood: ["uplifting", "ishq"], duration: 210, category: "general" },
  { id: "t8", title: "Healing", artist: "Zain Bhikha", artistId: "a4", language: "English", mood: ["joyful", "peaceful"], duration: 180, category: "kids" },
  { id: "t9", title: "Mountains of Makkah", artist: "Zain Bhikha", artistId: "a4", language: "English", mood: ["reflective", "spiritual"], duration: 240, category: "general" },
  { id: "t10", title: "Ramadan", artist: "Maher Zain", artistId: "a1", language: "English", mood: ["joyful", "uplifting"], duration: 295, category: "general" },
  { id: "t11", title: "Ya Mustafa", artist: "Mesut Kurtis", artistId: "a3", language: "Arabic", mood: ["ishq", "peaceful"], duration: 320, category: "general" },
  { id: "t12", title: "Allah Knows", artist: "Zain Bhikha", artistId: "a4", language: "English", mood: ["reflective", "dua"], duration: 215, category: "kids" },
  { id: "t13", title: "Asma Allah", artist: "Sami Yusuf", artistId: "a2", language: "Arabic", mood: ["meditative", "night"], duration: 350, category: "general" },
  { id: "t14", title: "Insha Allah", artist: "Maher Zain", artistId: "a1", language: "English", mood: ["uplifting", "peaceful"], duration: 268, category: "general" },
  { id: "t15", title: "Tahajjud", artist: "Sami Yusuf", artistId: "a2", language: "Arabic", mood: ["night", "meditative"], duration: 400, category: "general" },
];

export const artists: Artist[] = [
  { id: "a1", name: "Maher Zain", arabicName: "ماهر زين", languages: ["Arabic", "English"], moods: ["peaceful", "uplifting"], trackCount: 48, initial: "م" },
  { id: "a2", name: "Sami Yusuf", arabicName: "سامي يوسف", languages: ["Arabic", "English", "Turkish"], moods: ["peaceful", "meditative"], trackCount: 35, initial: "س" },
  { id: "a3", name: "Mesut Kurtis", arabicName: "مسعود كرتس", languages: ["Arabic", "English", "Turkish"], moods: ["ishq", "peaceful"], trackCount: 28, initial: "م" },
  { id: "a4", name: "Zain Bhikha", arabicName: "زين بيخا", languages: ["English"], moods: ["joyful", "reflective"], trackCount: 22, initial: "ز" },
  { id: "a5", name: "Ahmed Bukhatir", arabicName: "أحمد بوخاطر", languages: ["Arabic"], moods: ["peaceful", "reflective"], trackCount: 18, initial: "أ" },
  { id: "a6", name: "Mishary Rashid", arabicName: "مشاري راشد", languages: ["Arabic"], moods: ["meditative", "dua"], trackCount: 42, initial: "م" },
];

export const collections: Collection[] = [
  { id: "c1", type: "curated", name: "Nasheed Classics", description: "The timeless Anasheed every collection should have.", mood: ["peaceful", "reflective"], trackCount: 24, gradient: "linear-gradient(135deg, #2D1F45, #4B3366)" },
  { id: "c2", type: "curated", name: "Ramadan Nights", description: "Night prayers and reflections for the holy month.", mood: ["night", "meditative"], trackCount: 18, gradient: "linear-gradient(135deg, #1A1025, #3D2A5C)" },
  { id: "c3", type: "curated", name: "Peaceful Morning", description: "Start your day with spiritual calm.", mood: ["peaceful", "uplifting"], trackCount: 15, gradient: "linear-gradient(135deg, #3D2A5C, #5A4578)" },
  { id: "c4", type: "curated", name: "Voices of Devotion", description: "The most beautiful voices in nasheed.", mood: ["ishq", "spiritual"], trackCount: 20, gradient: "linear-gradient(135deg, #4B3366, #2D1F45)" },
  { id: "c5", type: "curated", name: "Children of Light", description: "Safe, joyful nasheeds for young hearts.", mood: ["joyful", "peaceful"], trackCount: 12, gradient: "linear-gradient(135deg, #5A4578, #3D2A5C)" },
];

export const languages = [
  { name: "Arabic", arabicName: "العربية", trackCount: 85 },
  { name: "English", arabicName: "الإنجليزية", trackCount: 42 },
  { name: "Urdu", arabicName: "اردو", trackCount: 28 },
  { name: "Turkish", arabicName: "التركية", trackCount: 18 },
  { name: "Malay", arabicName: "الملايوية", trackCount: 12 },
];

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
