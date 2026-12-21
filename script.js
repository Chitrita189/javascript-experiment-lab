
// ==========================================
// STUDENT RECORD EXPLORER
// ==========================================

// Sample student records
const sampleStudents = [
    { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
    { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 }
];

let students = [...sampleStudents];

// ==========================================
// NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

const pageNames = {
    dashboard: "Dashboard",
    students: "All Students",
    add: "Add Student",
    files: "Import / Export",
    about: "About Project"
};

function showPage(pageName) {
    pages.forEach(page => {
        page.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    const selectedLink = document.querySelector(
        `.nav-link[data-page="${pageName}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    pageTitle.textContent = pageNames[pageName];

    if (pageName === "students") {
        displayStudents();
    }

    if (pageName === "dashboard") {
        updateDashboard();
    }
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});

// Buttons that navigate to another section
document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

// ==========================================
// GRADE CALCULATION
// ==========================================

function getGrade(mark) {
    if (mark >= 90) return "A+";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";
    return "Needs practice";
}

// ==========================================
// STATISTICS
// ==========================================

function calculateAverage() {
    if (students.length === 0) return 0;

    const total = students.reduce(
        (sum, student) => sum + student.mark, 0
    );

    return (total / students.length).toFixed(2);
}

function findHighest() {
    if (students.length === 0) return 0;

    const marks = students.map(student => student.mark);

    return Math.max(...marks);
}

function updateStatistics() {
    document.getElementById("total").textContent = students.length;
    document.getElementById("average").textContent = calculateAverage();
    document.getElementById("highest").textContent = findHighest();
}

// ==========================================
// DISPLAY STUDENTS
// ==========================================

function createStudentRow(student, showDelete = false) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;

    const subjectCell = document.createElement("td");
    subjectCell.textContent = student.subject;

    const markCell = document.createElement("td");
    markCell.textContent = student.mark;

    const gradeCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "grade-badge";
    badge.textContent = getGrade(student.mark);
    gradeCell.appendChild(badge);

    row.append(nameCell, subjectCell, markCell, gradeCell);

    if (showDelete) {
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.id = student.id;

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
    }

    return row;
}

function displayStudents(filteredStudents = students) {
    const studentList = document.getElementById("studentList");
    const emptyMessage = document.getElementById("emptyMessage");

    studentList.innerHTML = "";

    filteredStudents.forEach(student => {
        studentList.appendChild(createStudentRow(student, true));
    });

    emptyMessage.textContent =
        filteredStudents.length === 0
            ? "No student records found."
            : "";

    updateStatistics();
}

function updateDashboard() {
    updateStatistics();

    const dashboardList = document.getElementById("dashboardList");
    dashboardList.innerHTML = "";

    const recentStudents = students.slice(-5).reverse();

    recentStudents.forEach(student => {
        dashboardList.appendChild(createStudentRow(student));
    });

    if (recentStudents.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No student records available.";
        row.appendChild(cell);
        dashboardList.appendChild(row);
    }
}

// ==========================================
// MESSAGE
// ==========================================

function showMessage(message) {
    const messageBox = document.getElementById("message");

    messageBox.textContent = message;
    messageBox.style.display = "block";

    setTimeout(() => {
        messageBox.style.display = "none";
    }, 2500);
}

// ==========================================
// ADD STUDENT
// ==========================================

const studentForm = document.getElementById("studentForm");

studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const mark = Number(document.getElementById("mark").value);

    if (!name || !subject || !Number.isInteger(mark) || mark < 0 || mark > 100) {
        showMessage("Please enter valid student details.");
        return;
    }

    const newStudent = {
        id: Date.now(),
        name: name,
        subject: subject,
        mark: mark
    };

    students.push(newStudent);

    studentForm.reset();

    document.getElementById("searchInput").value = "";

    updateDashboard();
    displayStudents();

    showPage("students");
    showMessage("Student added successfully!");
});

// ==========================================
// SEARCH STUDENTS
// ==========================================

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function() {
    const searchText = searchInput.value.trim().toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchText) ||
        student.subject.toLowerCase().includes(searchText)
    );

    displayStudents(filteredStudents);
});

// ==========================================
// DELETE STUDENT
// ==========================================

document.getElementById("studentList").addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const studentId = Number(event.target.dataset.id);

        students = students.filter(student => student.id !== studentId);

        displayStudents();
        updateDashboard();

        showMessage("Student record deleted.");
    }
});

// ==========================================
// EXPORT JSON
// ==========================================

document.getElementById("exportBtn").addEventListener("click", function() {
    const jsonData = JSON.stringify(students, null, 2);

    const blob = new Blob([jsonData], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.json";

    link.click();

    URL.revokeObjectURL(url);

    showMessage("Records exported successfully!");
});

// ==========================================
// VALIDATE IMPORTED RECORDS
// ==========================================

function validateRecords(records) {
    if (!Array.isArray(records)) return false;

    const ids = new Set();

    return records.every(student => {
        if (!student || typeof student !== "object" || Array.isArray(student)) {
            return false;
        }

        const valid =
            Number.isSafeInteger(student.id) &&
            student.id > 0 &&
            typeof student.name === "string" &&
            student.name.trim().length > 0 &&
            typeof student.subject === "string" &&
            student.subject.trim().length > 0 &&
            Number.isInteger(student.mark) &&
            student.mark >= 0 &&
            student.mark <= 100 &&
            !ids.has(student.id);

        if (valid) {
            ids.add(student.id);
        }

        return valid;
    });
}

// ==========================================
// IMPORT JSON
// ==========================================

document.getElementById("importFile").addEventListener("change", async function(event) {
    const file = event.target.files[0];

    if (!file) return;

    try {
        const fileContent = await file.text();
        const importedRecords = JSON.parse(fileContent);

        if (!validateRecords(importedRecords)) {
            throw new Error("Invalid student record format.");
        }

        students = importedRecords.map(student => ({
            ...student,
            name: student.name.trim(),
            subject: student.subject.trim()
        }));

        updateDashboard();
        displayStudents();

        showMessage("Records imported successfully!");

    } catch (error) {
        showMessage("Import failed. Please select a valid JSON file.");
    }

    event.target.value = "";
});

// ==========================================
// RESET RECORDS
// ==========================================

document.getElementById("resetBtn").addEventListener("click", function() {
    const confirmReset = confirm(
        "Are you sure you want to restore the original sample records?"
    );

    if (!confirmReset) return;

    students = [...sampleStudents];

    document.getElementById("searchInput").value = "";

    updateDashboard();
    displayStudents();

    showMessage("Sample records restored.");
});

// ==========================================
// INITIAL DISPLAY
// ==========================================

updateDashboard();
displayStudents();
