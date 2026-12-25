# %% Glossera | Verify, aggregate and compare the synthetic order file
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
orders=pd.read_csv('Orders.csv',parse_dates=['Date'])
assert orders.OrderID.is_unique and not orders.isna().any().any()
assert orders.Returned.isin([0,1]).all()
assert np.array_equal(orders.NetSales,orders.Billed*(1-orders.Returned))
assert (orders.GrossProfit<=orders.NetSales).all()
orders['Month']=orders.Date.dt.strftime('%Y-%m')
print(orders.groupby(orders.Date.dt.year).agg(orders=('OrderID','size'),sales=('NetSales','sum'),profit=('GrossProfit','sum'),returns=('Returned','sum')))
# %% Which products drive returns? Rank by rate and retain the denominator.
current=orders[orders.Date.dt.year==2025]
products=current.groupby('Product').agg(orders=('OrderID','size'),returns=('Returned','sum'),sales=('NetSales','sum'),profit=('GrossProfit','sum'))
products['return_pct']=100*products.returns/products.orders
products['margin_pct']=100*products.profit/products.sales
print(products.sort_values('return_pct',ascending=False).round(1).to_string())
# %% Export monthly facts for Excel and reconcile the aggregation.
facts=orders.groupby(['Month','Product','Category','Channel'],as_index=False).agg(Orders=('OrderID','size'),Returns=('Returned','sum'),Sales=('NetSales','sum'),Profit=('GrossProfit','sum'))
assert facts.Orders.sum()==len(orders) and facts.Sales.sum()==orders.NetSales.sum()
facts.to_csv('Monthly.csv',index=False)
fig,axes=plt.subplots(1,2,figsize=(13,4.6),layout='constrained')
chart=orders.pivot_table(index=orders.Date.dt.month,columns=orders.Date.dt.year,values='NetSales',aggfunc='sum')
chart.plot(ax=axes[0],color=['#c58299','#693cac'],marker='o',legend=True)
axes[0].set(title='Monthly net sales (USD)',xlabel='Month',xticks=range(1,13))
axes[0].legend(title=None)
p=products.return_pct.sort_values()
axes[1].barh(p.index,p,color=['#d2bdec']*7+['#793f85'])
axes[1].set(title='2025 return rate (%)',ylabel='')
for ax in axes:
    ax.spines[['right','top']].set_visible(False)
fig.savefig('Performance.png',dpi=144)
from IPython.display import Image, display
display(Image(filename='Performance.png'))
plt.close()
# %% A testable next step
leader=p.idxmax()
print(f'{leader} had {products.loc[leader,"returns"]} returns from {products.loc[leader,"orders"]} orders. Check return reasons before changing the product page. The sample contains no reason codes.')
