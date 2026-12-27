export interface BdDistrict {
  code: string;
  nameEn: string;
  nameBn: string;
  division: string;
  utility: "DPDC" | "DESCO" | "BPDB" | "NESCO" | "WZPDCL" | "BREB";
  pshDry: number;
  pshMonsoon: number;
  pshWinter: number;
  avgPsh: number;
  lat: number;
  lng: number;
}

// District headquarters coordinates and representative service areas.
// Multiple distributors can serve one district. PSH profiles are planning estimates.
function group(
  division: string,
  utility: BdDistrict["utility"],
  [pshDry, pshMonsoon, pshWinter]: [number, number, number],
  rows: [string, string, number, number, BdDistrict["utility"]?][],
): BdDistrict[] {
  return rows.map(([nameEn, nameBn, lat, lng, override]) => ({
    code: nameEn.toLowerCase().replace("'", "").replaceAll(" ", "-"),
    nameEn,
    nameBn,
    lat,
    lng,
    division,
    utility: override ?? utility,
    pshDry,
    pshMonsoon,
    pshWinter,
    avgPsh: Number(((pshDry + pshMonsoon + pshWinter) / 3).toFixed(2)),
  }));
}

export const BD_DISTRICTS: BdDistrict[] = [
  ...group(
    "Dhaka",
    "BREB",
    [5.1, 3.8, 4.3],
    [
      ["Dhaka", "ঢাকা", 23.81, 90.41, "DPDC"],
      ["Gazipur", "গাজীপুর", 24, 90.42, "DESCO"],
      ["Narayanganj", "নারায়ণগঞ্জ", 23.62, 90.5, "DPDC"],
      ["Narsingdi", "নরসিংদী", 23.92, 90.72],
      ["Manikganj", "মানিকগঞ্জ", 23.86, 90],
      ["Munshiganj", "মুন্সিগঞ্জ", 23.54, 90.53],
      ["Tangail", "টাঙ্গাইল", 24.25, 89.92, "BPDB"],
      ["Kishoreganj", "কিশোরগঞ্জ", 24.44, 90.78, "BPDB"],
      ["Faridpur", "ফরিদপুর", 23.61, 89.84, "WZPDCL"],
      ["Rajbari", "রাজবাড়ী", 23.76, 89.65, "WZPDCL"],
      ["Gopalganj", "গোপালগঞ্জ", 23.01, 89.83, "WZPDCL"],
      ["Madaripur", "মাদারীপুর", 23.16, 90.2, "WZPDCL"],
      ["Shariatpur", "শরীয়তপুর", 23.22, 90.35, "WZPDCL"],
    ],
  ),
  ...group(
    "Chattogram",
    "BPDB",
    [5.1, 3.5, 4.5],
    [
      ["Chattogram", "চট্টগ্রাম", 22.36, 91.78],
      ["Cox's Bazar", "কক্সবাজার", 21.43, 92.01],
      ["Bandarban", "বান্দরবান", 22.2, 92.22],
      ["Rangamati", "রাঙ্গামাটি", 22.65, 92.18],
      ["Khagrachhari", "খাগড়াছড়ি", 23.12, 91.98],
      ["Feni", "ফেনী", 23.02, 91.4],
      ["Cumilla", "কুমিল্লা", 23.46, 91.18],
      ["Noakhali", "নোয়াখালী", 22.87, 91.1],
      ["Lakshmipur", "লক্ষ্মীপুর", 22.94, 90.83],
      ["Chandpur", "চাঁদপুর", 23.23, 90.67],
      ["Brahmanbaria", "ব্রাহ্মণবাড়িয়া", 23.96, 91.11],
    ],
  ),
  ...group(
    "Rajshahi",
    "NESCO",
    [5.4, 4.1, 4.3],
    [
      ["Rajshahi", "রাজশাহী", 24.37, 88.6],
      ["Bogura", "বগুড়া", 24.85, 89.37],
      ["Pabna", "পাবনা", 24, 89.24],
      ["Sirajganj", "সিরাজগঞ্জ", 24.45, 89.7],
      ["Natore", "নাটোর", 24.41, 88.99],
      ["Naogaon", "নওগাঁ", 24.81, 88.95],
      ["Chapainawabganj", "চাঁপাইনবাবগঞ্জ", 24.6, 88.27],
      ["Joypurhat", "জয়পুরহাট", 25.1, 89.02],
    ],
  ),
  ...group(
    "Khulna",
    "WZPDCL",
    [5.3, 4, 4.6],
    [
      ["Khulna", "খুলনা", 22.82, 89.55],
      ["Bagerhat", "বাগেরহাট", 22.65, 89.79],
      ["Satkhira", "সাতক্ষীরা", 22.72, 89.07],
      ["Jashore", "যশোর", 23.17, 89.21],
      ["Narail", "নড়াইল", 23.17, 89.5],
      ["Magura", "মাগুরা", 23.49, 89.42],
      ["Jhenaidah", "ঝিনাইদহ", 23.54, 89.15],
      ["Chuadanga", "চুয়াডাঙ্গা", 23.64, 88.84],
      ["Kushtia", "কুষ্টিয়া", 23.9, 89.12],
      ["Meherpur", "মেহেরপুর", 23.76, 88.63],
    ],
  ),
  ...group(
    "Barishal",
    "WZPDCL",
    [5.2, 3.7, 4.5],
    [
      ["Barishal", "বরিশাল", 22.7, 90.37],
      ["Bhola", "ভোলা", 22.69, 90.65],
      ["Barguna", "বরগুনা", 22.16, 90.13],
      ["Patuakhali", "পটুয়াখালী", 22.36, 90.33],
      ["Pirojpur", "পিরোজপুর", 22.58, 89.97],
      ["Jhalakathi", "ঝালকাঠি", 22.64, 90.2],
    ],
  ),
  ...group(
    "Sylhet",
    "BPDB",
    [4.8, 3.4, 4.2],
    [
      ["Sylhet", "সিলেট", 24.89, 91.87],
      ["Sunamganj", "সুনামগঞ্জ", 25.07, 91.4],
      ["Habiganj", "হবিগঞ্জ", 24.38, 91.42],
      ["Moulvibazar", "মৌলভীবাজার", 24.48, 91.77],
    ],
  ),
  ...group(
    "Rangpur",
    "NESCO",
    [5.2, 3.9, 4],
    [
      ["Rangpur", "রংপুর", 25.74, 89.25],
      ["Dinajpur", "দিনাজপুর", 25.63, 88.64],
      ["Nilphamari", "নীলফামারী", 25.93, 88.86],
      ["Gaibandha", "গাইবান্ধা", 25.33, 89.54],
      ["Lalmonirhat", "লালমনিরহাট", 25.92, 89.45],
      ["Kurigram", "কুড়িগ্রাম", 25.81, 89.65],
      ["Thakurgaon", "ঠাকুরগাঁও", 26.03, 88.47],
      ["Panchagarh", "পঞ্চগড়", 26.34, 88.56],
    ],
  ),
  ...group(
    "Mymensingh",
    "BPDB",
    [5, 3.6, 4.1],
    [
      ["Mymensingh", "ময়মনসিংহ", 24.75, 90.41],
      ["Jamalpur", "জামালপুর", 24.92, 89.94],
      ["Sherpur", "শেরপুর", 25.02, 90.02],
      ["Netrokona", "নেত্রকোণা", 24.88, 90.73],
    ],
  ),
];

export function getDistrictByCode(code: string) {
  return BD_DISTRICTS.find((d) => d.code === code.trim().toLowerCase());
}

export function getDistrictsByDivision() {
  const groups: Record<string, BdDistrict[]> = {};
  for (const d of BD_DISTRICTS) (groups[d.division] ??= []).push(d);
  return groups;
}
