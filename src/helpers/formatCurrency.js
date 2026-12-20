const currencyFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  // En es-ES los números de 4 cifras no llevan separador de miles por defecto
  // ("1007,00 €"); así todos los importes se muestran igual ("1.007,00 €").
  useGrouping: "always",
});

export function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}
