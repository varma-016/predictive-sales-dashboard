# Step-by-Step Implementation Guide

This guide details the step-by-step process of building the Sales Performance Dashboard in **Power BI Desktop** and **Microsoft Excel** using the generated CSV datasets.

---

## Part 1: Power BI Desktop Implementation

### Step 1: Data Import & Data Types
1. Launch **Power BI Desktop**.
2. Go to **Home** ₹\rightarrow₹ **Get Data** ₹\rightarrow₹ **Text/CSV**.
3. Select and load the following CSV files from `e:/Internship Projects/PowerBI_Excel_Sales_Dashboard`:
   - `dim_products.csv`
   - `dim_customers.csv`
   - `dim_salespersons.csv`
   - `fact_sales.csv`
4. Click **Transform Data** to open the Power Query Editor:
   - Ensure `OrderDate` in `fact_sales` is set to **Date** type.
   - Ensure `SignupDate` in `dim_customers` is set to **Date** type.
   - Verify numeric columns (`Revenue`, `Cost`, `Profit`, `UnitPrice`, `QuantitySold`, `Discount`, `TargetSales`) are decimals or integers.
5. Click **Close & Apply**.

### Step 2: Establish Table Relationships (Star Schema)
1. Go to the **Model View** (left-hand sidebar, third icon).
2. Arrange the tables with the `fact_sales` table in the center and the dimensions surrounding it.
3. Drag and drop to create the following active, 1-to-many (`1:*`) relationships (Single direction):
   - `dim_products[ProductID]` ₹\rightarrow₹ `fact_sales[ProductID]`
   - `dim_customers[CustomerID]` ₹\rightarrow₹ `fact_sales[CustomerID]`
   - `dim_salespersons[SalespersonID]` ₹\rightarrow₹ `fact_sales[SalespersonID]`
4. Create the Calendar table:
   - Go to **Table Tools** ₹\rightarrow₹ **New Table** and paste the calendar code from [dax_measures.md](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/dax_measures.md).
   - In Model View, drag `Dim_Calendar[Date]` ₹\rightarrow₹ `fact_sales[OrderDate]`.

### Step 3: Implement DAX Measures
1. Go to the **Report View** (first icon).
2. Create an empty table for measures: **Home** ₹\rightarrow₹ **Enter Data** ₹\rightarrow₹ Name it `_Measures` ₹\rightarrow₹ Load.
3. Create new measures by right-clicking `_Measures` ₹\rightarrow₹ **New Measure**:
   - Add all measures defined in the [DAX Guide](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/dax_measures.md) (Total Revenue, Profit, Margin, Sales Health Score, Pareto, Dynamic Rank, and Scenario variables).
4. Hide the dummy column in `_Measures` so the table icon changes to a calculator.

### Step 4: UI Design & Canvas Layout (Light & Dark Theme)
To build a glassmorphism look, use the following layout settings:
- **Wallpaper Background**: Solid dark grey (HEX `#0F172A`) or light grey (HEX `#F8FAFC`).
- **Cards & Visual Containers**:
  - Fill: HEX `#1E293B` (Dark Mode) or HEX `#FFFFFF` (Light Mode) with transparency set to **45%**.
  - Visual Border: On, color: HEX `#334155` (Dark) or `#E2E8F0` (Light), rounded corners: **12px**.
  - Shadow: On, color: Black, opacity: **10%**, size: **5px**.

### Step 5: Constructing Page Views
1. **Executive Summary Page**:
   - Use **Card (New)** or **Multi-row Card** to group KPIs (Revenue, Profit, Margins, Orders, and Sales Health Score).
   - Insert a **Gauge Chart** for Target Achievement (Actual vs. Target Sales).
   - Add **Line and Clustered Column Chart** showing Monthly Revenue vs. Targets.
2. **Sales Analytics Page**:
   - Add a **Matrix Visual** for State/City sales with Drill-down enabled.
   - Insert a **Bar Chart** for Category revenue.
   - Add a **Treemap** for Sales Channel share.
3. **Predictive Analytics Page**:
   - Insert a **Line Chart** with Monthly Date on the X-axis.
   - Put actual historical revenue and predicted values (with confidence intervals) on the Y-axis.
4. **What-If Scenario Page**:
   - Use the **What-If Parameter** sliders for Growth and Discount.
   - Create KPI cards for *Simulated Revenue*, *Simulated Profit*, and *Simulated Margin %*.

---

## Part 2: Microsoft Excel Implementation

### Step 1: Load Data to Data Model
1. Open a new Excel workbook.
2. Go to **Data** ₹\rightarrow₹ **Get Data** ₹\rightarrow₹ **From File** ₹\rightarrow₹ **From Text/CSV**.
3. Load `fact_sales.csv`, `dim_products.csv`, `dim_customers.csv`, and `dim_salespersons.csv`.
4. Click **Load To...** and check the box **Add this data to the Data Model**. Select **Only Create Connection**.

### Step 2: Configure Power Pivot Relationships
1. Go to the **Power Pivot** tab ₹\rightarrow₹ click **Manage**.
2. In the Power Pivot window, switch to **Diagram View** (Home ₹\rightarrow₹ Diagram View).
3. Connect the keys:
   - Drag `ProductID` from `dim_products` to `fact_sales`.
   - Drag `CustomerID` from `dim_customers` to `fact_sales`.
   - Drag `SalespersonID` from `dim_salespersons` to `fact_sales`.
4. Close the Power Pivot window.

### Step 3: Set Up Pivot Tables & Pivot Charts
1. Select a blank cell on a new sheet named `Dashboard_Backend`.
2. Go to **Insert** ₹\rightarrow₹ **PivotTable** ₹\rightarrow₹ Check **Use this workbook's Data Model** ₹\rightarrow₹ OK.
3. Create the backend pivots:
   - **Trend**: Rows = `fact_sales[OrderDate]` (grouped by Month), Values = Sum of `Revenue`.
   - **Region**: Rows = `fact_sales[Region]`, Values = Sum of `Revenue` and Sum of `Profit`.
   - **Product Categories**: Rows = `dim_products[Category]`, Values = Sum of `Revenue` (sorted Descending).
   - **Salesperson Performance**: Rows = `dim_salespersons[SalespersonName]`, Values = Sum of `Revenue`.

### Step 4: UI Assembly & Slicers
1. Create a sheet named `Dashboard`.
2. Turn off Gridlines: **View** ₹\rightarrow₹ uncheck **Gridlines**.
3. Create container boxes by inserting **Rounded Rectangles** (Format ₹\rightarrow₹ Shape Fill = HEX `#F1F5F9` for Light, or `#1E293B` for Dark; transparency = **30%**).
4. Insert Pivot Charts on top of these containers.
5. Add Slicers: Select any Pivot Chart ₹\rightarrow₹ **PivotChart Analyze** ₹\rightarrow₹ **Insert Slicer** ₹\rightarrow₹ select `Region`, `Category`, `SalesChannel`, and `SalespersonName`.
6. Connect Slicers to all backend pivots: Right-click Slicer ₹\rightarrow₹ **Report Connections** ₹\rightarrow₹ check all Pivot Tables.
