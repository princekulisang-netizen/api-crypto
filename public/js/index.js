
// 1. KONFIGURASI API
const API_BASE_URL = "http://localhost:3000/api/crypto";
const MASTER_API_KEY = "03499b9fff9e4601b3a5c36b9432fb3b";

const appContainer = document.getElementById("app");

// 2. HELPER FUNCTIONS
const formatUSD = (val) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
    }).format(val);

// 3. RENDER UI STRUCTURE
function initUI() {
    appContainer.innerHTML = `
    <div class="max-w-6xl mx-auto px-4 py-8">
        <h1 class="text-3xl font-black mb-8 text-center text-blue-800 tracking-tighter uppercase">Crypto Asset Manager</h1>

        <!-- DASHBOARD ROW 1 -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div class="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-blue-500">
                <p class="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Total Investasi</p>
                <p id="statTotalInvested" class="text-3xl font-bold text-gray-800">$0.00</p>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-indigo-500">
                <p class="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Market Value</p>
                <p id="statMarketValue" class="text-3xl font-bold text-gray-800">$0.00</p>
            </div>
            <div class="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-purple-500">
                <p class="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Net Profit/Loss (ROI)</p>
                <p id="statTotalProfit" class="text-3xl font-bold text-gray-800">$0.00</p>
            </div>
        </div>

        <!-- DASHBOARD ROW 2 -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div class="bg-white p-6 rounded-2xl border-2 border-green-500 flex justify-between items-center shadow-lg shadow-green-100">
        <div>
            <p class="text-xs text-green-600 uppercase font-black mb-1 tracking-widest">Running Profit (Winning)</p>
            <p id="statRunningProfit" class="text-3xl font-black text-green-700">$0.00</p>
        </div>
        <div class="bg-green-500 text-white px-6 py-3 rounded-xl font-black text-2xl italic tracking-tighter animate-pulse shadow-md">
            UP
        </div>
    </div>
            <div class="bg-white p-6 rounded-2xl border-2 border-red-500 flex justify-between items-center shadow-lg shadow-red-100">
        <div>
            <p class="text-xs text-red-600 uppercase font-black mb-1 tracking-widest">Floating Loss (Losing)</p>
            <p id="statFloatingLoss" class="text-3xl font-black text-red-700">$0.00</p>
        </div>
        <div class="bg-red-500 text-white px-6 py-3 rounded-xl font-black text-2xl italic tracking-tighter animate-pulse shadow-md">
            DOWN
        </div>
    </div>
        </div>

        <div class="bg-white p-8 rounded-3xl shadow-xl">
            <div class="mb-10 p-6 border border-gray-100 rounded-2xl bg-gray-50">
                <h2 class="font-bold mb-4 text-gray-700 flex items-center">
                    <span class="bg-blue-600 w-2 h-6 rounded-full mr-3"></span> Tambah Aset Baru
                </h2>
                <div class="flex flex-col md:flex-row gap-4">
                    <input id="coinInput" type="text" placeholder="Simbol (BTC)" class="border-2 border-gray-200 p-4 rounded-xl w-full focus:border-blue-500 outline-none uppercase font-bold transition-all">
                    <input id="priceInput" type="number" placeholder="Harga Beli (USD)" class="border-2 border-gray-200 p-4 rounded-xl w-full focus:border-blue-500 outline-none font-bold transition-all">
                    <button id="btnSave" class="bg-blue-600 text-white px-10 py-4 rounded-xl font-black hover:bg-blue-700 active:scale-95 transition-all">BELI ASSET</button>
                </div>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead>
                        <tr class="text-gray-400 border-b-2 border-gray-50 uppercase text-xs font-black tracking-widest">
                            <th class="py-5 px-4">Koin</th>
                            <th class="py-5 px-4">Harga Beli</th>
                            <th class="py-5 px-4 text-blue-600">Harga Pasar</th>
                            <th class="py-5 px-4">Unrealized P/L</th>
                            <th class="py-5 px-4 text-center">Tindakan</th>
                        </tr>
                    </thead>
                    <tbody id="cryptoTable" class="divide-y divide-gray-50">
                        <tr><td colspan="5" class="text-center py-20 text-gray-400 font-medium">Sinkronisasi data API...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>`;

    document.getElementById("btnSave").addEventListener("click", addAsset);
}

// 4. DATA LOGIC & CALCULATIONS
async function fetchAssets() {
    try {
        const res = await fetch(API_BASE_URL, {
            headers: { "x-api-key": MASTER_API_KEY },
        });
        const result = await res.json();
        const assets = result.data || [];

        if (assets.length === 0) {
            updateDashboard(0, 0, 0, 0);
            document.getElementById("cryptoTable").innerHTML =
                `<tr><td colspan="5" class="text-center py-20 text-gray-400 italic">Portfolio kosong.</td></tr>`;
            return;
        }

        const symbols = [...new Set(assets.map((a) => a.coin.toUpperCase()))].join(
            ",",
        );
        const marketRes = await fetch(
            `${API_BASE_URL}/market-price?symbols=${symbols}`,
            { headers: { "x-api-key": MASTER_API_KEY } },
        );
        const marketData = await marketRes.json();

        renderTable(assets, marketData.data || {});
    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

function renderTable(assets, prices) {
    const table = document.getElementById("cryptoTable");
    table.innerHTML = "";

    let totalInv = 0,
        totalMkt = 0,
        runningProf = 0,
        floatingLoss = 0;
    const merged = new Map();

    // Logika DCA / Penggabungan Koin
    assets.forEach((item) => {
        const symbol = item.coin.toUpperCase();
        const price = parseFloat(item.price);
        if (merged.has(symbol)) {
            const ex = merged.get(symbol);
            merged.set(symbol, {
                symbol,
                totalCost: ex.totalCost + price,
                count: ex.count + 1,
                ids: [...ex.ids, item.id],
            });
        } else {
            merged.set(symbol, {
                symbol,
                totalCost: price,
                count: 1,
                ids: [item.id],
            });
        }
    });

    merged.forEach((asset) => {
        const avgPrice = asset.totalCost / asset.count;
        const currentPrice = prices[asset.symbol]?.quote?.USD?.price || avgPrice;
        const profit = currentPrice * asset.count - asset.totalCost;

        totalInv += asset.totalCost;
        totalMkt += currentPrice * asset.count;

        if (profit > 0) runningProf += profit;
        else if (profit < 0) floatingLoss += Math.abs(profit);

        const row = document.createElement("tr");
        row.className = "hover:bg-blue-50/50 transition-colors group";
        row.innerHTML = `
            <td class="py-6 px-4 font-black text-gray-800">${asset.symbol} <span class="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded ml-1">${asset.count}x</span></td>
            <td class="py-6 px-4 text-gray-500 font-medium">${formatUSD(avgPrice)}<br><span class="text-[9px] uppercase opacity-50">AVG PRICE</span></td>
            <td class="py-6 px-4 font-bold text-blue-600">${formatUSD(currentPrice)}</td>
            <td class="py-6 px-4 ${profit >= 0 ? "text-green-600" : "text-red-600"} font-black text-lg">
                ${profit >= 0 ? "▲" : "▼"} ${formatUSD(Math.abs(profit))}
            </td>
            <td class="py-6 px-4 text-center">
                <button onclick="openSellModal('${asset.symbol}', ${asset.totalCost}, [${asset.ids}])" class="bg-red-600 text-white px-6 py-2 rounded-lg text-xs font-black hover:bg-red-700 transition-all uppercase">JUAL</button>
            </td>`;
        table.appendChild(row);
    });

    updateDashboard(totalInv, totalMkt, runningProf, floatingLoss);
}

function updateDashboard(invested, market, running, floating) {
    const diff = market - invested;
    const percentage = invested > 0 ? (diff / invested) * 100 : 0;
    document.getElementById("statTotalInvested").innerText = formatUSD(invested);
    document.getElementById("statMarketValue").innerText = formatUSD(market);
    document.getElementById("statRunningProfit").innerText = formatUSD(running);
    document.getElementById("statFloatingLoss").innerText =
        `- ${formatUSD(floating)}`;
    const el = document.getElementById("statTotalProfit");
    el.innerText = `${formatUSD(diff)} (${percentage.toFixed(2)}%)`;
    el.className = `text-3xl font-bold ${diff >= 0 ? "text-green-600" : "text-red-600"}`;
}

// 5. ACTION LOGIC (ADD & PARTIAL SELL)
async function addAsset() {
    const coin = document.getElementById("coinInput").value.trim();
    const price = document.getElementById("priceInput").value;
    if (!coin || !price)
        return Swal.fire("Error", "Data tidak lengkap!", "error");
    await fetch(API_BASE_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": MASTER_API_KEY,
        },
        body: JSON.stringify({ coin, price }),
    });
    document.getElementById("coinInput").value = "";
    document.getElementById("priceInput").value = "";
    fetchAssets();
}

window.openSellModal = async (symbol, totalCost, ids) => {
    const { value: percent } = await Swal.fire({
        title: `JUAL ${symbol}`,
        html: `
            <div class="mb-4">
                <p class="text-gray-500 text-sm">Total Nilai Investasi</p>
                <p class="text-2xl font-black text-blue-600">${formatUSD(totalCost)}</p>
            </div>
            <div class="space-y-4">
                <!-- Slider Input -->
                <input type="range" id="sellRange" min="1" max="100" step="1" value="50" 
                    class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                    oninput="document.getElementById('rangeVal').innerText = this.value + '%'">
                
                <div class="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <span class="text-xs font-bold text-gray-400 uppercase">Jumlah Jual:</span>
                    <span id="rangeVal" class="text-xl font-black text-red-600">50%</span>
                </div>

                <!-- Quick Buttons (Solusi untuk masalah "Mentok") -->
                <div class="grid grid-cols-4 gap-2">
                    <button onclick="document.getElementById('sellRange').value=25; document.getElementById('rangeVal').innerText='25%'" class="py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold transition-all">25%</button>
                    <button onclick="document.getElementById('sellRange').value=50; document.getElementById('rangeVal').innerText='50%'" class="py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold transition-all">50%</button>
                    <button onclick="document.getElementById('sellRange').value=75; document.getElementById('rangeVal').innerText='75%'" class="py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold transition-all">75%</button>
                    <button onclick="document.getElementById('sellRange').value=100; document.getElementById('rangeVal').innerText='100%'" class="py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg text-xs font-bold transition-all">MAX</button>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: "KONFIRMASI JUAL",
        confirmButtonColor: "#dc2626",
        cancelButtonText: "BATAL",
        preConfirm: () => {
            return document.getElementById("sellRange").value;
        },
    });

    if (percent) {
        await executeSell(symbol, totalCost, ids, parseInt(percent));
    }
};

async function executeSell(symbol, totalCost, ids, percent) {
    const remaining = totalCost - (totalCost * percent) / 100;
    Swal.fire({
        title: "Processing...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
    });

    await Promise.all(
        ids.map((id) =>
            fetch(`${API_BASE_URL}/${id}`, {
                method: "DELETE",
                headers: { "x-api-key": MASTER_API_KEY },
            }),
        ),
    );

    if (percent < 100) {
        await fetch(API_BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": MASTER_API_KEY,
            },
            body: JSON.stringify({ coin: symbol, price: remaining.toFixed(2) }),
        });
    }
    Swal.close();
    fetchAssets();
}

// 6. START
initUI();
fetchAssets();
setInterval(fetchAssets, 60000);
