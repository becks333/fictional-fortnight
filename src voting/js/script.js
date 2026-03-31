"use strict";

// ====================== LOGIN ======================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", e => {
        e.preventDefault();

        const id = document.getElementById("studentId").value.trim();
        const pass = document.getElementById("password").value.trim();
        const loginError = document.getElementById("loginError");

        const users = JSON.parse(localStorage.getItem("users")) || {};

        if (id === "admin" && pass === "1234") {
            window.location.href = "admin.html";
        } else if (users[id] && users[id].password === pass) {
            // Store logged-in student info
            localStorage.setItem("currentUser", id);
            localStorage.setItem("currentStudent", JSON.stringify(users[id]));
            window.location.href = "dashboard.html";
        } else {
            loginError.textContent = "Invalid login details!";
        }
    });
}

// ====================== REGISTER ======================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", e => {
        e.preventDefault();

        const regId = document.getElementById("regId").value.trim();
        const fullName = document.getElementById("fullName").value.trim();
        const faculty = document.getElementById("faculty").value.trim();
        const department = document.getElementById("department").value.trim();
        const regPass = document.getElementById("regPass").value.trim();
        const regMsg = document.getElementById("regMsg");

        let users = JSON.parse(localStorage.getItem("users")) || {};

        if (users[regId]) {
            regMsg.textContent = "User already exists!";
            return;
        }

        // Store full student details
        users[regId] = {
            password: regPass,
            fullName: fullName,
            faculty: faculty,
            department: department
        };

        localStorage.setItem("users", JSON.stringify(users));

        regMsg.textContent = "Registration successful! Redirecting to login...";
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);
    });
}

// ====================== DASHBOARD BUTTONS ======================
function startVoting() {
    window.location.href = "vote.html";
}

function logout() {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentStudent");
    window.location.href = "index.html";
}

const startBtn = document.getElementById("startVotingBtn");
if (startBtn) startBtn.addEventListener("click", startVoting);

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) logoutBtn.addEventListener("click", logout);

// ====================== DISPLAY STUDENT INFO ======================
const currentStudent = JSON.parse(localStorage.getItem("currentStudent"));
const currentUser = localStorage.getItem("currentUser");

if (currentStudent) {
    const welcomeNameEl = document.getElementById("welcomeName");
    const studentNameEl = document.getElementById("studentName");
    const studentIDEl = document.getElementById("studentID");
    const studentFacultyEl = document.getElementById("studentFaculty");
    const studentDeptEl = document.getElementById("studentDept");
    const voteStatusEl = document.getElementById("voteStatus");

    if (welcomeNameEl) welcomeNameEl.textContent = currentStudent.fullName;
    if (studentNameEl) studentNameEl.textContent = currentStudent.fullName;
    if (studentIDEl) studentIDEl.textContent = currentUser;
    if (studentFacultyEl) studentFacultyEl.textContent = currentStudent.faculty;
    if (studentDeptEl) studentDeptEl.textContent = currentStudent.department;

    const votedUsers = JSON.parse(localStorage.getItem("votedUsers")) || [];
    if (voteStatusEl) {
        voteStatusEl.textContent = votedUsers.includes(currentUser)
            ? "Already voted"
            : "Not voted yet";
    }
} else {
    console.warn("No student info found in localStorage.");
}

// ====================== CARD HIGHLIGHT ======================
document.querySelectorAll('.card input').forEach(input => {
    input.addEventListener('change', () => {
        const name = input.name;
        document.querySelectorAll(`input[name="${name}"]`).forEach(i => {
            i.closest('.card').classList.remove('selected');
        });
        input.closest('.card').classList.add('selected');
    });
});

// ====================== VOTING ======================
const voteForm = document.getElementById("voteForm");

if (voteForm) {
    voteForm.addEventListener("submit", e => {
        e.preventDefault();
        const voteError = document.getElementById("voteError");
        const president = document.querySelector('input[name="president"]:checked');
        const vp = document.querySelector('input[name="vp"]:checked');

        if (!president || !vp) {
            voteError.textContent = "Vote all positions!";
            return;
        }

        let votes = JSON.parse(localStorage.getItem("votes")) || { president: {}, vp: {} };
        const votedUsers = JSON.parse(localStorage.getItem("votedUsers")) || [];

        if (votedUsers.includes(currentUser)) {
            voteError.textContent = "You have already voted!";
            return;
        }

        votes.president[president.value] = (votes.president[president.value] || 0) + 1;
        votes.vp[vp.value] = (votes.vp[vp.value] || 0) + 1;

        localStorage.setItem("votes", JSON.stringify(votes));

        votedUsers.push(currentUser);
        localStorage.setItem("votedUsers", JSON.stringify(votedUsers));

        alert("Vote submitted successfully!");
        voteForm.querySelector("button").disabled = true;

        // Update vote status
        const voteStatusEl = document.getElementById("voteStatus");
        if (voteStatusEl) voteStatusEl.textContent = "Already voted";
    });
}

// ====================== RESULTS ======================
const presResults = document.getElementById("presResults");
const vpResults = document.getElementById("vpResults");

if (presResults && vpResults) {
    let votes = JSON.parse(localStorage.getItem("votes")) || { president: {}, vp: {} };

    presResults.innerHTML = "";
    vpResults.innerHTML = "";

    for (let c in votes.president) presResults.innerHTML += `<li>${c}: ${votes.president[c]}</li>`;
    for (let c in votes.vp) vpResults.innerHTML += `<li>${c}: ${votes.vp[c]}</li>`;
}

// ====================== CLEAR RESULTS ======================
function clearResults() {
    localStorage.removeItem("votes");
    localStorage.removeItem("votedUsers");
    location.reload();
}

// ====================== COUNTDOWN ======================
const countdownEl = document.getElementById("countdown");

if (countdownEl) {
    const endDate = new Date("March 30, 2026 23:59:59").getTime();

    const timer = setInterval(() => {
        const now = new Date().getTime();
        const distance = endDate - now;

        if (distance < 0) {
            clearInterval(timer);
            countdownEl.innerHTML = "Voting Closed";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

        countdownEl.innerHTML = `${days}d ${hours}h ${minutes}m`;
    }, 1000);
}