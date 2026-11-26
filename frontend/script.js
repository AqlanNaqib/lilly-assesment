// Medicine Tracker - frontend script.
//
// The backend API runs at BASE_URL (default http://localhost:8000).
//
// TASKS
// -----
// Core task 1: implement fetchMedicines() and renderMedicines(data) so the page
//   fetches /medicines and displays it WITHOUT crashing on missing or invalid
//   data. The data contains records with a null name, an empty-string name, a
//   missing name, a null price, a missing price, and a non-numeric price. Decide
//   how to display each case (e.g. show "Unknown" or flag it) without throwing.
//
// Core task 2: implement fetchUnreliable() so it calls /medicines/unreliable,
//   shows a useful message in the #error area when it fails, and retries
//   sensibly. Do NOT hammer the server: use a small number of retries with a
//   short delay between them, and give up cleanly after a few tries. The
//   endpoint fails about 30% of the time.
//
// Stretch: add an average-price endpoint in backend/main.py and call it here.

const BASE_URL = "http://localhost:8000";

// DOM elements (already present in index.html - no layout work needed).
const resultsEl = document.getElementById("results");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");

/**
 * TODO (Core task 1): fetch the list of medicines from /medicines.
 * Return the medicines array. Surface network/HTTP errors so the caller can show them.
 */
async function fetchMedicines() {
    // implement this function to fetch the medicines from the backend api
    const response = await fetch(`${BASE_URL}/medicines`);
    if (!response.ok) {
        throw new Error(`Failed to load medicines (HTTP ${response.status})`);
    }
    // i will parse the response as JSON and handle both the case, the response could be array or object
    const data = await response.json();
    
    // accept both the case = response can be array or object with medicines property
    const medicines = Array.isArray(data) ? data : data.medicines;
    // check if the medicines is an array, if not it will throw error
    if (!Array.isArray(medicines)) {
        throw new Error("Unexpected response format from /medicines");
    }
    return medicines;
}

/**
 * TODO (Core task 1): render the medicines into #results without crashing on
 * missing or invalid fields. Handle: null name, empty-string name, missing name,
 * null price, missing price, non-numeric price. Show something sensible for each.
 * TODO: clear the #error area on success.
 */
function renderMedicines(data) {
    
    
    // i will clear the result and error before render the data
    errorEl.textContent = "";
    errorEl.hidden = true;

    // i will create a table and append data to it 
    const table = document.createElement("table");
    table.innerHTML = "<thead><tr><th>Name</th><th>Price</th></tr></thead>";
    const tbody = document.createElement("tbody");

    // i will loop through the data and create a row for each medicine 
    (data || []).forEach((med) => {
        const row = document.createElement("tr");

        // i create a cell for name and price and handle invalid case
        const nameCell = document.createElement("td");
        // check if the name is null / empty / string / missing
        const name = typeof med?.name === "string" ? med.name.trim() : "";
        nameCell.textContent = name || "Unknown";
        // if the name is invalid i add a class to cell to highlight it
        if (!name) nameCell.classList.add("invalid");

        // i create a cell for price and handle all the invalid cases
        const priceCell = document.createElement("td");
        // check if the price is null of empty string
        const price = med?.price === null || med?.price === "" ? NaN : Number(med?.price);
        priceCell.textContent = Number.isFinite(price) ? price.toFixed(2) : "N/A";
        // if the price is invalid i add a class to cell to highlight it
        if (!Number.isFinite(price)) priceCell.classList.add("invalid");

        // append the cells to the row and row to tbody
        row.append(nameCell, priceCell);
        tbody.appendChild(row);
    });
    // append body to table and replace the result alement with new table
    table.appendChild(tbody);
    resultsEl.replaceChildren(table);
}


/**
 * TODO (Core task 2): fetch from /medicines/unreliable with sensible retries.
 * Retry a few times with a short delay between attempts (do not hammer the
 * server). When you give up, show a useful message in #error. On success,
 * render the data and clear #error. Show/hide the #loading area while working.
 */
async function fetchUnreliable() {
    const maxAttempts = 3; // try up to 3 times    
    const delayMs = 1000;    // wait 1 second between

    // show loading and hide all the error messages
    loadingEl.hidden = false;
    errorEl.hidden = true;

    //i loop through the attempt and try to fetch the data
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        
        try {
            const response = await fetch(`${BASE_URL}/medicines/unreliable`);
            // check if the response is ok, if not it will throw error an go catch block
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // parse the response as JSON
            const data = await response.json();
            renderMedicines(data.medicines); 
            loadingEl.hidden = true;
            return; 
        } catch (err) {
            // if the attempt is equal to maxattempts, it will show the error message + hide the loading 
            if (attempt === maxAttempts) {
                errorEl.textContent = `Could not load medicines after ${maxAttempts} attempts (${err.message}). Please try again later.`;
                errorEl.hidden = false;
                loadingEl.hidden = true;
            } else {
                // wait for second before next attempt so it will not hammer the server
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }
    }
}

// ---- Button wiring (already works - no need to change) ----
document.getElementById("load-medicines").addEventListener("click", async () => {
    // TODO: call fetchMedicines() then renderMedicines(data),
    // showing #loading and clearing #error appropriately.
});

document.getElementById("load-unreliable").addEventListener("click", async () => {
    // TODO: call fetchUnreliable().
});
