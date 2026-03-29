export interface NigerianState {
  name: string;
  cities: string[];
}

export const nigerianStates: NigerianState[] = [
  {
    name: "Abia",
    cities: ["Umuahia", "Aba", "Arochukwu", "Ohafia", "Bende"],
  },
  {
    name: "Adamawa",
    cities: ["Yola", "Mubi", "Numan", "Jimeta", "Ganye"],
  },
  {
    name: "Akwa Ibom",
    cities: ["Uyo", "Eket", "Ikot Ekpene", "Oron", "Abak"],
  },
  {
    name: "Anambra",
    cities: ["Awka", "Onitsha", "Nnewi", "Ekwulobia", "Aguata"],
  },
  {
    name: "Bauchi",
    cities: ["Bauchi", "Azare", "Misau", "Jama'are", "Katagum"],
  },
  {
    name: "Bayelsa",
    cities: ["Yenagoa", "Brass", "Ogbia", "Nembe", "Sagbama"],
  },
  {
    name: "Benue",
    cities: ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala", "Vandeikya"],
  },
  {
    name: "Borno",
    cities: ["Maiduguri", "Biu", "Bama", "Konduga", "Dikwa"],
  },
  {
    name: "Cross River",
    cities: ["Calabar", "Ogoja", "Ikom", "Obudu", "Odukpani"],
  },
  {
    name: "Delta",
    cities: ["Asaba", "Warri", "Sapele", "Ughelli", "Agbor"],
  },
  {
    name: "Ebonyi",
    cities: ["Abakaliki", "Afikpo", "Onueke", "Ezza", "Ikwo"],
  },
  {
    name: "Edo",
    cities: ["Benin City", "Ekpoma", "Auchi", "Uromi", "Igueben"],
  },
  {
    name: "Ekiti",
    cities: ["Ado-Ekiti", "Ikere-Ekiti", "Efon-Alaaye", "Ise-Ekiti", "Omuo-Ekiti"],
  },
  {
    name: "Enugu",
    cities: ["Enugu", "Nsukka", "Agbani", "Oji River", "Awgu"],
  },
  {
    name: "Gombe",
    cities: ["Gombe", "Kaltungo", "Billiri", "Dukku", "Nafada"],
  },
  {
    name: "Imo",
    cities: ["Owerri", "Orlu", "Okigwe", "Mbaise", "Oguta"],
  },
  {
    name: "Jigawa",
    cities: ["Dutse", "Hadejia", "Gumel", "Kazaure", "Birnin Kudu"],
  },
  {
    name: "Kaduna",
    cities: ["Kaduna", "Zaria", "Kafanchan", "Kagoro", "Birnin Gwari"],
  },
  {
    name: "Kano",
    cities: ["Kano", "Wudil", "Gaya", "Rano", "Bichi"],
  },
  {
    name: "Katsina",
    cities: ["Katsina", "Daura", "Funtua", "Malumfashi", "Dutsin-Ma"],
  },
  {
    name: "Kebbi",
    cities: ["Birnin Kebbi", "Argungu", "Yauri", "Zuru", "Jega"],
  },
  {
    name: "Kogi",
    cities: ["Lokoja", "Okene", "Kabba", "Idah", "Ankpa"],
  },
  {
    name: "Kwara",
    cities: ["Ilorin", "Offa", "Omu-Aran", "Lafiagi", "Patigi"],
  },
  {
    name: "Lagos",
    cities: [
      "Ikeja",
      "Lagos Island",
      "Lekki",
      "Victoria Island",
      "Ikoyi",
      "Surulere",
      "Yaba",
      "Ajah",
      "Ikorodu",
      "Epe",
      "Badagry",
      "Alimosho",
      "Agege",
      "Oshodi",
      "Mushin",
      "Ogba",
      "Gbagada",
      "Magodo",
      "Ogudu",
      "Ojota",
      "Maryland",
      "Anthony",
      "Obalende",
      "Apapa",
      "Festac",
      "Amuwo-Odofin",
      "Ojo",
      "Iyana-Ipaja",
      "Egbeda",
      "Ikotun",
      "Isolo",
    ],
  },
  {
    name: "Nasarawa",
    cities: ["Lafia", "Keffi", "Akwanga", "Nasarawa", "Karu"],
  },
  {
    name: "Niger",
    cities: ["Minna", "Bida", "Kontagora", "Suleja", "Lapai"],
  },
  {
    name: "Ogun",
    cities: ["Abeokuta", "Ijebu-Ode", "Sagamu", "Ota", "Ilaro"],
  },
  {
    name: "Ondo",
    cities: ["Akure", "Ondo", "Owo", "Ikare", "Okitipupa"],
  },
  {
    name: "Osun",
    cities: ["Osogbo", "Ile-Ife", "Ilesa", "Ede", "Iwo"],
  },
  {
    name: "Oyo",
    cities: ["Ibadan", "Ogbomoso", "Oyo", "Iseyin", "Saki"],
  },
  {
    name: "Plateau",
    cities: ["Jos", "Bukuru", "Pankshin", "Shendam", "Langtang"],
  },
  {
    name: "Rivers",
    cities: ["Port Harcourt", "Obio-Akpor", "Bonny", "Eleme", "Okrika"],
  },
  {
    name: "Sokoto",
    cities: ["Sokoto", "Tambuwal", "Gwadabawa", "Illela", "Wurno"],
  },
  {
    name: "Taraba",
    cities: ["Jalingo", "Wukari", "Bali", "Gembu", "Sardauna"],
  },
  {
    name: "Yobe",
    cities: ["Damaturu", "Potiskum", "Gashua", "Nguru", "Geidam"],
  },
  {
    name: "Zamfara",
    cities: ["Gusau", "Kaura Namoda", "Talata Mafara", "Anka", "Maru"],
  },
  {
    name: "FCT",
    cities: ["Abuja", "Gwagwalada", "Kuje", "Bwari", "Abaji", "Kwali"],
  },
];

export function getCitiesForState(stateName: string): string[] {
  const state = nigerianStates.find(
    (s) => s.name.toLowerCase() === stateName.toLowerCase()
  );
  return state?.cities || [];
}

export const propertyTypes = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "self-contain", label: "Self Contain" },
  { value: "flat", label: "Flat" },
  { value: "duplex", label: "Duplex" },
  { value: "shop", label: "Shop" },
  { value: "office", label: "Office" },
] as const;

export const amenityOptions = [
  { value: "water", label: "Water Supply" },
  { value: "light", label: "Stable Light" },
  { value: "parking", label: "Parking Space" },
  { value: "security", label: "Security" },
  { value: "furnished", label: "Furnished" },
  { value: "ac", label: "Air Conditioning" },
  { value: "pop-ceiling", label: "POP Ceiling" },
  { value: "tiled", label: "Tiled Floor" },
  { value: "borehole", label: "Borehole" },
  { value: "cctv", label: "CCTV" },
  { value: "gym", label: "Gym" },
  { value: "pool", label: "Swimming Pool" },
] as const;
