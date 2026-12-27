const t = (s: string) => s.split(" ").map(Number);
// hours 0-23, requests per second (illustrative)
export const TEMPLATES: Record<string, number[]> = {
  "College ERP": t("5 5 5 5 5 10 20 60 180 320 350 300 200 220 280 240 180 100 60 50 40 25 10 5"),
  "Food Delivery": t("20 10 5 5 5 10 30 70 100 90 120 300 450 380 180 100 120 200 350 500 480 300 150 60"),
  "E-commerce": t("60 40 25 20 20 30 50 90 140 200 240 260 270 250 240 250 270 300 360 420 450 380 240 120"),
  "General Web Application": t("30 25 20 20 20 25 40 60 90 110 120 125 120 115 120 125 120 110 100 95 85 70 55 40"),
};
