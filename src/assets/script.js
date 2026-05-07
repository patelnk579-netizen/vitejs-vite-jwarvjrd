const TOTAL_SEATS = 60;
let students = JSON.parse(localStorage.getItem('libData')) || {};

const seatGrid = document.getElementById('seatGrid');
const tableBody = document.getElementById('tableBody');
const modal = document.getElementById('modal');
const studentForm = document.getElementById('studentForm');

// 1. Calculate Expiry Date
function getExpiryDate(start, days) {
    let d = new Date(start);
    d.setDate(d.getDate() + parseInt(days));
    return d.toISOString().split('T')[0];
}

// 2. Main Logic to check if Paid or Unpaid (Automatic)
function checkSeatStatus(seatNo) {
    const s = students[seatNo];
    if (!s) return 'empty';

    const today = new Date();
    today.setHours(0,0,0,0);
    const expiry = new Date(s.expiryDate);

    // If Expiry date passed OR manually set to Unpaid
    if (today > expiry || s.feesStatus === 'Unpaid') {
        return 'is-unpaid';
    }
    return 'is-paid';
}

// 3. Render Grid
function renderGrid() {
    seatGrid.innerHTML = '';
    for (let i = 1; i <= TOTAL_SEATS; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.innerText = i;
        
        const statusClass = checkSeatStatus(i);
        if (statusClass !== 'empty') {
            seat.classList.add(statusClass);
        }

        seat.onclick = () => openModal(i);
        seatGrid.appendChild(seat);
    }
}

// 4. Render Table
function renderTable(search = '') {
    tableBody.innerHTML = '';
    Object.keys(students).forEach(id => {
        const s = students[id];
        const statusClass = checkSeatStatus(id);
        const statusText = statusClass === 'is-paid' ? 'Paid' : 'Fees Due';

        if (s.name.toLowerCase().includes(search.toLowerCase()) || id.toString() === search) {
            tableBody.innerHTML += `
                <tr>
                    <td><b>${id}</b></td>
                    <td>${s.name}</td>
                    <td>${s.startDate}</td>
                    <td>${s.duration} Days</td>
                    <td>${s.expiryDate}</td>
                    <td style="color: ${statusClass === 'is-paid' ? 'green' : 'red'}; font-weight:bold;">${statusText}</td>
                </tr>
            `;
        }
    });
}

// 5. Modal Management
function openModal(seatNo) {
    document.getElementById('seatId').value = seatNo;
    document.getElementById('modalTitle').innerText = `Seat No: ${seatNo}`;
    
    if (students[seatNo]) {
        const s = students[seatNo];
        document.getElementById('studentName').value = s.name;
        document.getElementById('fatherName').value = s.father;
        document.getElementById('feesAmount').value = s.amount;
        document.getElementById('startDate').value = s.startDate;
        document.getElementById('duration').value = s.duration;
        document.getElementById('feesStatus').value = s.feesStatus;
        document.getElementById('deleteBtn').style.display = 'block';
    } else {
        studentForm.reset();
        document.getElementById('startDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('deleteBtn').style.display = 'none';
    }
    modal.style.display = 'block';
}

function closeModal() { modal.style.display = 'none'; }

// 6. Form Submit
studentForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById('seatId').value;
    const start = document.getElementById('startDate').value;
    const dur = document.getElementById('duration').value;

    students[id] = {
        name: document.getElementById('studentName').value,
        father: document.getElementById('fatherName').value,
        amount: document.getElementById('feesAmount').value,
        startDate: start,
        duration: dur,
        expiryDate: getExpiryDate(start, dur),
        feesStatus: document.getElementById('feesStatus').value
    };

    save();
    closeModal();
};

document.getElementById('deleteBtn').onclick = () => {
    delete students[document.getElementById('seatId').value];
    save();
    closeModal();
};

function save() {
    localStorage.setItem('libData', JSON.stringify(students));
    renderGrid();
    renderTable();
}

document.getElementById('searchInput').oninput = (e) => renderTable(e.target.value);

// Start
renderGrid();
renderTable();