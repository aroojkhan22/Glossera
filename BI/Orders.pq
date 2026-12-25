let
    Source = Csv.Document(File.Contents("C:\\Glossera\\Orders.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Types = Table.TransformColumnTypes(Headers, {{"OrderID",type text},{"Date",type date},{"Product",type text},{"Category",type text},{"Channel",type text},{"Units",Int64.Type},{"Billed",Currency.Type},{"Returned",Int64.Type},{"NetSales",Currency.Type},{"GrossProfit",Currency.Type}}, "en-US"),
    Year = Table.AddColumn(Types,"Year",each Date.Year([Date]),Int64.Type),
    Quarter = Table.AddColumn(Year,"Quarter",each "Q" & Text.From(Date.QuarterOfYear([Date])),type text),
    Month = Table.AddColumn(Quarter,"Month",each Date.Month([Date]),Int64.Type),
    Refund = Table.AddColumn(Month,"Refund",each [Billed]-[NetSales],Currency.Type)
in
    Refund
