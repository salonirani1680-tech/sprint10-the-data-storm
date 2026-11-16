
// =====================================
// THE DATA STORM - MAIN JAVASCRIPT
// =====================================

// Sample Dataset
const sampleData = [
    { Product: "Laptop", Category: "Electronics", Sales: 55000, Quantity: 5 },
    { Product: "Mobile", Category: "Electronics", Sales: 25000, Quantity: 10 },
    { Product: "Shoes", Category: "Fashion", Sales: 3000, Quantity: 20 },
    { Product: "Watch", Category: "Fashion", Sales: 5000, Quantity: 12 },
    { Product: "Tablet", Category: "Electronics", Sales: 18000, Quantity: 8 },
    { Product: "Chair", Category: "Furniture", Sales: 4500, Quantity: 15 },
    { Product: "Table", Category: "Furniture", Sales: 8000, Quantity: 7 },
    { Product: "Headphones", Category: "Electronics", Sales: 2500, Quantity: 25 }
];

let originalData = [...sampleData];
let filteredData = [...sampleData];
let headers = Object.keys(sampleData[0]);
let chart = null;

// DOM Elements
const fileInput = document.getElementById("fileInput");
const totalRecords = document.getElementById("totalRecords");
const totalValue = document.getElementById("totalValue");
const averageValue = document.getElementById("averageValue");
const totalColumns = document.getElementById("totalColumns");
const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const chartType = document.getElementById("chartType");
const fileStatus = document.getElementById("fileStatus");
const insightsContainer = document.getElementById("insightsContainer");

// Helper: Convert numeric values
function getNumericColumns(data) {
    if (!data.length) return [];

    return headers.filter(key => {
        const values = data
            .map(row => row[key])
            .filter(value => value !== "" && value != null);

        return values.length > 0 &&
            values.every(value =>
                !isNaN(Number(String(value).replace(/,/g, "")))
            );
    });
}

function numberValue(value) {
    return Number(String(value).replace(/,/g, "")) || 0;
}

function formatNumber(value) {
    return Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateStatistics(data) {
    const numericColumns = getNumericColumns(data);

    const allNumbers = data.flatMap(row =>
        numericColumns.map(key => numberValue(row[key]))
    );

    const sum = allNumbers.reduce((a, b) => a + b, 0);

    const average = allNumbers.length
        ? sum / allNumbers.length
        : 0;

    totalRecords.textContent = formatNumber(data.length);
    totalValue.textContent = formatNumber(sum);
    averageValue.textContent = formatNumber(average);
    totalColumns.textContent = numericColumns.length;
}

// =====================================
// TABLE RENDERING
// =====================================

function renderTable(data) {
    tableHead.innerHTML = "";
    tableBody.innerHTML = "";

    if (!data.length) {
        tableBody.innerHTML =
            `<tr><td colspan="${Math.max(headers.length, 1)}">No records found.</td></tr>`;

        document.getElementById("tableInfo").textContent =
            "Showing 0 records";

        return;
    }

    const headerRow = document.createElement("tr");

    headers.forEach(header => {
        const th = document.createElement("th");
        th.textContent = header;
        headerRow.appendChild(th);
    });

    tableHead.appendChild(headerRow);

    data.forEach(row => {
        const tr = document.createElement("tr");

        headers.forEach(header => {
            const td = document.createElement("td");
            td.textContent = row[header] ?? "";
            tr.appendChild(td);
        });

        tableBody.appendChild(tr);
    });

    document.getElementById("tableInfo").textContent =
        `Showing ${data.length} of ${originalData.length} records`;
}

// =====================================
// CATEGORY FILTER
// =====================================

function updateCategoryFilter() {
    const textHeaders = headers.filter(
        key => !getNumericColumns(originalData).includes(key)
    );

    const categoryColumn = textHeaders.find(
        key => key.toLowerCase().includes("category")
    ) || textHeaders[0];

    categoryFilter.innerHTML =
        '<option value="">All Categories</option>';

    if (!categoryColumn) return;

    const categories = [
        ...new Set(originalData.map(row => row[categoryColumn]))
    ];

    categories.forEach(category => {
        if (category === undefined || category === "") return;

        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });

    categoryFilter.dataset.column = categoryColumn;
}

// =====================================
// SEARCH AND FILTER
// =====================================

function applyFilters() {
    const search = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const categoryColumn = categoryFilter.dataset.column;

    filteredData = originalData.filter(row => {
        const matchesSearch = headers.some(header =>
            String(row[header] ?? "").toLowerCase().includes(search)
        );

        const matchesCategory = !category ||
            String(row[categoryColumn]) === category;

        return matchesSearch && matchesCategory;
    });

    renderTable(filteredData);
    updateStatistics(filteredData);
    updateChart(filteredData);
    generateInsights(filteredData);
}

searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);

// =====================================
// CHART.JS DATA VISUALIZATION
// =====================================

function updateChart(data) {
    const numericColumns = getNumericColumns(data);

    const canvas = document.getElementById("dataChart");
    const message = document.getElementById("chartMessage");

    if (chart) {
        chart.destroy();
        chart = null;
    }

    if (!data.length || !numericColumns.length) {
        canvas.style.display = "none";
        message.textContent = "No numeric data available to visualize.";
        return;
    }

    canvas.style.display = "block";
    message.textContent = "";

    const numericColumn = numericColumns[0];

    const labelColumn = headers.find(
        key => !numericColumns.includes(key)
    );

    const labels = data.map((row, index) =>
        labelColumn ? String(row[labelColumn]) : `Record ${index + 1}`
    );

    const values = data.map(row =>
        numberValue(row[numericColumn])
    );

    const selectedType = chartType.value;

    chart = new Chart(canvas, {
        type: selectedType,

        data: {
            labels: labels,

            datasets: [{
                label: numericColumn,
                data: values,

                backgroundColor: selectedType === "doughnut"
                    ? [
                        "#8965ff",
                        "#39b7ff",
                        "#36d6a0",
                        "#ffb454",
                        "#ff648c",
                        "#9c83ff"
                    ]
                    : "rgba(137,101,255,0.65)",

                borderColor: "#8965ff",
                borderWidth: 2,
                borderRadius: selectedType === "bar" ? 6 : 0,
                tension: 0.4,
                fill: selectedType === "line"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: selectedType === "doughnut",
                    labels: {
                        color: getComputedStyle(document.body)
                            .getPropertyValue("--text")
                    }
                }
            },

            scales: selectedType === "doughnut" ? {} : {
                x: {
                    ticks: {
                        color: "#9295ac"
                    },
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#9295ac"
                    },
                    grid: {
                        color: "rgba(150,150,150,0.12)"
                    }
                }
            }
        }
    });
}

chartType.addEventListener("change", () => {
    updateChart(filteredData);
});

// =====================================
// SMART INSIGHTS
// =====================================

function generateInsights(data) {
    insightsContainer.innerHTML = "";

    if (!data.length) {
        insightsContainer.textContent = "No insights available.";
        return;
    }

    const numericColumns = getNumericColumns(data);

    const insights = [
        {
            icon: "📊",
            title: "Dataset Overview",
            text: `Your dataset currently contains ${data.length} records and ${headers.length} columns.`
        }
    ];

    if (numericColumns.length) {
        const key = numericColumns[0];

        const values = data.map(row => numberValue(row[key]));

        const highest = Math.max(...values);
        const lowest = Math.min(...values);
        const average = values.reduce((a, b) => a + b, 0) / values.length;

        insights.push({
            icon: "🚀",
            title: "Highest Value",
            text: `${key} has a maximum value of ${formatNumber(highest)}.`
        });

        insights.push({
            icon: "📉",
            title: "Lowest Value",
            text: `${key} has a minimum value of ${formatNumber(lowest)}.`
        });

        insights.push({
            icon: "💡",
            title: "Average Value",
            text: `The average ${key} is ${formatNumber(average)}.`
        });
    }

    insights.forEach(insight => {
        const card = document.createElement("div");
        card.className = "insight-card";

        const icon = document.createElement("span");
        icon.textContent = insight.icon;

        const title = document.createElement("h3");
        title.textContent = insight.title;

        const description = document.createElement("p");
        description.textContent = insight.text;

        card.append(icon, title, description);
        insightsContainer.appendChild(card);
    });
}

// =====================================
// CSV FILE UPLOAD
// =====================================

fileInput.addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
        alert("Please upload a valid CSV file.");
        fileInput.value = "";
        return;
    }

    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,

        complete: function(results) {
            const data = results.data.filter(row =>
                Object.values(row).some(value =>
                    String(value).trim() !== ""
                )
            );

            const columns = results.meta.fields || [];

            if (!columns.length || !data.length) {
                alert("CSV file is empty or invalid.");
                return;
            }

            if (columns.length > 30 || data.length > 5000) {
                alert("For this demo, maximum 30 columns and 5000 records are allowed.");
                return;
            }

            headers = columns;
            originalData = data;
            filteredData = [...data];

            fileStatus.textContent = `Uploaded: ${file.name}`;

            updateCategoryFilter();
            applyFilters();

            alert("CSV file uploaded successfully!");
        },

        error: function() {
            alert("Unable to read the CSV file.");
        }
    });
});

// =====================================
// EXPORT CSV
// =====================================

document.getElementById("exportBtn").addEventListener("click", () => {
    if (!filteredData.length) {
        alert("No data available to export.");
        return;
    }

    const csv = Papa.unparse({
        fields: headers,
        data: filteredData.map(row =>
            headers.map(header => row[header] ?? "")
        )
    });

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "data-storm-report.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// =====================================
// DARK / LIGHT MODE
// =====================================

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    const isLight = document.body.classList.contains("light-mode");

    themeToggle.textContent = isLight
        ? "☾ Dark Mode"
        : "☀ Light Mode";

    updateChart(filteredData);
});

// =====================================
// INITIALIZE DASHBOARD
// =====================================

function initializeDashboard() {
    updateStatistics(originalData);
    updateCategoryFilter();
    renderTable(originalData);
    updateChart(originalData);
    generateInsights(originalData);
}

initializeDashboard();
