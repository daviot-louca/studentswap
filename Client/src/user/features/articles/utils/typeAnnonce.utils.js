// Types en base : « Échange », « Don » et « qu'importe » (les deux)
export const isDonation = (name) => name === "Don";

export const getTypeLabel = (name) => {
  if (!name) {
    return "Type non renseigné";
  }

  return name === "Échange" || isDonation(name) ? name : "Don ou échange";
};
