# Power BI Data Model & DAX Measures Guide

This guide contains the blueprint for building the **Sales Performance Dashboard** in Power BI. It includes the star schema data model design, table relationships, calendar generation scripts, and enterprise-grade DAX measures.

---

## 1. Data Model & Relationships (Star Schema)

A robust Star Schema ensures optimal performance in Power BI by separating transaction data (fact table) from descriptive entities (dimension tables).

```mermaid
erDiagram
    fact_sales }|--|| dim_products : "ProductID (1:Many)"
    fact_sales }|--|| dim_customers : "CustomerID (1:Many)"
    fact_sales }|--|| dim_salespersons : "SalespersonID (1:Many)"
    fact_sales }|--|| dim_calendar : "OrderDate -> Date (1:Many)"
```

### Table Relationships Configuration:
1. **Products Dimension to Sales Fact**: 
   - Primary Key: `dim_products[ProductID]` $\rightarrow$ Foreign Key: `fact_sales[ProductID]`
   - Cardinality: **One-to-Many (1:*)**
   - Cross filter direction: **Single** (Products filters Sales)
2. **Customers Dimension to Sales Fact**:
   - Primary Key: `dim_customers[CustomerID]` $\rightarrow$ Foreign Key: `fact_sales[CustomerID]`
   - Cardinality: **One-to-Many (1:*)**
   - Cross filter direction: **Single** (Customers filters Sales)
3. **Salespersons Dimension to Sales Fact**:
   - Primary Key: `dim_salespersons[SalespersonID]` $\rightarrow$ Foreign Key: `fact_sales[SalespersonID]`
   - Cardinality: **One-to-Many (1:*)**
   - Cross filter direction: **Single** (Salespersons filters Sales)
4. **Calendar Dimension to Sales Fact**:
   - Primary Key: `dim_calendar[Date]` $\rightarrow$ Foreign Key: `fact_sales[OrderDate]`
   - Cardinality: **One-to-Many (1:*)**
   - Cross filter direction: **Single** (Calendar filters Sales)

---

## 2. Dynamic Calendar Table Creation

In Power BI, navigate to the **Modeling** tab, select **New Table**, and enter the following DAX formula to generate a dynamic, continuous date dimension:

```dax
Dim_Calendar = 
VAR MinDate = MIN(fact_sales[OrderDate])
VAR MaxDate = MAX(fact_sales[OrderDate])
RETURN
ADDCOLUMNS (
    CALENDAR (MinDate, MaxDate),
    "Year", YEAR ( [Date] ),
    "Quarter", "Q" & FORMAT ( [Date], "Q" ),
    "QuarterNum", FORMAT ( [Date], "Q" ),
    "MonthNum", MONTH ( [Date] ),
    "MonthName", FORMAT ( [Date], "MMMM" ),
    "MonthShort", FORMAT ( [Date], "MMM" ),
    "YearMonth", FORMAT ( [Date], "YYYY-MM" ),
    "YearMonthNum", YEAR ( [Date] ) * 100 + MONTH ( [Date] ),
    "DayOfWeek", FORMAT ( [Date], "dddd" ),
    "DayOfWeekNum", WEEKDAY ( [Date], 2 ), -- Monday starts at 1
    "IsWeekend", IF ( WEEKDAY ( [Date], 2 ) >= 6, "Weekend", "Weekday" )
)
```
> [!TIP]
> Ensure you mark this table as a **Date Table** in Power BI (Right-click `Dim_Calendar` in the fields pane $\rightarrow$ *Mark as date table* $\rightarrow$ select `Date` column).

---

## 3. Core KPI DAX Measures

Create a dedicated empty table named `_Measures` to store all calculations for organizational neatness.

### Total Revenue
$$Total\ Revenue = \sum (Quantity \times Price \times (1 - Discount))$$
```dax
Total Revenue = SUM(fact_sales[Revenue])
```

### Total Cost
```dax
Total Cost = SUM(fact_sales[Cost])
```

### Total Profit
```dax
Total Profit = SUM(fact_sales[Profit])
```

### Total Orders
```dax
Total Orders = DISTINCTCOUNT(fact_sales[TransactionID])
```

### Average Order Value (AOV)
```dax
Average Order Value = DIVIDE([Total Revenue], [Total Orders], 0)
```

### Profit Margin %
```dax
Profit Margin % = DIVIDE([Total Profit], [Total Revenue], 0)
```

### Target Sales
```dax
Target Sales = SUM(fact_sales[TargetSales])
```

### Sales Target Achievement %
```dax
Target Achievement % = DIVIDE([Total Revenue], [Target Sales], 0)
```

### Achievement Status Gauge
```dax
Target Achievement Status = 
VAR Achievement = [Target Achievement %]
RETURN
    SWITCH(
        TRUE(),
        Achievement >= 1.05, "Excellent",
        Achievement >= 0.95, "Good",
        Achievement >= 0.85, "Average",
        "Needs Attention"
    )
```

---

## 4. Advanced Analytics & Opportunity Logic

### Dynamic KPI Growth Indicators
Provides visual signals for dashboard card headers (e.g., Green ↑ for growth, Red ↓ for decline).

#### Revenue Last Year (YoY Compare)
```dax
Revenue LY = CALCULATE([Total Revenue], SAMEPERIODLASTYEAR(Dim_Calendar[Date]))
```

#### Revenue Growth YoY %
```dax
Revenue Growth YoY % = DIVIDE([Total Revenue] - [Revenue LY], [Revenue LY], 0)
```

#### Smart KPI Status Indicator
```dax
Revenue Growth Status KPI = 
VAR Growth = [Revenue Growth YoY %]
RETURN
    IF(
        ISBLANK(Growth),
        "No Data",
        IF(Growth > 0, "🟢 ↑ " & FORMAT(Growth, "+0.0%"), "🔴 ↓ " & FORMAT(Growth, "0.0%"))
    )
```

### Sales Health Score (0–100)
A holistic multi-metric health score normalized to evaluate organizational execution.
- **Revenue Target Achievement**: Weight 40% (Exceeded Target = 100%)
- **Profit Margin**: Weight 30% (Normalized relative to a 50% ideal ceiling)
- **Customer Retention**: Weight 20% (Active Customers / Total Customers)
- **Monthly Revenue Growth**: Weight 10% (Normalized relative to a 5% monthly rate)

```dax
Customer Retention Rate = 
VAR TotalCust = DISTINCTCOUNT(dim_customers[CustomerID])
VAR ActiveCust = CALCULATE(
    DISTINCTCOUNT(fact_sales[CustomerID]),
    FILTER(
        fact_sales,
        fact_sales[OrderDate] >= MAX(fact_sales[OrderDate]) - 90
    )
)
RETURN DIVIDE(ActiveCust, TotalCust, 0)
```

```dax
Sales Health Score = 
VAR AchievementScore = MIN(1.0, [Target Achievement %])
VAR MarginScore = MIN(1.0, DIVIDE([Profit Margin %], 0.50, 0))
VAR RetentionScore = [Customer Retention Rate]
VAR GrowthScore = MIN(1.0, DIVIDE([Revenue Growth YoY %], 0.15, 0)) -- Normalized to 15% annual target
RETURN
    ROUND(
        ( (AchievementScore * 0.40) + (MarginScore * 0.30) + (RetentionScore * 0.20) + (GrowthScore * 0.10) ) * 100,
        0
    )
```

---

## 5. Customer Intelligence & Churn Risk

### Customer Lifetime Value (CLV)
Calculated based on actual historical purchases per customer:
```dax
Customer CLV = 
AVERAGEX(
    VALUES(dim_customers[CustomerID]),
    [Total Revenue]
)
```

### Customer Churn Risk Segmentation
Categorizes customers into Churn Risk brackets based on their recency of purchase.
- **Active**: Last purchase $\le$ 60 days.
- **Medium Risk**: Last purchase between 61 and 90 days.
- **High Risk**: Last purchase $>$ 90 days.

To implement this as a dynamic visual axis, create a calculated column in the `dim_customers` table:
```dax
Days Since Last Purchase = 
VAR MaxDate = CALCULATE(MAX(fact_sales[OrderDate]), ALL(fact_sales))
VAR LastPurchase = CALCULATE(
    MAX(fact_sales[OrderDate]),
    fact_sales[CustomerID] = dim_customers[CustomerID]
)
RETURN DATEDIFF(LastPurchase, MaxDate, DAY)
```

```dax
Customer Churn Risk = 
SWITCH(
    TRUE(),
    ISBLANK(dim_customers[Days Since Last Purchase]), "High Churn Risk",
    dim_customers[Days Since Last Purchase] > 90, "High Churn Risk",
    dim_customers[Days Since Last Purchase] > 60, "Medium Churn Risk",
    "Active (Low Churn Risk)"
)
```

---

## 6. Pareto Analysis (80/20 Rule)

Identify the vital top 20% of products that generate 80% of sales.

### Pareto Running Total Revenue
```dax
Pareto Product Cumulative Revenue = 
VAR CurrentProductRevenue = [Total Revenue]
RETURN
    CALCULATE(
        [Total Revenue],
        FILTER(
            ALLSELECTED(dim_products),
            [Total Revenue] >= CurrentProductRevenue
        )
    )
```

### Pareto Product Cumulative %
```dax
Pareto Cumulative % = 
DIVIDE(
    [Pareto Product Cumulative Revenue],
    CALCULATE([Total Revenue], ALLSELECTED(dim_products)),
    0
)
```

---

## 7. Dynamic Ranking System

Creates rank positions that adjust dynamically according to user filters.

### Product Dynamic Rank
```dax
Product Rank = 
IF(
    ISBLANK([Total Revenue]),
    BLANK(),
    RANKX(ALLSELECTED(dim_products), [Total Revenue], , DESC, Skip)
)
```

### Salesperson Dynamic Rank
```dax
Salesperson Rank = 
IF(
    ISBLANK([Total Revenue]),
    BLANK(),
    RANKX(ALLSELECTED(dim_salespersons), [Total Revenue], , DESC, Skip)
)
```

---

## 8. What-If Scenario Analysis

To enable What-If analysis, first create a What-If numeric parameter in Power BI Desktop (**Modeling** $\rightarrow$ **New Parameter** $\rightarrow$ **Numeric Range**) for each factor. This generates a table and a measure for the slicer selection.

### Parameter Measures
1. **Sales Growth Parameter**: `Growth Factor = SELECTEDVALUE('Growth Slicer'[Growth Slicer], 0)` (Range: -0.20 to 0.50, step 0.05)
2. **Discount Parameter**: `Discount Modifier = SELECTEDVALUE('Discount Slicer'[Discount Slicer], 0)` (Range: -0.10 to 0.20, step 0.02)

### Scenario Recalculations
Using these parameters, create dynamic simulated KPIs:

#### Scenario Simulated Revenue
```dax
Scenario Revenue = 
SUMX(
    fact_sales,
    VAR OriginalUnitPrice = RELATED(dim_products[UnitPrice])
    VAR OriginalDiscount = fact_sales[Discount]
    VAR Qty = fact_sales[QuantitySold]
    VAR NewDiscount = MIN(0.50, OriginalDiscount + [Discount Modifier])
    VAR NewRevenue = Qty * OriginalUnitPrice * (1 - NewDiscount) * (1 + [Growth Factor])
    RETURN NewRevenue
)
```

#### Scenario Simulated Profit
```dax
Scenario Profit = 
VAR SimulatedRevenue = [Scenario Revenue]
VAR TotalCost = SUM(fact_sales[Cost]) * (1 + [Growth Factor]) -- Cost scales with quantity/growth
RETURN SimulatedRevenue - TotalCost
```

#### Scenario Simulated Margin %
```dax
Scenario Margin % = DIVIDE([Scenario Profit], [Scenario Revenue], 0)
```
