let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let chart;

function addExpense() {
    if (!title.value || !amount.value || !date.value) return;

    expenses.push({
        id: Date.now(),
        title: title.value,
        amount: +amount.value,
        date: date.value,
        category: category.value
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
    clearForm();
    render();
}

function render() {
    list.innerHTML = "";

    let month = monthFilter.value;
    let cat = categoryFilter.value;

    let filtered = expenses.filter(e =>
        (month === "all" || e.date.startsWith(month)) &&
        (cat === "all" || e.category === cat)
    );

    let amounts = filtered.map(e => e.amount);
    total.innerText = amounts.reduce((a,b)=>a+b,0);
    max.innerText = amounts.length ? Math.max(...amounts) : 0;
    avg.innerText = amounts.length ? (total.innerText / amounts.length).toFixed(1) : 0;

    filtered.forEach(e => {
        list.innerHTML += `
            <li>
                ${e.title} (${e.category}) ₹${e.amount}
                <span onclick="removeExpense(${e.id})">❌</span>
            </li>
        `;
    });

    renderChart(filtered);
    populateMonths();
}

function renderChart(data) {
    if (chart) chart.destroy();

    let catData = {};
    data.forEach(e => catData[e.category] = (catData[e.category] || 0) + e.amount);

    chart = new Chart(chartCanvas, {
        type: "pie",
        data: {
            labels: Object.keys(catData),
            datasets: [{ data: Object.values(catData) }]
        }
    });
}

function populateMonths() {
    let months = [...new Set(expenses.map(e => e.date.slice(0,7)))];
    monthFilter.innerHTML = `<option value="all">All Months</option>`;
    months.forEach(m => monthFilter.innerHTML += `<option>${m}</option>`);
}

function removeExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    render();
}

function downloadCSV() {
    let csv = "Title,Amount,Date,Category\n";
    expenses.forEach(e => {
        csv += `${e.title},${e.amount},${e.date},${e.category}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "expenses.csv";
    link.click();
}

function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Expense Report", 14, 15);
    let y = 25;

    expenses.forEach(e => {
        doc.text(`${e.title} | ₹${e.amount} | ${e.date} | ${e.category}`, 14, y);
        y += 7;
        if (y > 280) {
            doc.addPage();
            y = 20;
        }
    });

    doc.save("expenses.pdf");
}

function toggleTheme() {
    document.body.classList.toggle("dark");
}

function clearForm() {
    title.value = amount.value = date.value = "";
}

const title = document.getElementById("title");
const amount = document.getElementById("amount");
const date = document.getElementById("date");
const category = document.getElementById("category");
const list = document.getElementById("list");
const total = document.getElementById("total");
const max = document.getElementById("max");
const avg = document.getElementById("avg");
const monthFilter = document.getElementById("monthFilter");
const categoryFilter = document.getElementById("categoryFilter");
const chartCanvas = document.getElementById("chart");

render();
