// Excel Office Script. Adds one new sheet and never overwrites an existing sheet.
function main(workbook: ExcelScript.Workbook) {
  const table = workbook.getTable("MonthlySales");
  if (!table) throw new Error("Open Glossera.xlsx first.");
  const name = "ChannelPivot";
  const existing = workbook.getPivotTable(name);
  if (existing) { existing.refresh(); return; }
  if (workbook.getWorksheet(name)) throw new Error("Rename the existing ChannelPivot sheet first.");
  const out = workbook.addWorksheet(name);
  const pivot = out.addPivotTable(name,table,"B4");
  pivot.addRowHierarchy(pivot.getHierarchy("Product"));
  pivot.addColumnHierarchy(pivot.getHierarchy("Channel"));
  pivot.addFilterHierarchy(pivot.getHierarchy("Month"));
  pivot.addDataHierarchy(pivot.getHierarchy("Sales")).setSummarizeBy(ExcelScript.AggregationFunction.sum);
  out.getRange("B2").setValue("Net sales by channel (USD)");
  out.getUsedRange().getFormat().autofitColumns();
  out.activate();
}
