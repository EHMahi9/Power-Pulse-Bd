type Category = "Technical" | "Utility" | "Documentation" | "Inspection";
function item(id: string, category: Category, en: string, bn: string) {
  return { id, category, en, bn };
}
export const SREDA_CHECKLIST = [
  item(
    "phase",
    "Utility",
    "Confirm single-phase or three-phase eligibility with the utility.",
    "বিতরণ সংস্থার কাছে সিঙ্গেল ফেজ বা থ্রি ফেজ সংযোগের যোগ্যতা যাচাই করুন।",
  ),
  item(
    "load",
    "Technical",
    "Check inverter AC capacity against 100% of sanctioned load and utility limits.",
    "অনুমোদিত লোডের ১০০% ও বিতরণ সংস্থার সীমার সঙ্গে ইনভার্টারের এসি ক্ষমতা মিলিয়ে নিন।",
  ),
  item(
    "equipment",
    "Technical",
    "Verify approved module and inverter models.",
    "মডিউল ও ইনভার্টারের মডেল অনুমোদিত কি না যাচাই করুন।",
  ),
  item(
    "papers",
    "Documentation",
    "Collect the electricity bill, applicant ID and site authorization.",
    "বিদ্যুৎ বিল, আবেদনকারীর পরিচয়পত্র ও স্থাপনার অনুমতিপত্র সংগ্রহ করুন।",
  ),
  item(
    "diagram",
    "Documentation",
    "Attach the single-line diagram, layout and equipment data sheets.",
    "সিঙ্গেল লাইন ডায়াগ্রাম, লেআউট ও যন্ত্রপাতির তথ্যপত্র সংযুক্ত করুন।",
  ),
  item(
    "apply",
    "Utility",
    "Submit the net-metering application and obtain installation approval.",
    "নেট মিটারিং আবেদন জমা দিয়ে স্থাপনের অনুমোদন নিন।",
  ),
  item(
    "sid",
    "Documentation",
    "Record the SREDA System ID (SID) for the installation.",
    "স্থাপনার স্রেডা সিস্টেম আইডি (SID) সংরক্ষণ করুন।",
  ),
  item(
    "safety",
    "Inspection",
    "Obtain inspection records for earthing and anti-islanding protection.",
    "আর্থিং ও অ্যান্টি-আইল্যান্ডিং সুরক্ষার পরিদর্শন প্রতিবেদন নিন।",
  ),
  item(
    "meters",
    "Inspection",
    "Confirm bidirectional and solar accounting meters with the utility.",
    "বিতরণ সংস্থার সঙ্গে দ্বিমুখী ও সৌর হিসাব মিটার যাচাই করুন।",
  ),
  item(
    "agreement",
    "Utility",
    "Retain the signed agreement and commissioning approval.",
    "স্বাক্ষরিত চুক্তি ও চালুর অনুমোদন সংরক্ষণ করুন।",
  ),
];
export function computeChecklistProgress(checkedIds: Iterable<string>) {
  const checked = new Set(checkedIds);
  const completed = SREDA_CHECKLIST.filter((i) => checked.has(i.id)).length;
  const total = SREDA_CHECKLIST.length;
  return { completed, total, percent: Math.round((100 * completed) / total) };
}
