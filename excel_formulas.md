# Microsoft Excel Formula & Dashboard Guide

This guide details the calculations, pivot tables, and dynamic arrays required to build an equivalent, interactive **Sales Performance Dashboard** in Microsoft Excel.

---

## 1. Core KPIs (Summary Sheet)

Assuming your fact table is imported as an Excel Table named `fact_sales` and your dimension tables are named `dim_products`, `dim_customers`, and `dim_salespersons`.

### Total Revenue
```excel
=SUM(fact_sales[Revenue])
```

### Total Cost
```excel
=SUM(fact_sales[Cost])
```

### Total Profit
```excel
=SUM(fact_sales[Profit])
```

### Total Orders
```excel
=ROWS(fact_sales)
```

### Average Order Value (AOV)
```excel
=AVERAGE(fact_sales[Revenue])
```

### Profit Margin %
```excel
=C4/C2  [where C4 is Profit and C2 is Revenue]
OR
=SUM(fact_sales[Profit])/SUM(fact_sales[Revenue])
```

### Sales Target Achievement %
```excel
=SUM(fact_sales[Revenue])/SUM(fact_sales[TargetSales])
```

### Smart KPI Status Indicators (Conditional Formatting)
To display dynamic green arrows for growth and red arrows for decline:
1. In cell `D2`, calculate the YoY Growth:
   ```excel
   =(SUMIFS(fact_sales[Revenue], fact_sales[OrderDate], ">=2026-01-01") - SUMIFS(fact_sales[Revenue], fact_sales[OrderDate], "<2026-01-01")) / SUMIFS(fact_sales[Revenue], fact_sales[OrderDate], "<2026-01-01")
   ```
2. Apply Conditional Formatting:
   - Go to **Home** $\rightarrow$ **Conditional Formatting** $\rightarrow$ **New Rule** $\rightarrow$ **Format all cells based on their values** $\rightarrow$ Format Style: **Icon Sets**.
   - Select the 3 Arrows (Green up, Yellow flat, Red down).
   - Set parameters: Green when Value is $> 0$ (Type: Number); Red when Value is $< 0$ (Type: Number).

---

## 2. Dynamic Ranking (Dynamic Array Formulas)

Using Excel's Modern Dynamic Arrays (`UNIQUE`, `FILTER`, `SORT`, `CHOOSECOLS`), you can build a self-sorting leaderboard of Products or Regions without Pivot Tables.

### Dynamic Product Leaderboard (Top 10)
In cell `F2`, extract all unique product IDs, sum their revenue, and sort them:
1. List of Product IDs and their summed revenues:
   ```excel
   =LET(
      prod_ids, UNIQUE(fact_sales[ProductID]),
      prod_rev, MAP(prod_ids, LAMBDA(p, SUMIFS(fact_sales[Revenue], fact_sales[ProductID], p))),
      sorted_table, SORT(HSTACK(prod_ids, prod_rev), 2, -1),
      CHOOSEROWS(sorted_table, SEQUENCE(10))
   )
   ```
2. Lookup Product Name using `XLOOKUP`:
   ```excel
   =XLOOKUP(INDEX(F2#, 0, 1), dim_products[ProductID], dim_products[ProductName])
   ```

---

## 3. Customer Retention & Churn Risk

To identify customer churn risk within Excel, calculate the recency of their transactions.

### Days Since Last Purchase (Customer Dimension Sheet)
In the `dim_customers` table, add a calculated column:
```excel
=TODAY() - MAXIFS(fact_sales[OrderDate], fact_sales[CustomerID], [@CustomerID])
```
*Note: If the historical dataset does not extend to the current date, replace `TODAY()` with the maximum date in the fact table:*
```excel
=MAX(fact_sales[OrderDate]) - MAXIFS(fact_sales[OrderDate], fact_sales[CustomerID], [@CustomerID])
```

### Churn Risk Classification
In the next column, write the churn warning criteria:
```excel
=IFS(
   [@[Days Since Last Purchase]] > 90, "High Risk",
   [@[Days Since Last Purchase]] > 60, "Medium Risk",
   TRUE, "Active"
)
```

---

## 4. Pareto Analysis (80/20 Rule)

Identify the products generating the top 80% of revenue in Excel:
1. Create a Pivot Table containing `dim_products[ProductName]` in Rows and `fact_sales[Revenue]` in Values.
2. Sort the Pivot Table by Revenue descending.
3. In the column next to the Pivot Table (e.g., column C), write a running sum formula:
   ```excel
   =SUM($B$5:B5)/SUM($B$5:$B$19)
   ```
   *(Assuming cell B5 is the first product value, and B19 is the total row).*
4. Format the cumulative column as a percentage.
5. Highlight cells that are $\le 80\%$ (representing the top products).

---

## 5. What-If Scenario Modeler

To implement interactive forecasting scenarios in Excel:
1. Create four input cells for parameters:
   - `Growth_Slicer`: Cell `I2` (e.g., input `10%` to simulate growth).
   - `Discount_Modifier`: Cell `I3` (e.g., input `-5%` to simulate discount reductions).
2. Create dynamic metrics that adapt to these inputs:
   - **Simulated Revenue**:
     ```excel
     =SUMIFS(fact_sales[Revenue], fact_sales[OrderDate], ">=2026-01-01") * (1 + I2) * (1 + I3)
     ```
   - **Simulated Profit**:
     ```excel
     =Simulated_Revenue - (SUMIFS(fact_sales[Cost], fact_sales[OrderDate], ">=2026-01-01") * (1 + I2))
     ```
   - **Simulated Margin %**:
     ```excel
     =Simulated_Profit / Simulated_Revenue
     ```

---

## 6. Predictive Analytics (Excel FORECAST.ETS)

Excel's AAA version of Exponential Smoothing (ETS) handles seasonality and trends.

### Month-over-Month Revenue Chart Data
Generate a clean historical table of Year-Month (dates formatted as `YYYY-MM-01` or serial numbers of the first of the month) and Revenue:
- Month: `2025-01-01`, `2025-02-01` ... `2026-06-01`.
- Historical Revenue: `=SUMIFS(fact_sales[Revenue], fact_sales[OrderDate], ">="&MonthCell, fact_sales[OrderDate], "<="&EOMONTH(MonthCell, 0))`

### 3-Month Forecast Formula
To predict the next month (e.g. `2026-07-01` in cell `A20`):
```excel
=FORECAST.ETS(A20, $B$2:$B$19, $A$2:$A$19, 12, 1)
```
- `$B$2:$B$19`: Range of historical revenue values.
- `$A$2:$A$19`: Range of historical month dates.
- `12`: Seasonal interval (annual monthly cycle).
- `1`: Fill missing values.

### Forecast Confidence Intervals
To find the Upper and Lower bands (for shaded visual borders in your line charts):
- **Lower Bound** (`A20`):
  ```excel
  =FORECAST.ETS(A20, $B$2:$B$19, $A$2:$A$19, 12, 1) - FORECAST.ETS.CONFINT(A20, $B$2:$B$19, $A$2:$A$19, 0.95, 12, 1)
  ```
- **Upper Bound** (`A20`):
  ```excel
  =FORECAST.ETS(A20, $B$2:$B$19, $A$2:$A$19, 12, 1) + FORECAST.ETS.CONFINT(A20, $B$2:$B$19, $A$2:$A$19, 0.95, 12, 1)
  ```
