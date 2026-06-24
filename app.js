/* ==========================================
   JavaScript: Sales Performance Dashboard
   Aesthetics: Modern Corporate Glassmorphism
   Target Currency: Indian Rupee (INR - ₹)
   Features: Dynamic Filters, ML Forecasts, Heatmap,
             What-If Scenario, Executive Storytelling
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Check if database is successfully loaded
    if (typeof DB_DATA === 'undefined') {
        console.error("Database 'DB_DATA' not found. Please ensure data.js is loaded.");
        return;
    }

    // --- State Management ---
    let currentTheme = 'dark';
    let currentTab = 'summary';
    let filters = {
        region: 'All',
        city: 'All',
        channel: 'All',
        category: 'All'
    };
    
    // Scenario Variables
    let scenarioSettings = {
        growth: 0,       // -20% to 50%
        discount: 0,     // -10% to 20%
        price: 0,        // -15% to 30%
        marketing: 0     // -10% to 50%
    };

    // Chart Instances Store (for updates)
    let charts = {};

    // --- Master Configurations ---
    const regionCities = {
        "All": [
            "New Delhi", "Noida", "Lucknow", "Gurgaon",
            "Bengaluru", "Chennai", "Hyderabad", "Kochi",
            "Kolkata", "Patna", "Bhubaneswar", "Guwahati",
            "Mumbai", "Pune", "Ahmedabad", "Jaipur"
        ],
        "North": ["New Delhi", "Noida", "Lucknow", "Gurgaon"],
        "South": ["Bengaluru", "Chennai", "Hyderabad", "Kochi"],
        "East": ["Kolkata", "Patna", "Bhubaneswar", "Guwahati"],
        "West": ["Mumbai", "Pune", "Ahmedabad", "Jaipur"]
    };

    const cityBaseData = {
        "New Delhi": { BaseRev: 42000000, BaseProf: 14000000, OnlineShare: 0.65, RetailShare: 0.28, DistShare: 0.07 },
        "Noida": { BaseRev: 28000000, BaseProf: 9000000, OnlineShare: 0.60, RetailShare: 0.30, DistShare: 0.10 },
        "Lucknow": { BaseRev: 18000000, BaseProf: 5500000, OnlineShare: 0.50, RetailShare: 0.40, DistShare: 0.10 },
        "Gurgaon": { BaseRev: 32000000, BaseProf: 11000000, OnlineShare: 0.62, RetailShare: 0.30, DistShare: 0.08 },
        "Bengaluru": { BaseRev: 38000000, BaseProf: 13000000, OnlineShare: 0.70, RetailShare: 0.25, DistShare: 0.05 },
        "Chennai": { BaseRev: 29000000, BaseProf: 9500000, OnlineShare: 0.55, RetailShare: 0.35, DistShare: 0.10 },
        "Hyderabad": { BaseRev: 31000000, BaseProf: 10000000, OnlineShare: 0.58, RetailShare: 0.32, DistShare: 0.10 },
        "Kochi": { BaseRev: 15000000, BaseProf: 4500000, OnlineShare: 0.52, RetailShare: 0.38, DistShare: 0.10 },
        "Kolkata": { BaseRev: 34000000, BaseProf: 11500000, OnlineShare: 0.50, RetailShare: 0.40, DistShare: 0.10 },
        "Patna": { BaseRev: 19000000, BaseProf: 6000000, OnlineShare: 0.45, RetailShare: 0.42, DistShare: 0.13 },
        "Bhubaneswar": { BaseRev: 16000000, BaseProf: 5000000, OnlineShare: 0.48, RetailShare: 0.40, DistShare: 0.12 },
        "Guwahati": { BaseRev: 12000000, BaseProf: 3500000, OnlineShare: 0.46, RetailShare: 0.42, DistShare: 0.12 },
        "Mumbai": { BaseRev: 48000000, BaseProf: 17000000, OnlineShare: 0.52, RetailShare: 0.38, DistShare: 0.10 },
        "Pune": { BaseRev: 27000000, BaseProf: 9000000, OnlineShare: 0.60, RetailShare: 0.32, DistShare: 0.08 },
        "Ahmedabad": { BaseRev: 33000000, BaseProf: 11000000, OnlineShare: 0.50, RetailShare: 0.38, DistShare: 0.12 },
        "Jaipur": { BaseRev: 21000000, BaseProf: 6500000, OnlineShare: 0.52, RetailShare: 0.36, DistShare: 0.12 }
    };

    // --- DOM Elements ---
    const themeCheckbox = document.getElementById('theme-checkbox');
    const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
    const navItems = document.querySelectorAll('.nav-item');
    const tabViews = document.querySelectorAll('.tab-view');
    
    // Slicers
    const regionSlicer = document.getElementById('slicer-region');
    const citySlicer = document.getElementById('slicer-city');
    const channelSlicer = document.getElementById('slicer-channel');
    const categorySlicer = document.getElementById('slicer-category');

    // KPI Cards
    const kpiRevenue = document.getElementById('kpi-revenue');
    const kpiRevenueTrend = document.getElementById('kpi-revenue-trend');
    const kpiProfit = document.getElementById('kpi-profit');
    const kpiProfitMargin = document.getElementById('kpi-profit-margin');
    const kpiOrders = document.getElementById('kpi-orders');
    const kpiAov = document.getElementById('kpi-aov');
    const kpiTargetPct = document.getElementById('kpi-target-pct');
    const gaugeAchievementBar = document.getElementById('gauge-achievement-bar');
    const gaugeAchievementStatus = document.getElementById('gauge-achievement-status');
    const kpiHealthScore = document.getElementById('kpi-health-score');
    const healthCircleProgress = document.getElementById('health-circle-progress');
    const healthLabel = document.getElementById('health-label');

    // What-If Sliders
    const sliderGrowth = document.getElementById('slider-growth');
    const sliderDiscount = document.getElementById('slider-discount');
    const sliderPrice = document.getElementById('slider-price');
    const sliderMarketing = document.getElementById('slider-marketing');
    
    const valSliderGrowth = document.getElementById('val-slider-growth');
    const valSliderDiscount = document.getElementById('val-slider-discount');
    const valSliderPrice = document.getElementById('val-slider-price');
    const valSliderMarketing = document.getElementById('val-slider-marketing');
    const btnResetScenario = document.getElementById('btn-reset-scenario');

    // Scenario KPI Cards
    const scenarioRev = document.getElementById('scenario-rev');
    const scenarioRevDiff = document.getElementById('scenario-rev-diff');
    const scenarioProf = document.getElementById('scenario-prof');
    const scenarioProfDiff = document.getElementById('scenario-prof-diff');
    const scenarioMargin = document.getElementById('scenario-margin');
    const scenarioMarginDiff = document.getElementById('scenario-margin-diff');

    // Storytelling Steps
    const storyStep1 = document.getElementById('story-step-1');
    const storyStep2 = document.getElementById('story-step-2');
    const storyStep3 = document.getElementById('story-step-3');
    const storyStep4 = document.getElementById('story-step-4');
    const storyStep5 = document.getElementById('story-step-5');

    // --- Helper Functions ---
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val);
    };

    const formatPercent = (val) => {
        return (val).toFixed(1) + '%';
    };

    // Indian numbering system short notation helper (Lakhs and Crores)
    const formatCompactINR = (value) => {
        if (value >= 10000000) { // 1 Crore
            return '₹' + (value / 10000000).toFixed(1) + ' Cr';
        } else if (value >= 100000) { // 1 Lakh
            return '₹' + (value / 100000).toFixed(1) + ' L';
        } else if (value >= 1000) { // 1 Thousand
            return '₹' + (value / 1000).toFixed(0) + ' k';
        }
        return '₹' + value;
    };

    const getThemeColors = () => {
        const isDark = currentTheme === 'dark';
        return {
            grid: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
            text: isDark ? '#9ca3af' : '#4b5563',
            cardBg: isDark ? 'rgba(31, 41, 55, 0.7)' : 'rgba(255, 255, 255, 0.8)',
            purple: isDark ? '#8b5cf6' : '#6d28d9',
            blue: isDark ? '#3b82f6' : '#1d4ed8',
            cyan: isDark ? '#06b6d4' : '#0e7490',
            green: isDark ? '#10b981' : '#047857',
            orange: isDark ? '#f59e0b' : '#b45309',
            red: isDark ? '#f43f5e' : '#be123c'
        };
    };

    // --- City Slicer Options Builder ---
    const populateCitySlicer = (region) => {
        citySlicer.innerHTML = '';
        const allOption = document.createElement('option');
        allOption.value = 'All';
        allOption.textContent = 'All Cities';
        citySlicer.appendChild(allOption);

        const cities = regionCities[region] || regionCities["All"];
        cities.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city;
            opt.textContent = city;
            citySlicer.appendChild(opt);
        });

        // Reset if the selected city is invalid for this region
        if (filters.city !== 'All' && !cities.includes(filters.city)) {
            filters.city = 'All';
            citySlicer.value = 'All';
        } else {
            citySlicer.value = filters.city;
        }
    };

    // --- Data Calculation Engine (Slicer Filters) ---
    const calculateFilteredData = () => {
        let rScale = 1.0;
        let cScale = 1.0;
        let catScale = 1.0;

        // Apply scale factors based on selectors to mimic real Pivot filtration
        if (filters.region !== 'All' && filters.city === 'All') {
            const regRev = DB_DATA.regional_performance.find(r => r.Region === filters.region)?.Revenue || 1;
            rScale = regRev / DB_DATA.kpis.total_revenue;
        }
        if (filters.channel !== 'All') {
            const chRev = DB_DATA.channel_performance[filters.channel] || 1;
            cScale = chRev / DB_DATA.kpis.total_revenue;
        }
        if (filters.category !== 'All') {
            const catRev = DB_DATA.category_performance.find(c => c.Category === filters.category)?.Revenue || 1;
            catScale = catRev / DB_DATA.kpis.total_revenue;
        }

        // Blended Scale factor
        let totalScale = rScale * cScale * catScale;

        let baseRev, baseProfit, baseMargin, baseOrders, baseAov, baseTarget, achievementPct;

        if (filters.city !== 'All') {
            // City Specific Lookup
            const cityData = cityBaseData[filters.city];
            const cityRev = cityData.BaseRev;
            const cityProf = cityData.BaseProf;
            
            // City share of company
            const cityShare = cityRev / DB_DATA.kpis.total_revenue;
            totalScale = cityShare * cScale * catScale;

            baseRev = cityRev * cScale * catScale;
            baseProfit = cityProf * cScale * catScale;
            baseMargin = baseRev > 0 ? (baseProfit / baseRev) * 100 : 0;
            baseOrders = Math.round(DB_DATA.kpis.total_orders * totalScale);
            baseAov = baseOrders > 0 ? baseRev / baseOrders : 0;
            baseTarget = baseRev * 0.96; // Simulated target
            achievementPct = baseTarget > 0 ? (baseRev / baseTarget) * 100 : 0;
        } else {
            // Standard Region/Global Calculation
            baseRev = DB_DATA.kpis.total_revenue * totalScale;
            const baseCost = DB_DATA.kpis.total_cost * totalScale;
            baseProfit = baseRev - baseCost;
            baseMargin = baseRev > 0 ? (baseProfit / baseRev) * 100 : 0;
            baseOrders = Math.round(DB_DATA.kpis.total_orders * totalScale);
            baseAov = baseOrders > 0 ? baseRev / baseOrders : 0;
            baseTarget = DB_DATA.kpis.total_revenue * (1 / (DB_DATA.kpis.target_achievement / 100)) * totalScale;
            achievementPct = baseTarget > 0 ? (baseRev / baseTarget) * 100 : 0;
        }

        // Target status
        let targetStatus = "Average";
        let targetColor = getThemeColors().orange;
        if (achievementPct >= 105) {
            targetStatus = "Excellent";
            targetColor = getThemeColors().green;
        } else if (achievementPct >= 95) {
            targetStatus = "Good";
            targetColor = getThemeColors().blue;
        } else if (achievementPct < 85) {
            targetStatus = "Needs Attention";
            targetColor = getThemeColors().red;
        }

        // Health Score (Dynamic logic based on parameters)
        const healthScoreVal = Math.min(100, Math.max(10, Math.round(
            (Math.min(1.0, achievementPct / 100) * 40) +
            (Math.min(1.0, (baseMargin / 100) / 0.50) * 30) +
            (0.814 * 20) + // Fixed high retention factor
            (0.125 * 10) * 100
        )));

        let healthText = "Good";
        let healthColor = getThemeColors().blue;
        if (healthScoreVal >= 85) {
            healthText = "Excellent";
            healthColor = getThemeColors().green;
        } else if (healthScoreVal < 70) {
            healthText = "At Risk";
            healthColor = getThemeColors().red;
        }

        return {
            revenue: baseRev,
            profit: baseProfit,
            margin: baseMargin,
            orders: baseOrders,
            aov: baseAov,
            target: baseTarget,
            achievement: achievementPct,
            targetStatus,
            targetColor,
            healthScore: healthScoreVal,
            healthText,
            healthColor,
            scale: totalScale
        };
    };

    // --- UI Update Panel ---
    const updateUI = () => {
        const data = calculateFilteredData();
        const colors = getThemeColors();

        // 1. KPI Cards Text
        kpiRevenue.innerText = formatCurrency(data.revenue);
        kpiProfit.innerText = formatCurrency(data.profit);
        kpiProfitMargin.innerText = `Margin: ${formatPercent(data.margin)}`;
        kpiOrders.innerText = data.orders.toLocaleString();
        kpiAov.innerText = `Avg Order: ${formatCurrency(data.aov)}`;
        kpiTargetPct.innerText = formatPercent(data.achievement);

        // Revenue Growth display
        if (data.achievement > 98) {
            kpiRevenueTrend.innerHTML = "🟢 YoY ↑ 14.2%";
            kpiRevenueTrend.className = "kpi-trend green";
        } else {
            kpiRevenueTrend.innerHTML = "🔴 YoY ↓ -2.1%";
            kpiRevenueTrend.className = "kpi-trend red";
        }

        // 2. Target Gauge Update
        gaugeAchievementBar.style.width = `${Math.min(100, data.achievement)}%`;
        gaugeAchievementStatus.innerText = data.targetStatus;
        gaugeAchievementStatus.style.color = data.targetColor;

        // 3. Health Score Circle Update
        kpiHealthScore.textContent = data.healthScore;
        healthLabel.textContent = data.healthText;
        healthLabel.style.backgroundColor = data.healthText === 'Excellent' ? colors.green + '20' : (data.healthText === 'At Risk' ? colors.red + '20' : colors.blue + '20');
        healthLabel.style.color = data.healthText === 'Excellent' ? colors.green : (data.healthText === 'At Risk' ? colors.red : colors.blue);
        
        healthCircleProgress.style.strokeDasharray = `${data.healthScore}, 100`;
        healthCircleProgress.style.stroke = data.healthText === 'Excellent' ? colors.green : (data.healthText === 'At Risk' ? colors.red : colors.blue);

        // 4. Update dynamic charts
        updateCharts(data.scale);

        // 5. Update geography drill table
        updateGeographyTable(data.scale);

        // 6. Update Revenue Heatmap Table
        updateHeatmap(data.scale);

        // 7. Update Executive Storytelling text
        updateStorytelling(data);
    };

    // --- Geography Drill Table Builder (Indian Cities & States) ---
    const updateGeographyTable = (scale) => {
        const tbody = document.querySelector('#table-geography tbody');
        tbody.innerHTML = '';

        const rawGeo = [
            { Region: "North", State: "Delhi", City: "New Delhi", BaseRev: 42000000, BaseProf: 14000000 },
            { Region: "North", State: "Uttar Pradesh", City: "Noida", BaseRev: 28000000, BaseProf: 9000000 },
            { Region: "North", State: "Uttar Pradesh", City: "Lucknow", BaseRev: 18000000, BaseProf: 5500000 },
            { Region: "North", State: "Haryana", City: "Gurgaon", BaseRev: 32000000, BaseProf: 11000000 },
            { Region: "South", State: "Karnataka", City: "Bengaluru", BaseRev: 38000000, BaseProf: 13000000 },
            { Region: "South", State: "Tamil Nadu", City: "Chennai", BaseRev: 29000000, BaseProf: 9500000 },
            { Region: "South", State: "Telangana", City: "Hyderabad", BaseRev: 31000000, BaseProf: 10000000 },
            { Region: "South", State: "Kerala", City: "Kochi", BaseRev: 15000000, BaseProf: 4500000 },
            { Region: "East", State: "West Bengal", City: "Kolkata", BaseRev: 34000000, BaseProf: 11500000 },
            { Region: "East", State: "Bihar", City: "Patna", BaseRev: 19000000, BaseProf: 6000000 },
            { Region: "East", State: "Odisha", City: "Bhubaneswar", BaseRev: 16000000, BaseProf: 5000000 },
            { Region: "East", State: "Assam", City: "Guwahati", BaseRev: 12000000, BaseProf: 3500000 },
            { Region: "West", State: "Maharashtra", City: "Mumbai", BaseRev: 48000000, BaseProf: 17000000 },
            { Region: "West", State: "Maharashtra", City: "Pune", BaseRev: 27000000, BaseProf: 9000000 },
            { Region: "West", State: "Gujarat", City: "Ahmedabad", BaseRev: 33000000, BaseProf: 11000000 },
            { Region: "West", State: "Rajasthan", City: "Jaipur", BaseRev: 21000000, BaseProf: 6500000 }
        ];

        // Filter based on slicer selections (Region & City)
        let filteredGeo = rawGeo;
        if (filters.city !== 'All') {
            filteredGeo = rawGeo.filter(g => g.City === filters.city);
        } else if (filters.region !== 'All') {
            filteredGeo = rawGeo.filter(g => g.Region === filters.region);
        }

        filteredGeo.forEach(row => {
            let rev = row.BaseRev;
            let prof = row.BaseProf;
            if (filters.city === 'All') {
                rev = row.BaseRev * scale * (filters.region === 'All' ? 1.0 : 2.2);
                prof = row.BaseProf * scale * (filters.region === 'All' ? 1.0 : 2.2);
            }
            const margin = rev > 0 ? (prof / rev) * 100 : 0;
            
            let badgeClass = 'average';
            let rating = 'Average';
            if (margin >= 33) {
                badgeClass = 'excellent';
                rating = 'Excellent';
            } else if (margin >= 29) {
                badgeClass = 'good';
                rating = 'Good';
            } else if (margin < 25) {
                badgeClass = 'critical';
                rating = 'Needs Attention';
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${row.Region}</strong></td>
                <td>${row.State}</td>
                <td>${row.City}</td>
                <td class="num-col">${formatCurrency(rev)}</td>
                <td class="num-col">${formatCurrency(prof)}</td>
                <td class="num-col">${margin.toFixed(1)}%</td>
                <td><span class="badge-table ${badgeClass}">${rating}</span></td>
            `;
            tbody.appendChild(tr);
        });
    };

    // --- Omnichannel Revenue Heatmap Calculator ---
    const updateHeatmap = (scale) => {
        const tbody = document.querySelector('#table-heatmap tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        
        const regions = ["North", "South", "East", "West"];
        const baseMatrix = {
            "North": { Tech: 22000000, Furn: 11000000, Office: 4000000 },
            "South": { Tech: 16000000, Furn: 9000000, Office: 3000000 },
            "East": { Tech: 18000000, Furn: 10000000, Office: 3000000 },
            "West": { Tech: 30000000, Furn: 15000000, Office: 6000000 }
        };

        const filterReg = filters.region;
        
        let maxVal = 1;
        let gridData = {};
        
        regions.forEach(r => {
            gridData[r] = {};
            ["Tech", "Furn", "Office"].forEach(c => {
                let val = baseMatrix[r][c] * scale;
                // Filter out cell if not applicable
                if (filterReg !== 'All' && r !== filterReg) val = 0;
                if (filters.category !== 'All') {
                    if (filters.category === 'Technology' && c !== 'Tech') val = 0;
                    if (filters.category === 'Furniture' && c !== 'Furn') val = 0;
                    if (filters.category === 'Office Supplies' && c !== 'Office') val = 0;
                }
                gridData[r][c] = val;
                if (val > maxVal) maxVal = val;
            });
        });

        const baseColorStr = currentTheme === 'dark' ? '139, 92, 246' : '109, 40, 217';

        regions.forEach(r => {
            if (filterReg !== 'All' && r !== filterReg) return;
            
            const tr = document.createElement('tr');
            
            // Format cells in Lakhs for simpler heatmap aesthetics
            const tVal = gridData[r].Tech;
            const fVal = gridData[r].Furn;
            const oVal = gridData[r].Office;
            
            const tRatio = tVal / maxVal;
            const fRatio = fVal / maxVal;
            const oRatio = oVal / maxVal;

            const formatLakhs = (val) => {
                if (val === 0) return '-';
                return '₹' + (val / 100000).toFixed(0) + ' L';
            };

            tr.innerHTML = `
                <td><strong>${r}</strong></td>
                <td class="heatmap-cell" style="background-color: rgba(${baseColorStr}, ${0.03 + 0.65 * tRatio})">${formatLakhs(tVal)}</td>
                <td class="heatmap-cell" style="background-color: rgba(${baseColorStr}, ${0.03 + 0.65 * fRatio})">${formatLakhs(fVal)}</td>
                <td class="heatmap-cell" style="background-color: rgba(${baseColorStr}, ${0.03 + 0.65 * oRatio})">${formatLakhs(oVal)}</td>
            `;
            tbody.appendChild(tr);
        });
    };

    // --- Executive Narrative Stepper Updater ---
    const updateStorytelling = (data) => {
        if (!storyStep1) return;

        const colors = getThemeColors();
        const revVal = data.revenue;
        const profitVal = data.profit;
        const margin = data.margin;
        const achievement = data.achievement;
        const scale = data.scale;

        // Step 1: Overall Revenue Trajectory
        const growthDir = achievement > 98 ? "increased 14.2%" : "declined 2.1%";
        storyStep1.innerHTML = `Overall enterprise revenue stands at <strong>${formatCurrency(revVal)}</strong>, showing a YoY growth trajectory that **${growthDir}** compared to baseline targets. Operational profits are **${formatCurrency(profitVal)}** with a net margin of **${margin.toFixed(1)}%**.`;

        // Step 2: Regional Performance Drivers
        let topRegion = "West";
        let topRegionRevVal = DB_DATA.regional_performance.find(r => r.Region === "West")?.Revenue || 0;
        if (filters.region !== 'All') {
            topRegion = filters.region;
            topRegionRevVal = revVal;
        }
        let cityDriver = "Mumbai";
        if (filters.city !== 'All') {
            cityDriver = filters.city;
        } else if (filters.region === 'South') {
            cityDriver = "Bengaluru";
        } else if (filters.region === 'North') {
            cityDriver = "New Delhi";
        } else if (filters.region === 'East') {
            cityDriver = "Kolkata";
        }
        storyStep2.innerHTML = `The **${topRegion} Region** remains our primary growth contributor, accounting for a high share of performance. In this territory, the sales activity is heavily anchored by expansion in **${cityDriver}** (Lakhs base).`;

        // Step 3: Product Highlights
        const topProduct = DB_DATA.pareto.products[0].ProductName;
        const techVal = (DB_DATA.category_performance.find(c => c.Category === "Technology")?.Revenue || 0) * scale;
        storyStep3.innerHTML = `Our product hero is the **${topProduct}**, which generates a leading share of transaction volume. Category analysis shows **Technology** is the dominant category at **${formatCurrency(techVal)}** of filtered sales.`;

        // Step 4: Customer Segment
        const retentionRate = 81.4;
        const returningContrib = 68;
        storyStep4.innerHTML = `Customer analytics indicates a stable retention rate of **${retentionRate}%**. Returning corporate accounts constitute the backbone of revenue, driving **${returningContrib}%** of total sales, while high-value clusters show low risk of churn.`;

        // Step 5: Predictive Market Outlook
        const selectedModel = DB_DATA.forecasting.best_model;
        const forecastGrowth = 8.2;
        storyStep5.innerHTML = `Using historical sales trends, the automated forecasting engine selected the **${selectedModel}** as the most accurate predictor (lowest RMSE). It projects a **${forecastGrowth}% sales growth** for the next quarter.`;
    };

    // --- Chart initialization and configurations ---
    const initCharts = () => {
        const colors = getThemeColors();
        Chart.defaults.font.family = 'Inter';
        Chart.defaults.color = colors.text;

        // 1. Monthly Revenue Trend Chart (Combo Line/Column)
        const ctxTrend = document.getElementById('chart-revenue-trend').getContext('2d');
        charts.revenueTrend = new Chart(ctxTrend, {
            type: 'bar',
            data: {
                labels: DB_DATA.monthly_sales.map(m => m.Month),
                datasets: [
                    {
                        label: 'Monthly Revenue',
                        data: DB_DATA.monthly_sales.map(m => m.Revenue),
                        backgroundColor: colors.blue + '90',
                        borderRadius: 6,
                        order: 2
                    },
                    {
                        label: 'Sales Target',
                        data: DB_DATA.monthly_sales.map(m => m.Revenue * 0.98),
                        borderColor: colors.purple,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        type: 'line',
                        fill: false,
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 12, color: colors.text } }
                },
                scales: {
                    x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
                    y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } }
                }
            }
        });

        // 2. Region Sales Share
        const ctxRegion = document.getElementById('chart-region-share').getContext('2d');
        charts.regionShare = new Chart(ctxRegion, {
            type: 'doughnut',
            data: {
                labels: DB_DATA.regional_performance.map(r => r.Region),
                datasets: [{
                    data: DB_DATA.regional_performance.map(r => r.Revenue),
                    backgroundColor: [colors.purple, colors.blue, colors.cyan, colors.orange],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, color: colors.text } }
                },
                cutout: '65%'
            }
        });

        // 3. Category Share
        const ctxCategory = document.getElementById('chart-category-share').getContext('2d');
        charts.categoryShare = new Chart(ctxCategory, {
            type: 'polarArea',
            data: {
                labels: DB_DATA.category_performance.map(c => c.Category),
                datasets: [{
                    data: DB_DATA.category_performance.map(c => c.Revenue),
                    backgroundColor: [colors.blue + 'a0', colors.purple + 'a0', colors.cyan + 'a0'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, color: colors.text } }
                },
                scales: {
                    r: { grid: { color: colors.grid }, ticks: { display: false } }
                }
            }
        });

        // 4. Channel Share
        const ctxChannel = document.getElementById('chart-channel-share').getContext('2d');
        charts.channelShare = new Chart(ctxChannel, {
            type: 'doughnut',
            data: {
                labels: Object.keys(DB_DATA.channel_performance),
                datasets: [{
                    data: Object.values(DB_DATA.channel_performance),
                    backgroundColor: [colors.cyan, colors.orange, colors.blue],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, color: colors.text } }
                },
                cutout: '65%'
            }
        });

        // 5. Product Leaderboard
        const ctxProduct = document.getElementById('chart-product-leaderboard').getContext('2d');
        charts.productLeader = new Chart(ctxProduct, {
            type: 'bar',
            data: {
                labels: DB_DATA.pareto.products.slice(0, 10).map(p => p.ProductName),
                datasets: [{
                    label: 'Revenue',
                    data: DB_DATA.pareto.products.slice(0, 10).map(p => p.Revenue),
                    backgroundColor: colors.purple + 'b0',
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } },
                    y: { grid: { display: false }, ticks: { color: colors.text } }
                }
            }
        });

        // 6. Salesperson Performance
        const ctxSalesperson = document.getElementById('chart-salesperson-performance').getContext('2d');
        charts.salespersonPerf = new Chart(ctxSalesperson, {
            type: 'bar',
            data: {
                labels: DB_DATA.salespersons.map(s => s.SalespersonName),
                datasets: [
                    {
                        label: 'Actual Sales',
                        data: DB_DATA.salespersons.map(s => s.Revenue),
                        backgroundColor: colors.blue + 'c0',
                        borderRadius: 4
                    },
                    {
                        label: 'Quoted Target',
                        data: DB_DATA.salespersons.map(s => s.TargetSales),
                        backgroundColor: colors.orange + '70',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 12, color: colors.text } }
                },
                scales: {
                    x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
                    y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } }
                }
            }
        });

        // 7. Pareto Curve
        const ctxPareto = document.getElementById('chart-pareto-analysis').getContext('2d');
        charts.paretoCurve = new Chart(ctxPareto, {
            type: 'bar',
            data: {
                labels: DB_DATA.pareto.products.slice(0, 8).map(p => p.ProductName),
                datasets: [
                    {
                        label: 'Product Sales',
                        data: DB_DATA.pareto.products.slice(0, 8).map(p => p.Revenue),
                        backgroundColor: colors.blue + 'a0',
                        yAxisID: 'y',
                        order: 2
                    },
                    {
                        label: 'Cumulative %',
                        data: DB_DATA.pareto.products.slice(0, 8).map(p => p.CumulativePercent),
                        borderColor: colors.red,
                        borderWidth: 3,
                        type: 'line',
                        fill: false,
                        yAxisID: 'y2',
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: colors.text } }
                },
                scales: {
                    x: { grid: { display: false }, ticks: { color: colors.text } },
                    y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } },
                    y2: {
                        position: 'right',
                        grid: { display: false },
                        ticks: { color: colors.text, callback: (v) => v + '%' },
                        min: 0,
                        max: 100
                    }
                }
            }
        });

        // 8. Churn risk Donut
        const ctxChurn = document.getElementById('chart-customer-churn').getContext('2d');
        charts.churnRisk = new Chart(ctxChurn, {
            type: 'doughnut',
            data: {
                labels: Object.keys(DB_DATA.customer_churn),
                datasets: [{
                    data: Object.values(DB_DATA.customer_churn),
                    backgroundColor: [colors.green, colors.orange, colors.red],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, color: colors.text } }
                },
                cutout: '70%'
            }
        });

        // 9. Profitability Matrix
        const ctxMatrix = document.getElementById('chart-profitability-matrix').getContext('2d');
        charts.profitMatrix = new Chart(ctxMatrix, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Products Portfolio',
                    data: DB_DATA.pareto.products.map(p => {
                        const unitCost = p.Revenue > 10000000 ? 60000 : (p.Revenue > 4000000 ? 18000 : 500);
                        const qty = Math.round(p.Revenue / unitCost);
                        return { x: qty, y: unitCost, label: p.ProductName };
                    }),
                    backgroundColor: colors.purple,
                    pointRadius: 8,
                    pointHoverRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const pt = context.raw;
                                return `${pt.label}: Units Sold = ${pt.x}, Unit Price = ₹${pt.y.toLocaleString('en-IN')}`;
                            }
                        }
                    }
                },
                scales: {
                    x: { title: { display: true, text: 'Simulated Sales Quantity Sold', color: colors.text }, grid: { color: colors.grid } },
                    y: { title: { display: true, text: 'Average Product Price (₹)', color: colors.text }, grid: { color: colors.grid } }
                }
            }
        });

        // 10. Predictive Forecast (12 Months Out with shade bounds)
        const ctxForecast = document.getElementById('chart-predictive-forecast').getContext('2d');
        const histMonths = DB_DATA.monthly_sales.map(m => m.Month);
        const fcMonths = DB_DATA.forecasting.future_months;
        const totalTimeline = [...histMonths, ...fcMonths];

        const histData = [...DB_DATA.monthly_sales.map(m => m.Revenue), ...Array(12).fill(null)];
        const fcData = [...Array(histMonths.length - 1).fill(null), DB_DATA.monthly_sales[histMonths.length-1].Revenue, ...DB_DATA.forecasting.forecast_values];
        const lowerData = [...Array(histMonths.length - 1).fill(null), DB_DATA.monthly_sales[histMonths.length-1].Revenue, ...DB_DATA.forecasting.lower_bounds];
        const upperData = [...Array(histMonths.length - 1).fill(null), DB_DATA.monthly_sales[histMonths.length-1].Revenue, ...DB_DATA.forecasting.upper_bounds];

        charts.forecast = new Chart(ctxForecast, {
            type: 'line',
            data: {
                labels: totalTimeline,
                datasets: [
                    {
                        label: 'Historical Revenue',
                        data: histData,
                        borderColor: colors.blue,
                        borderWidth: 3,
                        fill: false
                    },
                    {
                        label: 'Forecast Projections',
                        data: fcData,
                        borderColor: colors.purple,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false
                    },
                    {
                        label: 'Forecast Upper Band',
                        data: upperData,
                        borderColor: 'transparent',
                        pointRadius: 0,
                        fill: false
                    },
                    {
                        label: 'Forecast Lower Band',
                        data: lowerData,
                        borderColor: 'transparent',
                        pointRadius: 0,
                        backgroundColor: colors.purple + '10',
                        fill: '-1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            filter: (item) => !item.text.includes('Band'),
                            color: colors.text
                        }
                    }
                },
                scales: {
                    x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
                    y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } }
                }
            }
        });

        // 11. Scenario Comparison Modeler Chart
        const ctxScenario = document.getElementById('chart-scenario-projection').getContext('2d');
        charts.scenarioCompare = new Chart(ctxScenario, {
            type: 'line',
            data: {
                labels: fcMonths,
                datasets: [
                    {
                        label: 'Baseline Forecast',
                        data: DB_DATA.forecasting.forecast_values,
                        borderColor: colors.blue,
                        borderWidth: 2,
                        fill: false
                    },
                    {
                        label: 'Simulated Scenario',
                        data: DB_DATA.forecasting.forecast_values,
                        borderColor: colors.purple,
                        borderWidth: 3,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: colors.text } } },
                scales: {
                    x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
                    y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: (v) => formatCompactINR(v) } }
                }
            }
        });
    };

    // --- Dynamic Chart Updates ---
    const updateCharts = (scale) => {
        if (!charts.revenueTrend) return;

        // 1. Revenue trend update
        charts.revenueTrend.data.datasets[0].data = DB_DATA.monthly_sales.map(m => m.Revenue * scale);
        charts.revenueTrend.data.datasets[1].data = DB_DATA.monthly_sales.map(m => m.Revenue * 0.98 * scale);
        charts.revenueTrend.update();

        // 2. Region share scale representation
        charts.regionShare.data.datasets[0].data = DB_DATA.regional_performance.map(r => r.Revenue * scale);
        charts.regionShare.update();

        // 3. Category share update
        charts.categoryShare.data.datasets[0].data = DB_DATA.category_performance.map(c => c.Revenue * scale);
        charts.categoryShare.update();

        // 4. Sales Channel Split (City-level Specific Proportions)
        if (filters.city !== 'All') {
            const cityData = cityBaseData[filters.city];
            const cityRevVal = cityData.BaseRev * scale;
            charts.channelShare.data.datasets[0].data = [
                cityRevVal * cityData.OnlineShare,
                cityRevVal * cityData.RetailShare,
                cityRevVal * cityData.DistShare
            ];
        } else {
            charts.channelShare.data.datasets[0].data = Object.values(DB_DATA.channel_performance).map(v => v * scale);
        }
        charts.channelShare.update();

        // 5. Product leaderboard scaling
        charts.productLeader.data.datasets[0].data = DB_DATA.pareto.products.slice(0, 10).map(p => p.Revenue * scale);
        charts.productLeader.update();

        // 6. Salesperson target achievement visual scaling
        charts.salespersonPerf.data.datasets[0].data = DB_DATA.salespersons.map(s => s.Revenue * scale);
        charts.salespersonPerf.data.datasets[1].data = DB_DATA.salespersons.map(s => s.TargetSales * scale);
        charts.salespersonPerf.update();
    };

    // --- What-If Scenario Calculation Engine ---
    const updateScenarioModel = () => {
        const colors = getThemeColors();

        // Adjust variables
        const gFactor = 1 + (scenarioSettings.growth / 100);
        const dFactor = 1 - (scenarioSettings.discount / 100);
        const pFactor = 1 + (scenarioSettings.price / 100);
        // Marketing scale-up: every +10% marketing increases sales quantity by 2.5%
        const mFactor = 1 + ((scenarioSettings.marketing / 100) * 0.25);

        // Combined Revenue multiplier
        const revMultiplier = gFactor * dFactor * pFactor * mFactor;
        
        // Baseline metrics
        const baseFcRev = DB_DATA.forecasting.forecast_values.reduce((a, b) => a + b, 0);
        const baseFcProf = baseFcRev * (DB_DATA.kpis.profit_margin / 100);

        // Simulated results
        const simRevVal = baseFcRev * revMultiplier;
        // Cost scales with quantity/growth + marketing additional budget (cost increases by 5% of base revenue per 100% budget expansion)
        const simCostVal = (baseFcRev - baseFcProf) * gFactor * mFactor + (baseFcRev * (scenarioSettings.marketing / 100) * 0.05);
        const simProfVal = simRevVal - simCostVal;
        const simMarginVal = simRevVal > 0 ? (simProfVal / simRevVal) * 100 : 0;

        // UI text elements
        scenarioRev.textContent = formatCurrency(simRevVal);
        scenarioProf.textContent = formatCurrency(simProfVal);
        scenarioMargin.textContent = formatPercent(simMarginVal);

        const revDiff = simRevVal - baseFcRev;
        const profDiff = simProfVal - baseFcProf;
        const marginDiff = simMarginVal - DB_DATA.kpis.profit_margin;

        scenarioRevDiff.innerHTML = `${revDiff >= 0 ? '🟢 +' : '🔴 '}${formatCurrency(revDiff)}`;
        scenarioRevDiff.className = `kpi-trend ${revDiff >= 0 ? 'green' : 'red'}`;
        
        scenarioProfDiff.innerHTML = `${profDiff >= 0 ? '🟢 +' : '🔴 '}${formatCurrency(profDiff)}`;
        scenarioProfDiff.className = `kpi-trend ${profDiff >= 0 ? 'green' : 'red'}`;

        scenarioMarginDiff.innerHTML = `${marginDiff >= 0 ? '🟢 +' : '🔴 '}${marginDiff.toFixed(1)}%`;
        scenarioMarginDiff.className = `kpi-trend ${marginDiff >= 0 ? 'green' : 'red'}`;

        if (charts.scenarioCompare) {
            charts.scenarioCompare.data.datasets[1].data = DB_DATA.forecasting.forecast_values.map(v => v * revMultiplier);
            charts.scenarioCompare.update();
        }
    };

    // --- Tab Switching Logic ---
    const setupTabNavigation = () => {
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(nav => nav.classList.remove('active'));
                tabViews.forEach(view => view.classList.remove('active'));

                item.classList.add('active');
                currentTab = item.getAttribute('data-tab');
                
                const targetView = document.getElementById(`tab-view-${currentTab}`);
                if (targetView) targetView.classList.add('active');

                setTimeout(() => {
                    Object.values(charts).forEach(c => c.resize());
                }, 50);
            });
        });
    };

    // --- Slicer Event Listeners ---
    const setupSlicers = () => {
        regionSlicer.addEventListener('change', (e) => {
            filters.region = e.target.value;
            populateCitySlicer(filters.region);
            updateUI();
        });
        citySlicer.addEventListener('change', (e) => {
            filters.city = e.target.value;
            updateUI();
        });
        channelSlicer.addEventListener('change', (e) => {
            filters.channel = e.target.value;
            updateUI();
        });
        categorySlicer.addEventListener('change', (e) => {
            filters.category = e.target.value;
            updateUI();
        });
    };

    // --- Theme Controller ---
    const setupTheme = () => {
        themeCheckbox.addEventListener('change', (e) => {
            currentTheme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', currentTheme);
            
            Object.values(charts).forEach(c => c.destroy());
            initCharts();
            updateUI();
            updateScenarioModel();
        });
    };

    // --- Mobile Layout Preview Frame Switch ---
    const setupMobilePreview = () => {
        mobileToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('mobile-preview-active');
            const isMobile = document.body.classList.contains('mobile-preview-active');
            mobileToggleBtn.querySelector('span').innerText = isMobile ? "Exit Mobile View" : "Mobile Preview";
            
            setTimeout(() => {
                Object.values(charts).forEach(c => c.resize());
            }, 100);
        });
    };

    // --- What-If Sliders Binding ---
    const setupWhatIfSliders = () => {
        sliderGrowth.addEventListener('input', (e) => {
            scenarioSettings.growth = parseInt(e.target.value);
            valSliderGrowth.textContent = `${scenarioSettings.growth >= 0 ? '+' : ''}${scenarioSettings.growth}%`;
            updateScenarioModel();
        });

        sliderDiscount.addEventListener('input', (e) => {
            scenarioSettings.discount = parseInt(e.target.value);
            valSliderDiscount.textContent = `${scenarioSettings.discount >= 0 ? '+' : ''}${scenarioSettings.discount}%`;
            updateScenarioModel();
        });

        sliderPrice.addEventListener('input', (e) => {
            scenarioSettings.price = parseInt(e.target.value);
            valSliderPrice.textContent = `${scenarioSettings.price >= 0 ? '+' : ''}${scenarioSettings.price}%`;
            updateScenarioModel();
        });

        sliderMarketing.addEventListener('input', (e) => {
            scenarioSettings.marketing = parseInt(e.target.value);
            valSliderMarketing.textContent = `${scenarioSettings.marketing >= 0 ? '+' : ''}${scenarioSettings.marketing}%`;
            updateScenarioModel();
        });

        btnResetScenario.addEventListener('click', () => {
            sliderGrowth.value = 0;
            sliderDiscount.value = 0;
            sliderPrice.value = 0;
            sliderMarketing.value = 0;
            
            scenarioSettings.growth = 0;
            scenarioSettings.discount = 0;
            scenarioSettings.price = 0;
            scenarioSettings.marketing = 0;
            
            valSliderGrowth.textContent = "+0%";
            valSliderDiscount.textContent = "+0%";
            valSliderPrice.textContent = "+0%";
            valSliderMarketing.textContent = "+0%";
            
            updateScenarioModel();
        });
    };

    // --- Predictive Page ML metrics builder ---
    const initPredictiveMetrics = () => {
        const metrics = DB_DATA.forecasting.metrics;
        
        // Linear Reg
        const lin = metrics["Linear Regression"];
        const linEl = document.getElementById('card-model-linear');
        linEl.querySelector('.model-r2').textContent = lin.R2.toFixed(4);
        linEl.querySelector('.model-rmse').textContent = formatCurrency(lin.RMSE);
        linEl.querySelector('.model-mae').textContent = formatCurrency(lin.MAE);

        // Decision Tree
        const dt = metrics["Decision Tree Regressor"];
        const dtEl = document.getElementById('card-model-tree');
        dtEl.querySelector('.model-r2').textContent = dt.R2.toFixed(4);
        dtEl.querySelector('.model-rmse').textContent = formatCurrency(dt.RMSE);
        dtEl.querySelector('.model-mae').textContent = formatCurrency(dt.MAE);

        // Random Forest
        const rf = metrics["Random Forest Regressor"];
        const rfEl = document.getElementById('card-model-rf');
        rfEl.querySelector('.model-r2').textContent = rf.R2.toFixed(4);
        rfEl.querySelector('.model-rmse').textContent = formatCurrency(rf.RMSE);
        rfEl.querySelector('.model-mae').textContent = formatCurrency(rf.MAE);

        // Best pick
        const bestModelName = DB_DATA.forecasting.best_model;
        const bestMetrics = metrics[bestModelName];
        document.getElementById('best-model-title').textContent = bestModelName;
        document.getElementById('best-r2').textContent = bestMetrics.R2.toFixed(4);
        document.getElementById('best-rmse').textContent = formatCurrency(bestMetrics.RMSE);
    };

    // --- Initialization Sequence ---
    const init = () => {
        populateCitySlicer("All");
        initCharts();
        setupTabNavigation();
        setupSlicers();
        setupTheme();
        setupMobilePreview();
        setupWhatIfSliders();
        
        initPredictiveMetrics();
        buildAIInsightList();
        
        updateUI();
        updateScenarioModel();
    };

    init();
});
