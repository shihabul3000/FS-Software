// Global variables
let rowCounter = 0;
let assets = [
    { particular: "Buildings", statementHead: "Buildings", costOpening: '', costAddition: '', costDisposal: '', rate: '', depOpening: '', depCharged: '', depAdjustment: '' },
    { particular: "Machinery", statementHead: "Plant & machineries", costOpening: '', costAddition: '', costDisposal: '', rate: '', depOpening: '', depCharged: '', depAdjustment: '' },
    { particular: "Furniture and fixtures", statementHead: "Furniture & Fixture", costOpening: '', costAddition: '', costDisposal: '', rate: '', depOpening: '', depCharged: '', depAdjustment: '' },
    { particular: "Office equipment", statementHead: "Office equipment", costOpening: '', costAddition: '', costDisposal: '', rate: '', depOpening: '', depCharged: '', depAdjustment: '' }
];

// Predefined asset types for dropdown
const assetTypes = [
    "Land",
    "Land (freehold)",
    "Land (leasehold)",
    "Land (mortgaged)",
    "Buildings",
    "Machinery",
    "Ships",
    "Aircraft",
    "Motor vehicles",
    "Furniture and fixtures",
    "Office equipment",
    "Bearer plants",
    "Low value assets (LVA)",
    "Assets under construction (AUC)"
];

// Utility Functions
function updateRateDisplay(input) {
    let value = input.value.replace(/%/g, '').replace(/,/g, '');
    if (value && value !== '' && value !== '0' && !isNaN(value)) {
        input.value = parseFloat(value) + '%';
    } else if (value === '0' || value === '') {
        input.value = '';
    }
}

function formatNumber(input) {
    let value = input.value.replace(/,/g, '');

    // Check if this is a rate field
    if (input.getAttribute('data-field') === 'rate') {
        // Remove % sign if present
        value = value.replace(/%/g, '');
        if (!isNaN(value) && value !== '') {
            input.value = value; // Store just the number
        }
        return;
    }

    if (!isNaN(value) && value !== '') {
        // Store the actual numeric value
        input.value = value;
    }
    // If value is 0 or empty, show placeholder effect
    if (value === '0' || value === '') {
        input.style.color = '#999';
    } else {
        input.style.color = '#000';
    }
}

function formatRateDisplay(value) {
    if (!value || value === '' || value === '0' || value === 0) return '0%';
    return parseFloat(value) + '%';
}

function formatDisplay(num) {
    if (num === 0 || num === '0' || num === '' || num === null || num === undefined) return '-';
    const value = parseFloat(num);
    if (isNaN(value) || value === 0) return '-';
    if (value < 0) {
        return '(' + Math.abs(value).toLocaleString('en-US') + ')';
    }
    return value.toLocaleString('en-US');
}

function formatAdminExpenseDisplay(num) {
    if (num === 0 || num === '0' || num === '' || num === null || num === undefined) return '-';
    const value = parseFloat(num);
    if (isNaN(value) || value === 0) return '-';
    if (value < 0) {
        return '(' + Math.abs(value).toLocaleString('en-US') + ')';
    }
    return value.toLocaleString('en-US');
}

function parseValue(input) {
    if (!input || input === '' || input === '-' || input === null || input === undefined) return 0;
    let value = typeof input === 'string' ? input.replace(/,/g, '').replace(/%/g, '').replace(/\(/g, '-').replace(/\)/g, '') : input;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
}

// Function to update statement head based on particular selection
function updateStatementHead(selectElement, rowId) {
    const selectedValue = selectElement.value;
    const row = document.getElementById(`row-${rowId}`);
    if (!row) return;
    
    const statementHeadInput = row.querySelector('[data-field="statementHead"]');
    if (!statementHeadInput) return;
    
    // Auto-populate based on selection, but keep it editable
    if (selectedValue && selectedValue !== '') {
        // Create a mapping for common statement heads
        const statementHeadMapping = {
            "Land": "Land",
            "Land (freehold)": "Land (freehold)",
            "Land (leasehold)": "Land (leasehold)", 
            "Land (mortgaged)": "Land (mortgaged)",
            "Buildings": "Buildings",
            "Machinery": "Plant & machineries",
            "Ships": "Ships",
            "Aircraft": "Aircraft",
            "Motor vehicles": "Motor vehicles",
            "Furniture and fixtures": "Furniture & Fixture",
            "Office equipment": "Office equipment",
            "Bearer plants": "Bearer plants",
            "Low value assets (LVA)": "Low value assets (LVA)",
            "Assets under construction (AUC)": "Assets under construction (AUC)"
        };
        
        // Set the statement head based on mapping, or use the selected value as default
        const mappedValue = statementHeadMapping[selectedValue] || selectedValue;
        statementHeadInput.value = mappedValue;
    } else {
        // Clear the field if no selection
        statementHeadInput.value = '';
    }
}

// Row Management Functions
function addRow(asset = null) {
    const tbody = document.getElementById('dataRows');
    const rowNum = tbody.children.length + 1;

    // Build dropdown options
    let dropdownOptions = '<option value="">Select asset type</option>';
    assetTypes.forEach(type => {
        const selected = (asset && asset.particular === type) ? 'selected' : '';
        dropdownOptions += `<option value="${type}" ${selected}>${type}</option>`;
    });

    const row = document.createElement('tr');
    row.id = `row-${rowCounter}`;
    row.innerHTML = `
        <td class="center-cell">${rowNum}</td>
        <td class="input-cell input-cell-left">
            <select data-field="particular" class="dropdown-input" onchange="updateStatementHead(this, ${rowCounter})">
                ${dropdownOptions}
            </select>
        </td>
        <td class="input-cell input-cell-left"><input type="text" data-field="statementHead" value="${asset ? asset.statementHead : ''}" placeholder="Enter head" style="text-align: left;"></td>
        <td class="input-cell"><input type="text" data-field="costOpening" value="${asset && asset.costOpening !== '' ? asset.costOpening : ''}" placeholder="-" oninput="formatNumber(this); calculateRow(${rowCounter}); calculateAll()"></td>
        <td class="input-cell"><input type="text" data-field="costAddition" value="${asset && asset.costAddition !== '' ? asset.costAddition : ''}" placeholder="-" oninput="formatNumber(this); calculateRow(${rowCounter}); calculateAll()"></td>
        <td class="input-cell"><input type="text" data-field="costDisposal" value="${asset && asset.costDisposal !== '' ? asset.costDisposal : ''}" placeholder="-" oninput="formatNumber(this); calculateRow(${rowCounter}); calculateAll()"></td>
        <td class="number-cell calculated" data-field="costClosing">-</td>
        <td class="input-cell"><input type="text" data-field="rate" value="${asset ? asset.rate : ''}" placeholder="0%" oninput="formatNumber(this); updateRateDisplay(this); calculateRow(${rowCounter}); calculateAll()" onblur="updateRateDisplay(this)" style="text-align: center;"></td>
        <td class="input-cell"><input type="text" data-field="depOpening" value="${asset && asset.depOpening !== '' ? asset.depOpening : ''}" placeholder="-" oninput="formatNumber(this); calculateRow(${rowCounter}); calculateAll()"></td>
        <td class="input-cell"><input type="text" data-field="depCharged" value="${asset && asset.depCharged !== '' ? asset.depCharged : ''}" placeholder="-" readonly style="background-color: #e8f5e9; cursor: not-allowed;" title="Auto-calculated using Reducing Balance Method"></td>
        <td class="input-cell"><input type="text" data-field="depAdjustment" value="${asset && asset.depAdjustment !== '' ? asset.depAdjustment : ''}" placeholder="-" oninput="formatNumber(this); calculateRow(${rowCounter}); calculateAll()"></td>
        <td class="number-cell calculated" data-field="depClosing">-</td>
        <td class="number-cell calculated" data-field="wdvCurrent">-</td>
        <td class="number-cell calculated" data-field="wdvPrevious">-</td>
        <td class="center-cell"><button class="delete-btn" onclick="deleteRow(${rowCounter})">Delete</button></td>
    `;

    tbody.appendChild(row);

    // Apply existing column widths to new row
    const headerRow = document.querySelector('thead tr:last-child');
    const newRowCells = row.children;

    for (let i = 0; i < headerRow.children.length && i < newRowCells.length; i++) {
        const headerCell = headerRow.children[i];
        const width = headerCell.style.width;
        if (width) {
            newRowCells[i].style.width = width;
        }
    }

    rowCounter++;
    calculateRow(rowCounter - 1);
    calculateAll();
}

function deleteRow(id) {
    const row = document.getElementById(`row-${id}`);
    if (row) {
        row.remove();
        renumberRows();
        calculateAll();
    }
}

function renumberRows() {
    const tbody = document.getElementById('dataRows');
    const rows = tbody.children;
    for (let i = 0; i < rows.length; i++) {
        rows[i].children[0].textContent = i + 1;
    }
}

// Calculation Functions
function calculateRow(id) {
    const row = document.getElementById(`row-${id}`);
    if (!row) return;

    const inputs = row.querySelectorAll('input');
    const values = {};

    inputs.forEach(input => {
        const field = input.getAttribute('data-field');
        if (field) {
            values[field] = parseValue(input.value);
        }
    });

    // Also check for select elements (dropdowns)
    const selects = row.querySelectorAll('select');
    selects.forEach(select => {
        const field = select.getAttribute('data-field');
        if (field) {
            values[field] = select.value;
        }
    });

    // Calculate Cost Closing = Opening + Addition - Disposal
    const costClosing = values.costOpening + values.costAddition - values.costDisposal;
    const costClosingElement = row.querySelector('[data-field="costClosing"]');
    if (costClosingElement) {
        costClosingElement.textContent = formatDisplay(costClosing);
    }

    // Calculate WDV at start of year (Opening Cost - Opening Accumulated Depreciation)
    const wdvStartOfYear = values.costOpening - values.depOpening;

    // AUTO-CALCULATE Depreciation using Reducing Balance Method
    // Formula: Depreciation = WDV at Start × Rate%
    // Only calculate if WDV at start is POSITIVE and Rate > 0
    let depCharged = 0;

    if (values.rate > 0 && wdvStartOfYear > 0) {
        // Calculate depreciation on opening WDV (before any additions/disposals)
        depCharged = Math.round(wdvStartOfYear * (values.rate / 100));
    }
    // If WDV is negative or zero, or rate = 0%: no depreciation charged

    // Update the depCharged input field with calculated value
    const depChargedInput = row.querySelector('[data-field="depCharged"]');
    if (depChargedInput) {
        depChargedInput.value = depCharged > 0 ? depCharged : '';
        values.depCharged = depCharged;
    }

    // Calculate Depreciation Closing
    // IMPORTANT: Adjustment is ADDED (not subtracted) when removing accumulated dep on disposal
    // Formula: Dep Closing = Opening + Charged + Adjustment
    const depClosing = values.depOpening + depCharged + values.depAdjustment;
    const depClosingElement = row.querySelector('[data-field="depClosing"]');
    if (depClosingElement) {
        depClosingElement.textContent = formatDisplay(depClosing);
    }

    // Calculate WDV Current = Cost Closing - Dep Closing
    const wdvCurrent = costClosing - depClosing;
    const wdvCurrentElement = row.querySelector('[data-field="wdvCurrent"]');
    if (wdvCurrentElement) {
        wdvCurrentElement.textContent = formatDisplay(wdvCurrent);
    }

    // Calculate WDV Previous (at start of year) = Cost Opening - Dep Opening  
    const wdvPrevious = values.costOpening - values.depOpening;
    const wdvPreviousElement = row.querySelector('[data-field="wdvPrevious"]');
    if (wdvPreviousElement) {
        wdvPreviousElement.textContent = formatDisplay(wdvPrevious);
    }

    // Update breakdown calculations when individual rows change
    calculateBreakdown();
}

function calculateAll() {
    const tbody = document.getElementById('dataRows');
    const rows = tbody.children;

    let totals = {
        costOpening: 0, costAddition: 0, costDisposal: 0, costClosing: 0,
        depOpening: 0, depCharged: 0, depAdjustment: 0, depClosing: 0,
        wdvCurrent: 0, wdvPrevious: 0
    };

    // Calculate row totals
    for (let row of rows) {
        const inputs = row.querySelectorAll('input');
        inputs.forEach(input => {
            const field = input.getAttribute('data-field');
            if (field && totals.hasOwnProperty(field)) {
                totals[field] += parseValue(input.value);
            }
        });

        // Also check for select elements (dropdowns)
        const selects = row.querySelectorAll('select');
        selects.forEach(select => {
            const field = select.getAttribute('data-field');
            if (field && totals.hasOwnProperty(field)) {
                // For dropdowns, we don't add to totals, just capture the value
            }
        });

        const costClosingElement = row.querySelector('[data-field="costClosing"]');
        const depClosingElement = row.querySelector('[data-field="depClosing"]');
        const wdvCurrentElement = row.querySelector('[data-field="wdvCurrent"]');
        const wdvPreviousElement = row.querySelector('[data-field="wdvPrevious"]');

        const costClosing = costClosingElement ? parseValue(costClosingElement.textContent.replace(/,/g, '').replace(/\(/g, '-').replace(/\)/g, '')) : 0;
        const depClosing = depClosingElement ? parseValue(depClosingElement.textContent.replace(/,/g, '').replace(/\(/g, '-').replace(/\)/g, '')) : 0;
        const wdvCurrent = wdvCurrentElement ? parseValue(wdvCurrentElement.textContent.replace(/,/g, '').replace(/\(/g, '-').replace(/\)/g, '')) : 0;
        const wdvPrevious = wdvPreviousElement ? parseValue(wdvPreviousElement.textContent.replace(/,/g, '').replace(/\(/g, '-').replace(/\)/g, '')) : 0;

        totals.costClosing += costClosing;
        totals.depClosing += depClosing;
        totals.wdvCurrent += wdvCurrent;
        totals.wdvPrevious += wdvPrevious;
    }

    // Update current year totals
    document.getElementById('totalCostOpening').textContent = formatDisplay(totals.costOpening);
    document.getElementById('totalCostAddition').textContent = formatDisplay(totals.costAddition);
    document.getElementById('totalCostDisposal').textContent = formatDisplay(totals.costDisposal);
    document.getElementById('totalCostClosing').textContent = formatDisplay(totals.costClosing);
    document.getElementById('totalDepOpening').textContent = formatDisplay(totals.depOpening);
    document.getElementById('totalDepCharged').textContent = formatDisplay(totals.depCharged);
    document.getElementById('totalDepAdjustment').textContent = formatDisplay(totals.depAdjustment);
    document.getElementById('totalDepClosing').textContent = formatDisplay(totals.depClosing);
    document.getElementById('totalWDVCurrent').textContent = formatDisplay(totals.wdvCurrent);
    document.getElementById('totalWDVPrevious').textContent = formatDisplay(totals.wdvPrevious);

    // Calculate previous year totals
    const prevCostOpening = parseValue(document.getElementById('prevCostOpening').value);
    const prevCostAddition = parseValue(document.getElementById('prevCostAddition').value);
    const prevCostDisposal = parseValue(document.getElementById('prevCostDisposal').value);
    const prevCostClosing = prevCostOpening + prevCostAddition - prevCostDisposal;

    const prevDepOpening = parseValue(document.getElementById('prevDepOpening').value);
    const prevDepCharged = parseValue(document.getElementById('prevDepCharged').value);
    const prevDepAdjustment = parseValue(document.getElementById('prevDepAdjustment').value);

    // IMPORTANT: Previous year closing should match current year opening!
    // Formula: Dep Closing = Opening + Charged + Adjustment
    const prevDepClosing = prevDepOpening + prevDepCharged + prevDepAdjustment;

    // WDV Current Year (30 June 2024) = Cost Closing - Dep Closing (AUTO-CALCULATED)
    const prevWDVCurrent = prevCostClosing - prevDepClosing;

    // WDV Previous Year (01 Jul 2023) = Cost Opening - Dep Opening (AUTO-CALCULATED)
    const prevWDVPrevious = prevCostOpening - prevDepOpening;

    document.getElementById('prevCostClosing').textContent = formatDisplay(prevCostClosing);
    document.getElementById('prevDepClosing').textContent = formatDisplay(prevDepClosing);
    document.getElementById('prevWDVCurrent').textContent = formatDisplay(prevWDVCurrent);
    document.getElementById('prevWDVPrevious').textContent = formatDisplay(prevWDVPrevious);

    // Calculate breakdown using new logic
    calculateBreakdown();
}

// Administrative Expense Display Update
function updateAdminDisplay() {
    const input = document.getElementById('breakdown2Input');
    const value = parseValue(input.value);
    
    // Update the input display with formatted value when not focused
    if (document.activeElement !== input) {
        if (value === 0) {
            input.value = '';
            input.placeholder = '-';
        } else if (value < 0) {
            input.value = '(' + Math.abs(value).toLocaleString('en-US') + ')';
        } else {
            input.value = value.toLocaleString('en-US');
        }
    }
}

// Show raw numeric value when editing
function showRawValue(input) {
    const value = parseValue(input.value);
    if (value !== 0) {
        input.value = value.toString();
    } else {
        input.value = '';
    }
    input.select();
}

// Breakdown Calculation Function
function calculateBreakdown() {
    // Get the total depreciation charged from all assets
    const tbody = document.getElementById('dataRows');
    const rows = tbody.children;

    let totalDepCharged = 0;
    for (let row of rows) {
        const depChargedInput = row.querySelector('[data-field="depCharged"]');
        if (depChargedInput) {
            totalDepCharged += parseValue(depChargedInput.value);
        }
    }

    // Get user input for administrative expenses
    const adminExpenseInput = document.getElementById('breakdown2Input');
    const adminExpense = adminExpenseInput ? parseValue(adminExpenseInput.value) : 0;

    // Calculate cost of service using your logic:
    // Cost of Service = Total Charged - Administrative Expenses
    const costOfService = totalDepCharged - adminExpense;

    // Calculate the breakdown total using normal addition:
    // Total = Cost of Service + Administrative Expenses
    // This creates a dynamic total that changes with user input
    const breakdownTotal = costOfService + adminExpense;

    // Update the display values
    document.getElementById('breakdown1Value').textContent = formatDisplay(costOfService);
    document.getElementById('breakdownTotal').textContent = formatDisplay(breakdownTotal);
    
    // Update admin expense display
    updateAdminDisplay();
}

// Header Management Functions
function updateHeaders() {
    document.getElementById('displayCompanyName').textContent = document.getElementById('companyName').value;
    document.getElementById('displayAddress').textContent = document.getElementById('companyAddress').value;
    document.getElementById('displayTitle').textContent = document.getElementById('reportTitle').value;
    document.getElementById('displayAnnexure').textContent = document.getElementById('annexure').value;
    document.getElementById('displayAsAtDate').textContent = document.getElementById('asAtDate').value;

    const yearStart = document.getElementById('yearStart').value;
    const yearEnd = document.getElementById('yearEnd').value;

    document.querySelectorAll('.year-start').forEach(el => el.textContent = yearStart);
    document.querySelectorAll('.year-end').forEach(el => el.textContent = yearEnd);

    alert('✅ Headers updated successfully!');
}

function clearAllData() {
    if (confirm('⚠️ Are you sure you want to clear all data? This cannot be undone.')) {
        document.getElementById('dataRows').innerHTML = '';
        rowCounter = 0;
        calculateAll();
        alert('✅ All data cleared!');
    }
}

// Column Resizing Functionality
let isResizing = false;
let currentResizer = null;
let startX = 0;
let startWidth = 0;

function initializeColumnResizing() {
    const resizers = document.querySelectorAll('.resizer');

    resizers.forEach(resizer => {
        resizer.addEventListener('mousedown', function (e) {
            isResizing = true;
            currentResizer = resizer;
            startX = e.clientX;

            const th = resizer.parentElement;
            startWidth = parseInt(document.defaultView.getComputedStyle(th).width, 10);

            document.body.classList.add('resizing');
            e.preventDefault();
        });
    });

    document.addEventListener('mousemove', function (e) {
        if (!isResizing) return;

        const th = currentResizer.parentElement;
        const width = startWidth + e.clientX - startX;

        // Set minimum width to prevent columns from becoming too small
        const minWidth = 40;
        if (width > minWidth) {
            th.style.width = width + 'px';

            // Update all cells in this column to match the new width
            const table = th.closest('table');
            const columnIndex = Array.from(th.parentElement.children).indexOf(th);
            updateColumnWidth(table, columnIndex, width);
        }
    });

    document.addEventListener('mouseup', function () {
        if (isResizing) {
            isResizing = false;
            currentResizer = null;
            document.body.classList.remove('resizing');
        }
    });
}

function updateColumnWidth(table, columnIndex, width) {
    // Update all rows in the table to match the column width
    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const cell = row.children[columnIndex];
        if (cell) {
            cell.style.width = width + 'px';
        }
    });
}

// Double-click to auto-fit column width
function initializeAutoFit() {
    const resizers = document.querySelectorAll('.resizer');

    resizers.forEach(resizer => {
        resizer.addEventListener('dblclick', function (e) {
            const th = resizer.parentElement;
            const table = th.closest('table');
            const columnIndex = Array.from(th.parentElement.children).indexOf(th);

            // Calculate optimal width based on content
            let maxWidth = 0;
            const rows = table.querySelectorAll('tr');

            rows.forEach(row => {
                const cell = row.children[columnIndex];
                if (cell) {
                    // Create a temporary element to measure text width
                    const temp = document.createElement('div');
                    temp.style.position = 'absolute';
                    temp.style.visibility = 'hidden';
                    temp.style.whiteSpace = 'nowrap';
                    temp.style.font = window.getComputedStyle(cell).font;
                    temp.textContent = cell.textContent || cell.innerText;
                    document.body.appendChild(temp);

                    const textWidth = temp.offsetWidth + 20; // Add padding
                    maxWidth = Math.max(maxWidth, textWidth);

                    document.body.removeChild(temp);
                }
            });

            // Set minimum and maximum widths
            const minWidth = 60;
            const maxAllowedWidth = 300;
            const optimalWidth = Math.min(Math.max(maxWidth, minWidth), maxAllowedWidth);

            th.style.width = optimalWidth + 'px';
            updateColumnWidth(table, columnIndex, optimalWidth);

            e.preventDefault();
            e.stopPropagation();
        });
    });
}

// Add real-time update functionality for company information
function initializeCompanyInfoUpdates() {
    // Add event listeners for real-time updates
    document.getElementById('companyName').addEventListener('input', function() {
        document.getElementById('displayCompanyName').textContent = this.value;
    });

    document.getElementById('companyAddress').addEventListener('input', function() {
        document.getElementById('displayAddress').textContent = this.value;
    });

    document.getElementById('reportTitle').addEventListener('input', function() {
        document.getElementById('displayTitle').textContent = this.value;
    });

    document.getElementById('annexure').addEventListener('input', function() {
        document.getElementById('displayAnnexure').textContent = this.value;
    });

    document.getElementById('asAtDate').addEventListener('input', function() {
        document.getElementById('displayAsAtDate').textContent = this.value;
    });

    document.getElementById('yearStart').addEventListener('input', function() {
        const yearStart = this.value;
        document.querySelectorAll('.year-start').forEach(el => el.textContent = yearStart);
    });

    document.getElementById('yearEnd').addEventListener('input', function() {
        const yearEnd = this.value;
        document.querySelectorAll('.year-end').forEach(el => el.textContent = yearEnd);
    });
}

// Initialize the application
window.onload = function () {
    assets.forEach(asset => addRow(asset));
    updateHeaders();
    initializeColumnResizing();
    initializeAutoFit();
    initializeCompanyInfoUpdates(); // Add this line
    calculateBreakdown();
};