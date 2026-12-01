// Original, consistent 24-unit line glyphs; semantic names remain available to screen readers.
export const ENTITY_ICONS = Object.freeze({
  organisation: "M4 21V6l8-3 8 3v15M2 21h20M9 21v-5h6v5M8 9h2m4 0h2M8 12h2m4 0h2",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2",
  bank_account: "M3 8l9-5 9 5H3Zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18",
  address: "M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13Zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  phone: "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 2h4m-3 13h2",
  contact: "M5 4h14v16H5zM8 8h3m-3 4h8m-8 4h6M3 7h2m-2 5h2m-2 5h2",
  tender: "M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6m-6 4h6",
  site: "M3 21V10l6 3V8l6 3V3h4l2 18H3Zm4-4h2m3 0h2m3 0h2",
  card: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 5h20M6 15h4m3 0h2",
  vehicle: "M4 16v-4l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5v4H4Zm0-4h16M6 16v3m12-3v3M7 14h2m6 0h2",
  repairer: "M15 4a5 5 0 0 0-6 6L3 16a3 3 0 0 0 4 4l6-6a5 5 0 0 0 6-6l-4 3-3-3 3-4Z",
  employee: "M12 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M12 14l-1 3 1 2 1-2-1-3",
  policy: "M5 3h10l4 4v14H5V3Zm9 0v5h5M8 12h8M8 16h5",
  entity: "M12 3 21 12l-9 9-9-9 9-9Zm0 6v6m-3-3h6"
});
const ALIASES = Object.freeze({ Customer:"person", Member:"person", Policyholder:"person", Cashier:"employee", "Payment card":"card", "Payout account":"bank_account", "Registered handset":"phone", Repairer:"repairer", "Insured vehicle":"vehicle" });
export function entityIcon(type) {
  const key = Object.hasOwn(ALIASES,type) ? ALIASES[type] : type;
  return Object.hasOwn(ENTITY_ICONS,key) ? ENTITY_ICONS[key] : ENTITY_ICONS.entity;
}
