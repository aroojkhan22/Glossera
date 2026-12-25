"""Recreate the fictional order history. Run from the project root."""
import pandas as pd, numpy as np, json
from pathlib import Path
rng=np.random.default_rng(122)
catalog=['Cloud Dew Serum','Peony Lip Oil','Amber Veil Eau de Parfum','Silk Repair Oil','Petal Skin Tint','Moon Milk Cleanser','Iris Hair Mask','Fig Blossom Mist']
categories=['Skincare','Makeup','Fragrance','Haircare','Makeup','Skincare','Haircare','Fragrance']
rows=[]
for i,month in enumerate(pd.date_range('2024-01-01',periods=24,freq='MS')):
    count=round([146,175,210,162,195,239,184,212,272,236,328,298][i%12]*(1 if i<12 else 1.23))
    for day in sorted(rng.integers(1,month.days_in_month+1,count)):
        j=rng.choice(8,p=[.215,.18,.10,.095,.13,.105,.08,.095])
        units=int(rng.choice([1,2,3],p=[.7,.24,.06]))
        price=[48,26,84,38,42,32,36,46][j]
        cost=[14,8,39,12,18,11,15,19][j]
        value=units*(price-int(rng.choice([0,3,6],p=[.67,.21,.12])))
        back=int(rng.random()<[.04,.055,.079,.04,.16,.03,.06,.085][j])
        channel=rng.choice(['Online','Boutique','Marketplace'],p=[.55,.27,.18])
        rows.append([f'GL-{10001+len(rows)}',month.replace(day=int(day)).strftime('%Y-%m-%d'),catalog[j],categories[j],channel,units,value,back,value*(1-back),(value-units*cost)*(1-back)])
df=pd.DataFrame(rows,columns='OrderID Date Product Category Channel Units Billed Returned NetSales GrossProfit'.split())
assert df.OrderID.is_unique and df.NetSales.sum()==df.Billed.sum()-df[df.Returned==1].Billed.sum()
df.to_csv('Orders.csv',index=False)
Path('dist/data.js').write_text('const orders='+df.to_json(orient='records')+';')
print(df.groupby(df.Date.str[:4]).agg({'NetSales':'sum','GrossProfit':'sum','Returned':['sum','size']}))
