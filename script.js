
// ==========================================
// STUDENT RECORD EXPLORER
// ==========================================

// LOCAL STORAGE

const STORAGE_KEY = "studentHubRecords";

function loadStudents() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) return [];

        const records = JSON.parse(savedData);

        return validateRecords(records) ? records : [];
    } catch (error) {
        return [];
    }
}

let students = loadStudents();

function saveStudents() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        return true;
    } catch (error) {
        showMessage("Unable to save records in this browser.");
        return false;
    }
}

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

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    const selectedLink = document.querySelector(
        `.nav-link[data-page="${pageName}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    pageTitle.textContent = pageNames[pageName];

    if (pageName === "dashboard") {
        updateDashboard();
    }

    if (pageName === "students") {
        displayStudents();
    }
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});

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
    if (students.length === 0) return "0.00";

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

    document.getElementById("average").textContent =
        calculateAverage();

    document.getElementById("highest").textContent =
        findHighest();
}

// ==========================================
// STUDENT TABLE
// ==========================================

function createStudentRow(student, showActions = false) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;

    const subjectCell = document.createElement("td");
    subjectCell.textContent = student.subject;

    const markCell = document.createElement("td");
    markCell.textContent = student.mark;

    const gradeCell = document.createElement("td");

    const gradeBadge = document.createElement("span");
    gradeBadge.className = "grade-badge";
    gradeBadge.textContent = getGrade(student.mark);

    gradeCell.appendChild(gradeBadge);

    row.append(
        nameCell,
        subjectCell,
        markCell,
        gradeCell
    );

    if (showActions) {
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.id = student.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.id = student.id;

        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);
    }

    return row;
}

function displayStudents(filteredStudents = students) {
    const studentList = document.getElementById("studentList");
    const emptyMessage = document.getElementById("emptyMessage");

    studentList.innerHTML = "";

    filteredStudents.forEach(student => {
        studentList.appendChild(
            createStudentRow(student, true)
        );
    });

    emptyMessage.textContent =
        filteredStudents.length === 0
            ? "No student records found. Add a student to get started."
            : "";

    updateStatistics();
}

function updateDashboard() {
    updateStatistics();

    const dashboardList = document.getElementById("dashboardList");

    dashboardList.innerHTML = "";

    const recentStudents = students.slice(-5).reverse();

    recentStudents.forEach(student => {
        dashboardList.appendChild(
            createStudentRow(student)
        );
    });

    if (recentStudents.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No student records yet. Add your first student.";

        row.appendChild(cell);
        dashboardList.appendChild(row);
    }
}

// ==========================================
// NOTIFICATION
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

    if (
        !name ||
        !subject ||
        !Number.isInteger(mark) ||
        mark < 0 ||
        mark > 100
    ) {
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

    if (!saveStudents()) {
        students.pop();
        return;
    }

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
// EDIT AND DELETE STUDENTS
// ==========================================

document.getElementById("studentList").addEventListener(
    "click",
    function(event) {

        const studentId = Number(event.target.dataset.id);

        if (!studentId) return;

        if (event.target.classList.contains("delete-btn")) {

            const confirmed = confirm(
                "Are you sure you want to delete this student?"
            );

            if (!confirmed) return;

            const previousStudents = [...students];

            students = students.filter(
                student => student.id !== studentId
            );

            if (!saveStudents()) {
                students = previousStudents;
                return;
            }

            displayStudents();
            updateDashboard();

            showMessage("Student deleted successfully!");
        }

        if (event.target.classList.contains("edit-btn")) {

            const student = students.find(
                item => item.id === studentId
            );

            if (!student) return;

            const newName = prompt(
                "Enter student name:",
                student.name
            );

            if (newName === null) return;

            const newSubject = prompt(
                "Enter subject:",
                student.subject
            );

            if (newSubject === null) return;

            const newMark = prompt(
                "Enter mark (0-100):",
                student.mark
            );

            if (newMark === null) return;

            const name = newName.trim();
            const subject = newSubject.trim();
            const mark = Number(newMark);

            if (
                !name ||
                !subject ||
                !Number.isInteger(mark) ||
                mark < 0 ||
                mark > 100
            ) {
                showMessage("Please enter valid details.");
                return;
            }

            const previousStudents = students.map(item => ({ ...item }));

            student.name = name;
            student.subject = subject;
            student.mark = mark;

            if (!saveStudents()) {
                students = previousStudents;
                return;
            }

            displayStudents();
            updateDashboard();

            showMessage("Student updated successfully!");
        }
    }
);

// ==========================================
// EXPORT JSON
// ==========================================

document.getElementById("exportBtn").addEventListener(
    "click",
    function() {

        const jsonData = JSON.stringify(students, null, 2);

        const blob = new Blob([jsonData], {
            type: "application/json"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "student-records.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showMessage("Records exported successfully!");
    }
);

// ==========================================
// VALIDATE IMPORTED RECORDS
// ==========================================

function validateRecords(records) {
    if (!Array.isArray(records)) return false;

    const ids = new Set();

    return records.every(student => {

        if (
            !student ||
            typeof student !== "object" ||
            Array.isArray(student)
        ) {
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

document.getElementById("importFile").addEventListener(
    "change",
    async function(event) {

        const file = event.target.files[0];

        if (!file) return;

        try {
            const fileContent = await file.text();

            const importedRecords = JSON.parse(fileContent);

            if (!validateRecords(importedRecords)) {
                throw new Error("Invalid file format.");
            }

            const previousStudents = students;

            students = importedRecords.map(student => ({
                ...student,
                name: student.name.trim(),
                subject: student.subject.trim()
            }));

            if (!saveStudents()) {
                students = previousStudents;
                throw new Error("Unable to save imported records.");
            }

            updateDashboard();
            displayStudents();

            showMessage("Records imported successfully!");

        } catch (error) {
            showMessage(
                "Import failed. Please select a valid JSON file."
            );
        }

        event.target.value = "";
    }
);

// ==========================================
// CLEAR ALL RECORDS
// ==========================================

document.getElementById("resetBtn").addEventListener(
    "click",
    function() {

        const confirmed = confirm(
            "Are you sure you want to delete all student records?"
        );

        if (!confirmed) return;

        const previousStudents = students;

        students = [];

        if (!saveStudents()) {
            students = previousStudents;
            return;
        }

        document.getElementById("searchInput").value = "";

        updateDashboard();
        displayStudents();

        showMessage("All student records cleared.");
    }
);

// ==========================================
// INITIAL DISPLAY
// ==========================================

updateDashboard();
displayStudents();
