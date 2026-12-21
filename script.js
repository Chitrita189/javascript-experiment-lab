/* ==========================================
   STUDENTHUB - STUDENT RECORD EXPLORER
   Pantone 306 Inspired Theme + Student Report
========================================== */

const STORAGE_KEY = "studentHubRecords";
const THEME_KEY = "studentHubTheme";

let students = [];
let editingStudentId = null;
let toastTimer = null;


// ==========================================
// LOCAL STORAGE
// ==========================================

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

function saveStudents() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        return true;
    } catch (error) {
        showMessage("Unable to save records. Check browser storage.");
        return false;
    }
}


// ==========================================
// THEME MANAGEMENT
// ==========================================

function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";

    document.documentElement.dataset.theme = selectedTheme;

    document.getElementById("themeIcon").textContent =
        selectedTheme === "dark" ? "☀" : "☾";

    document.getElementById("themeText").textContent =
        selectedTheme === "dark" ? "Light mode" : "Dark mode";

    try {
        localStorage.setItem(THEME_KEY, selectedTheme);
    } catch (error) {
        showMessage("Theme preference could not be saved.");
    }
}

function loadTheme() {
    try {
        return localStorage.getItem(THEME_KEY) === "dark"
            ? "dark"
            : "light";
    } catch (error) {
        return "light";
    }
}

document.getElementById("themeToggle").addEventListener("click", function() {
    const currentTheme = document.documentElement.dataset.theme;
    applyTheme(currentTheme === "dark" ? "light" : "dark");
});


// ==========================================
// SIDEBAR AND NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");

const pageNames = {
    dashboard: "Dashboard",
    students: "All Students",
    add: "Add Student",
    files: "Import / Export",
    about: "About Project",
    report: "Student Report"
};

function showPage(pageName) {
    if (!pageNames[pageName]) return;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    const targetPage = document.getElementById(pageName);

    if (!targetPage) return;

    targetPage.classList.add("active");

    const activeLink = document.querySelector(
        `.nav-link[data-page="${pageName}"]`
    );

    if (activeLink) activeLink.classList.add("active");

    pageTitle.textContent = pageNames[pageName];

    if (pageName === "dashboard") {
        updateDashboard();
    }

    if (pageName === "students") {
        filterAndDisplayStudents();
    }

    sidebar.classList.remove("open");
}

function prepareNewStudent() {
    editingStudentId = null;

    document.getElementById("studentForm").reset();

    document.getElementById("formHeading").textContent =
        "Add New Student";

    document.getElementById("saveStudentButton").textContent =
        "Save Student";

    document.getElementById("cancelEditButton").hidden = true;
}

navLinks.forEach(link => {
    link.addEventListener("click", function() {
        if (link.dataset.page === "add") {
            prepareNewStudent();
        }

        showPage(link.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", function() {
        if (button.dataset.go === "add") {
            prepareNewStudent();
        }

        showPage(button.dataset.go);
    });
});

document.getElementById("menuToggle").addEventListener("click", function() {
    sidebar.classList.toggle("open");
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

function getResult(mark) {
    return mark >= 50 ? "Pass" : "Needs improvement";
}


// ==========================================
// STATISTICS
// ==========================================

function calculateAverage() {
    if (students.length === 0) return "0.00";

    const total = students.reduce(
        (sum, student) => sum + student.mark,
        0
    );

    return (total / students.length).toFixed(2);
}

function findHighest() {
    if (students.length === 0) return 0;

    return Math.max(...students.map(student => student.mark));
}

function updateStatistics() {
    document.getElementById("total").textContent = students.length;
    document.getElementById("average").textContent = calculateAverage();
    document.getElementById("highest").textContent = findHighest();
}


// ==========================================
// NOTIFICATIONS
// ==========================================

function showMessage(message) {
    const toast = document.getElementById("message");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}


// ==========================================
// STUDENT TABLE
// ==========================================

function createStudentRow(student, showActions = false) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;
    nameCell.className = "student-name";

    const subjectCell = document.createElement("td");
    subjectCell.textContent = student.subject;

    const markCell = document.createElement("td");
    markCell.textContent = student.mark + " / 100";

    const gradeCell = document.createElement("td");

    const badge = document.createElement("span");
    badge.className = "grade-badge";
    badge.textContent = getGrade(student.mark);

    gradeCell.appendChild(badge);

    row.append(nameCell, subjectCell, markCell, gradeCell);

    if (showActions) {
        const actionCell = document.createElement("td");

        const actions = document.createElement("div");
        actions.className = "action-buttons";

        const reportButton = document.createElement("button");
        reportButton.className = "report-btn";
        reportButton.textContent = "Report";
        reportButton.dataset.id = student.id;

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.id = student.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.id = student.id;

        actions.append(reportButton, editButton, deleteButton);
        actionCell.appendChild(actions);
        row.appendChild(actionCell);
    }

    return row;
}


// ==========================================
// SORT STUDENT RECORDS
// ==========================================

function getSortedStudents(records) {
    const sortMode = document.getElementById("sortSelect").value;
    const sorted = [...records];

    switch (sortMode) {
        case "name-asc":
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;

        case "name-desc":
            sorted.sort((a, b) => b.name.localeCompare(a.name));
            break;

        case "mark-desc":
            sorted.sort((a, b) => b.mark - a.mark);
            break;

        case "mark-asc":
            sorted.sort((a, b) => a.mark - b.mark);
            break;

        case "subject-asc":
            sorted.sort((a, b) => a.subject.localeCompare(b.subject));
            break;

        default:
            sorted.sort((a, b) => b.id - a.id);
    }

    return sorted;
}


// ==========================================
// DISPLAY STUDENTS
// ==========================================

function displayStudents(filteredStudents = students) {
    const studentList = document.getElementById("studentList");
    const emptyMessage = document.getElementById("emptyMessage");

    studentList.innerHTML = "";

    const sortedStudents = getSortedStudents(filteredStudents);

    sortedStudents.forEach(student => {
        studentList.appendChild(createStudentRow(student, true));
    });

    document.getElementById("recordCount").textContent =
        `${filteredStudents.length} of ${students.length} records`;

    if (filteredStudents.length === 0) {
        emptyMessage.textContent = students.length === 0
            ? "No student records yet. Add your first student to get started."
            : "No matching student records found.";
    } else {
        emptyMessage.textContent = "";
    }

    updateStatistics();
}


// ==========================================
// SEARCH AND DISPLAY
// ==========================================

function filterAndDisplayStudents() {
    const searchText = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchText) ||
        student.subject.toLowerCase().includes(searchText)
    );

    displayStudents(filteredStudents);
}

document.getElementById("searchInput").addEventListener("input", function() {
    filterAndDisplayStudents();
});

document.getElementById("sortSelect").addEventListener("change", function() {
    filterAndDisplayStudents();
});


// ==========================================
// DASHBOARD - RECENT STUDENTS
// ==========================================

function updateRecentStudents() {
    const dashboardList = document.getElementById("dashboardList");

    dashboardList.innerHTML = "";

    const recentStudents = [...students]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    recentStudents.forEach(student => {
        dashboardList.appendChild(createStudentRow(student));
    });

    if (recentStudents.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent =
            "No student records yet. Add your first student.";

        row.appendChild(cell);
        dashboardList.appendChild(row);
    }
}


// ==========================================
// GRADE DISTRIBUTION CHART
// ==========================================

function updateGradeChart() {
    const chart = document.getElementById("gradeChart");

    chart.innerHTML = "";

    if (students.length === 0) {
        chart.innerHTML =
            '<p class="chart-empty">Add student records to see grade distribution.</p>';
        return;
    }

    const gradeOrder = ["A+", "A", "B", "C", "D", "Needs practice"];

    const gradeCounts = students.reduce((counts, student) => {
        const grade = getGrade(student.mark);
        counts[grade] = (counts[grade] || 0) + 1;
        return counts;
    }, {});

    gradeOrder.forEach(grade => {
        const count = gradeCounts[grade] || 0;
        const percentage = (count / students.length) * 100;

        const row = document.createElement("div");
        row.className = "grade-row";

        const name = document.createElement("span");
        name.className = "grade-name";
        name.textContent = grade;

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);

        const value = document.createElement("span");
        value.className = "grade-value";
        value.textContent = count;

        row.append(name, track, value);
        chart.appendChild(row);
    });
}


// ==========================================
// SUBJECT STATISTICS CHART
// ==========================================

function updateSubjectChart() {
    const chart = document.getElementById("subjectChart");

    chart.innerHTML = "";

    if (students.length === 0) {
        chart.innerHTML =
            '<p class="chart-empty">Add student records to see subject statistics.</p>';
        return;
    }

    const subjectCounts = {};

    students.forEach(student => {
        const key = student.subject.trim().toLowerCase();

        if (!subjectCounts[key]) {
            subjectCounts[key] = {
                name: student.subject.trim(),
                count: 0
            };
        }

        subjectCounts[key].count++;
    });

    const subjects = Object.values(subjectCounts)
        .sort((a, b) => b.count - a.count);

    subjects.forEach(subject => {
        const percentage = (subject.count / students.length) * 100;

        const row = document.createElement("div");
        row.className = "subject-row";

        const label = document.createElement("div");
        label.className = "subject-label";

        const subjectName = document.createElement("span");
        subjectName.textContent = subject.name;

        const subjectCount = document.createElement("strong");
        subjectCount.textContent = subject.count;

        label.append(subjectName, subjectCount);

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);
        row.append(label, track);
        chart.appendChild(row);
    });
}


// ==========================================
// SUBJECT-WISE AVERAGE MARKS
// ==========================================

function updateSubjectAverages() {
    const container = document.getElementById("subjectAverages");

    container.innerHTML = "";

    if (students.length === 0) {
        const empty = document.createElement("p");
        empty.className = "chart-empty";
        empty.textContent =
            "Add student records to calculate subject-wise averages.";

        container.appendChild(empty);
        return;
    }

    const subjectTotals = {};

    students.forEach(student => {
        const key = student.subject.trim().toLowerCase();

        if (!subjectTotals[key]) {
            subjectTotals[key] = {
                name: student.subject.trim(),
                total: 0,
                count: 0
            };
        }

        subjectTotals[key].total += student.mark;
        subjectTotals[key].count++;
    });

    Object.values(subjectTotals)
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(subject => {
            const average = subject.total / subject.count;

            const card = document.createElement("div");
            card.className = "average-card";

            const name = document.createElement("span");
            name.className = "average-subject";
            name.textContent = subject.name;

            const value = document.createElement("strong");
            value.className = "average-value";
            value.textContent = average.toFixed(2);

            const detail = document.createElement("small");
            detail.textContent =
                subject.count +
                (subject.count === 1 ? " student" : " students");

            card.append(name, value, detail);
            container.appendChild(card);
        });
}


// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {
    updateStatistics();
    updateRecentStudents();
    updateGradeChart();
    updateSubjectChart();
    updateSubjectAverages();
}


// ==========================================
// STUDENT REPORT PAGE
// ==========================================

function createReportPage() {
    if (document.getElementById("report")) return;

    const reportPage = document.createElement("section");

    reportPage.className = "page";
    reportPage.id = "report";

    reportPage.innerHTML = `
        <div class="section-intro page-intro">
            <div>
                <p class="eyebrow">INDIVIDUAL PERFORMANCE</p>
                <h2>Student Report</h2>
                <p class="section-description">
                    Review the student's academic performance.
                </p>
            </div>
        </div>

        <div class="report-actions">
            <button type="button" class="report-back-button" id="reportBackButton">
                ← Back to Students
            </button>

            <button type="button" class="primary-button" id="printReportButton">
                Print / Save as PDF
            </button>
        </div>

        <article class="panel report-panel" id="reportContent">

            <div class="report-top">
                <div class="report-brand">
                    <div class="report-brand-mark">S</div>
                    <div>
                        <h2>StudentHub</h2>
                        <p>STUDENT RECORD EXPLORER</p>
                    </div>
                </div>
                <span class="eyebrow">ACADEMIC REPORT</span>
            </div>

            <div class="report-heading">
                <h2>Student Performance Report</h2>
                <p>Individual academic record and performance summary.</p>
            </div>

            <div class="report-student-card">
                <h3 id="reportStudentName"></h3>
                <p id="reportStudentSubject"></p>
                <p id="reportStudentId"></p>
            </div>

            <div class="report-metrics">
                <div class="report-metric">
                    <span>MARK</span>
                    <strong id="reportMark"></strong>
                </div>

                <div class="report-metric">
                    <span>GRADE</span>
                    <strong id="reportGrade"></strong>
                </div>

                <div class="report-metric">
                    <span>RESULT</span>
                    <strong id="reportResult"></strong>
                </div>
            </div>

            <div class="report-performance">
                <h3>Performance Overview</h3>

                <p id="reportPerformanceText"></p>

                <div class="report-progress-track">
                    <div class="report-progress-fill" id="reportProgress"></div>
                </div>

                <p id="reportPercentage"></p>
            </div>

            <div class="report-footer">
                Generated using StudentHub · JavaScript Experiment Lab
            </div>

        </article>
    `;

    const footer = document.querySelector(".main-footer");

    footer.parentNode.insertBefore(reportPage, footer);

    document.getElementById("reportBackButton")
        .addEventListener("click", function() {
            showPage("students");
        });

    document.getElementById("printReportButton")
        .addEventListener("click", function() {
            window.print();
        });
}

function showStudentReport(studentId) {
    const student = students.find(item => item.id === studentId);

    if (!student) {
        showMessage("Student record not found.");
        return;
    }

    createReportPage();

    document.getElementById("reportStudentName").textContent =
        student.name;

    document.getElementById("reportStudentSubject").textContent =
        "Subject: " + student.subject;

    document.getElementById("reportStudentId").textContent =
        "Student Record ID: " + student.id;

    document.getElementById("reportMark").textContent =
        student.mark + " / 100";

    document.getElementById("reportGrade").textContent =
        getGrade(student.mark);

    document.getElementById("reportResult").textContent =
        getResult(student.mark);

    document.getElementById("reportPerformanceText").textContent =
        student.name + " achieved " + student.mark +
        " marks in " + student.subject + ".";

    document.getElementById("reportProgress").style.width =
        student.mark + "%";

    document.getElementById("reportPercentage").textContent =
        student.mark + "% of the total marks";

    showPage("report");
}


// ==========================================
// ADD AND EDIT STUDENT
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

    const previousStudents = students.map(student => ({ ...student }));
    const wasEditing = editingStudentId !== null;

    if (wasEditing) {
        const student = students.find(
            item => item.id === editingStudentId
        );

        if (!student) {
            showMessage("Student record not found.");
            return;
        }

        student.name = name;
        student.subject = subject;
        student.mark = mark;
    } else {
        let newId = Date.now();

        while (students.some(student => student.id === newId)) {
            newId++;
        }

        students.push({
            id: newId,
            name: name,
            subject: subject,
            mark: mark
        });
    }

    if (!saveStudents()) {
        students = previousStudents;
        return;
    }

    prepareNewStudent();

    document.getElementById("searchInput").value = "";

    updateDashboard();
    displayStudents();
    showPage("students");

    showMessage(
        wasEditing
            ? "Student details updated successfully!"
            : "Student added successfully!"
    );
});


// ==========================================
// EDIT STUDENT
// ==========================================

function editStudent(studentId) {
    const student = students.find(
        item => item.id === studentId
    );

    if (!student) return;

    editingStudentId = studentId;

    document.getElementById("name").value = student.name;
    document.getElementById("subject").value = student.subject;
    document.getElementById("mark").value = student.mark;

    document.getElementById("formHeading").textContent =
        "Edit Student Details";

    document.getElementById("saveStudentButton").textContent =
        "Update Student";

    document.getElementById("cancelEditButton").hidden = false;

    showPage("add");
}

document.getElementById("cancelEditButton")
    .addEventListener("click", function() {
        prepareNewStudent();
        showPage("students");
    });


// ==========================================
// STUDENT ACTIONS: REPORT, EDIT, DELETE
// ==========================================

document.getElementById("studentList")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button[data-id]");

        if (!button) return;

        const studentId = Number(button.dataset.id);

        if (!Number.isSafeInteger(studentId) || studentId <= 0) {
            return;
        }

        if (button.classList.contains("report-btn")) {
            showStudentReport(studentId);
            return;
        }

        if (button.classList.contains("edit-btn")) {
            editStudent(studentId);
            return;
        }

        if (button.classList.contains("delete-btn")) {
            const confirmed = confirm(
                "Are you sure you want to delete this student record?"
            );

            if (!confirmed) return;

            const previousStudents = students.map(
                student => ({ ...student })
            );

            students = students.filter(
                student => student.id !== studentId
            );

            if (!saveStudents()) {
                students = previousStudents;
                return;
            }

            filterAndDisplayStudents();
            updateDashboard();

            showMessage("Student record deleted.");
        }
    });


// ==========================================
// EXPORT JSON
// ==========================================

document.getElementById("exportBtn")
    .addEventListener("click", function() {

        if (students.length === 0) {
            showMessage("There are no records to export.");
            return;
        }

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

        showMessage("Student records exported as JSON!");
    });


// ==========================================
// EXPORT CSV
// ==========================================

document.getElementById("csvExportBtn")
    .addEventListener("click", function() {

        if (students.length === 0) {
            showMessage("There are no records to export.");
            return;
        }

        const columns = [
            "ID",
            "Student Name",
            "Subject",
            "Mark",
            "Grade"
        ];

        function escapeCSV(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }

        const rows = students.map(student => [
            student.id,
            student.name,
            student.subject,
            student.mark,
            getGrade(student.mark)
        ]);

        const csvContent = [
            columns,
            ...rows
        ].map(row =>
            row.map(escapeCSV).join(",")
        ).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "student-records.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showMessage("Student records exported as CSV!");
    });


// ==========================================
// VALIDATE IMPORTED JSON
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

document.getElementById("importFile")
    .addEventListener("change", async function(event) {

        const file = event.target.files[0];

        if (!file) return;

        try {
            const content = await file.text();
            const importedRecords = JSON.parse(content);

            if (!validateRecords(importedRecords)) {
                throw new Error("Invalid student data.");
            }

            const confirmed = confirm(
                `Import ${importedRecords.length} student record(s)? This will replace your current records.`
            );

            if (!confirmed) return;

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

            document.getElementById("searchInput").value = "";

            updateDashboard();
            displayStudents();

            showMessage("Student records imported successfully!");

        } catch (error) {
            showMessage("Import failed. Please select a valid JSON file.");
        } finally {
            event.target.value = "";
        }
    });


// ==========================================
// CLEAR ALL RECORDS
// ==========================================

document.getElementById("resetBtn")
    .addEventListener("click", function() {

        const confirmed = confirm(
            "This will permanently clear all student records saved in this browser. Continue?"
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

        showMessage("All student records have been cleared.");
    });


// ==========================================
// INITIALISE APPLICATION
// ==========================================

students = loadStudents();

applyTheme(loadTheme());

updateDashboard();
displayStudents();
