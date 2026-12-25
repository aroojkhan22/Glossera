# Glossera
A beauty retailer wants to know which products drive sales and which are frequently returned. Explore 5,925 fictional USD orders from 2024 and 2025 across eight products, three sales channels and four categories.

## Run offline
Extract the whole ZIP. Open dist/index.html in a modern browser. No login, hosting, build step or network connection required. Keep the files in dist together.

## Demo in 40 seconds
1. Hover over November on the trend line. Change Net sales to Gross profit.
2. Choose Makeup in the category chart. Open Petal Skin Tint and choose View orders.
3. Open Returns, type Petal Skin Tint and export CSV. With all channels and the full year selected, expect 69 refunded orders.
4. Return to Overview and choose Reset. Try Boutique and Q4 2025.

The cards reflect the period, channel and category. Search narrows the ledger and CSV only. The comparison uses matching months in 2024. Percentage points describe the difference between two return rates.

## Findings
2025 net sales increased from $140,216 to $172,067. Gross profit reached $106,140. Cloud Dew Serum led net sales at $41,925. Petal Skin Tint produced $3,894 in refunds across 69 of 436 orders, a 15.8% return rate compared with 7.2% overall. Collect return reasons and shade-level data before attributing the difference to shade matching.

## Metric definitions
Each OrderID identifies one order for one product and one or more units. Billed includes any discount. Returned is 1 for a full refund and 0 otherwise. NetSales equals Billed minus the refund. GrossProfit subtracts unit costs for kept items. Returned goods are assumed resalable. Shipping, taxes, fees and overhead are excluded. Return rate counts orders, not units.

## Python and Jupyter
From this folder run python -m pip install -r requirements.txt and then python -m jupyterlab Glossera.ipynb. The notebook includes saved outputs. Run python generate.py to regenerate Orders.csv and dist/data.js from the fixed synthetic catalog, then python analysis.py for Monthly.csv and Performance.png. The packaged workbook is a snapshot of those monthly inputs.

## Excel
Open Glossera.xlsx and select 2024 or 2025 in Products cell C5. MonthlySales is the Excel table feeding the SUMIFS summaries. To create an additional native PivotTable, paste BI/ProductPivot.ts in Excel Automate > New Script and run it in this workbook. Alternatively insert a PivotTable from MonthlySales, with Product in rows, Channel in columns, Month as filter and sum of Sales in values. The pivot covers both years unless filtered.

## Power BI Desktop or Excel Power Query
1. Add a blank query. Paste BI/Orders.pq in Advanced Editor and replace the sample file path with the full local path to Orders.csv. Name the query Orders. Load the result.
2. In Power BI, create each measure in BI/Measures.dax separately. Format the rates as percentages and currency measures as USD. Import BI/Glossera.json as the report theme.
3. Add a single-select Year slicer set to 2025 and slicers for Quarter, Category and Channel. Use Year rather than the Date hierarchy for year comparisons.
4. Add cards for Net Sales, Gross Profit, Order Count and Return Rate. Use Month on a line chart with Net Sales and Sales Last Year. Add a doughnut by Category with Net Sales, and a Product matrix with Refunds, Gross Margin and Return Rate.
5. Check the full-year 2025 totals above, 3,268 orders and $14,109 in refunds. Save the resulting report as a PBIX.

The BI folder supplies setup files. The Excel script, M query and DAX measures require their native applications for execution. The dashboard runs independently.
