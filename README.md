# Intelligent Sales Performance & Predictive Analytics Dashboard

An enterprise-grade Business Intelligence, Predictive Modeling, and Strategic Decision-Making dashboard for multi-region, omnichannel retail organizations. This project acts as a complete portfolio showcase combining data engineering, advanced metrics calculation, statistical forecasting, and high-fidelity interactive data visualization.

---

## 🌟 Project Overview

This repository provides a complete blueprint for an **Executive Sales Control Center** that goes beyond basic reporting to deliver predictive intelligence, opportunity detection, and CRM-focused recommendations. 

The dashboard enables management to:
1. **Track Sales Operations**: Monitor revenue, profit margins, targets, and sales health.
2. **Drill Down Geographically**: Inspect performance from macro-regions to specific states and cities.
3. **Analyze Customer Recency & Churn**: Automatically flag customer accounts at risk.
4. **Leverage AI Insights & Opportunities**: Automatically identify sales hotspots, underperforming channels, and top sales talent.
5. **Simulate Scenarios**: Conduct "What-If" analysis on volume, discount, and price adjustments.
6. **Project Long-Term Sales**: View 12-month projections with 95% confidence intervals utilizing the best ML models.

---

## 📂 Repository Directory

| File Name | Description |
| :--- | :--- |
| 🖥️ **[index.html](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/index.html)** | Interactive web prototype structure. Glassmorphic card design, grid views, and tab panels. |
| 🎨 **[styles.css](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/styles.css)** | Dashboard styles sheet. Theme controls, responsive grid breaklines, and hover styles. |
| ⚙️ **[app.js](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/app.js)** | UI logic manager. Connects slicers, What-If ranges, and handles Chart.js setups. |
| 📊 **[data.js](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/data.js)** | Pre-compiled JSON data exported as a local variable for local offline capability. |
| 🐍 **[generate_data.py](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/generate_data.py)** | Python script that generates the dataset and executes ML/ARIMA modeling. |
| 📐 **[dax_measures.md](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/dax_measures.md)** | Power BI calculations sheet. Calendars, Time Intelligence (YTD, YoY), Pareto, CLV, and Health Scores. |
| 📈 **[excel_formulas.md](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/excel_formulas.md)** | Microsoft Excel formula sheet. Dynamic arrays, XLOOKUPs, recency rules, and `FORECAST.ETS` structures. |
| 📝 **[implementation_guide.md](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/implementation_guide.md)** | Step-by-step tutorial on data ingestion, schema setup, visual properties, and slicers. |
| 💡 **[business_recommendations.md](file:///e:/Internship%20Projects/PowerBI_Excel_Sales_Dashboard/business_recommendations.md)** | BI Strategy Report presenting regional, product, channel, and retention growth actions. |
| 📁 **CSV Datasets** | Relational data files (`fact_sales.csv`, `dim_products.csv`, `dim_customers.csv`, `dim_salespersons.csv`). |

---

## 📊 Relational Data Model (Star Schema)

The data structure represents a classic warehousing model designed for optimal BI performance.

```
       +-----------------------+              +------------------------+
       |     dim_customers     |              |      dim_products      |
       +-----------------------+              +------------------------+
       | CustomerID (PK)       |              | ProductID (PK)         |
       | CustomerName          |              | ProductName            |
       | Segment               |              | Category               |
       | SignupDate            |              | Subcategory            |
       +-----------+-----------+              | Brand                  |
                   |                          +-----------+------------+
                   | 1                                    | 1
                   |                                      |
                   | *                                    | *
             +-----+--------------------------------------+-----+
             |                      fact_sales                  |
             +--------------------------------------------------+
             | TransactionID (PK)    Region                     |
             | OrderDate (FK)        State                      |
             | CustomerID (FK)       City                       |
             | ProductID (FK)        SalesChannel               |
             | SalespersonID (FK)    QuantitySold               |
             | UnitPrice             Revenue                    |
             | Discount              Cost                       |
             | Profit                TargetSales                |
             +-----+--------------------------------------+-----+
                   | *                                    | *
                   |                                      |
                   | 1                                    | 1
       +-----------+-----------+              +-----------+------------+
       |    dim_salespersons   |              |      dim_calendar      |
       +-----------------------+              +------------------------+
       | SalespersonID (PK)    |              | Date (PK)              |
       | SalespersonName       |              | Year, MonthNum, Quarter|
       | Region                |              | YearMonth, MonthShort  |
       | MonthlyTarget         |              | IsWeekend              |
       +-----------------------+              +------------------------+
```

---

## 🤖 Forecasting & ML Methodology

The Python engine (`generate_data.py`) automatically trains, evaluates, and selects from five forecasting models:
1. **Linear Regression**: Estimates overall growth trend parameters.
2. **Decision Tree Regressor**: Captures non-linear breakpoints in transaction volume.
3. **Random Forest Regressor**: Ensembles multiple decision trees to smooth forecasting variances.
4. **XGBoost Regressor**: Implements gradient boosting to optimize residuals.
5. **ARIMA (AutoRegressive Integrated Moving Average)**: Captures time-series autocorrelation and monthly seasonality.

### Model Evaluation:
Models are tested using a time-series split on the final 3 months of historical data. The script computes:
* **RMSE** (Root Mean Squared Error)
* **MAE** (Mean Absolute Error)
* **R²** (Coefficient of Determination)

The best model is selected automatically and used to forecast the next 12 months of revenue.

---

## 🚀 Setup & Execution Instructions

### 1. (Optional) Run the Data Generator
To re-generate datasets and refresh ML forecasting results:
1. Ensure Python 3 is installed.
2. Run the script:
   ```bash
   python generate_data.py
   ```
   *The script will automatically check and install pandas, numpy, scikit-learn, statsmodels, and xgboost, and output the refreshed CSV/JSON datasets.*

### 2. View the Interactive Dashboard Mockup
1. Double-click `index.html` in your file browser.
2. Switch tabs, slide What-If variables, filter slicers, and toggle themes (Light/Dark) directly in your browser.

### 3. Build in Power BI Desktop
1. Load the four CSV files (`fact_sales.csv`, `dim_products.csv`, `dim_customers.csv`, `dim_salespersons.csv`) into Power BI.
2. Connect relationships in Model View as shown in `dax_measures.md`.
3. Create a Calendar table using the DAX script provided.
4. Paste the DAX measures from `dax_measures.md` to build KPI metrics and Pareto charts.

### 4. Build in Microsoft Excel
1. Import CSV files into Excel Power Pivot (Data ₹\rightarrow₹ Get Data ₹\rightarrow₹ Add to Data Model).
2. Wire relationships in Power Pivot Diagram View.
3. Apply standard formulas and pivot tables detailed in `excel_formulas.md`.
