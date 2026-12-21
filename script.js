
// Sample student records
const sampleStudents = [
    { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
    { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 }
];

let students = [...sampleStudents];

// 1. FUNCTIONS

// Function to calculate grade
function getGrade(mark) {
    if (mark >= 90) return "A+";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";

    return "Needs practice";
}

// Function to calculate average
function calculateAverage() {
    if (students.length === 0) return 0;

    const total = students.reduce(
        (sum, student) => sum + student.mark, 0
    );

    return (total / students.length).toFixed(2);
}

// Function to find highest mark
function findHighest() {
    if (students.length === 0) return 0;

    return Math.max(
        ...students.map(student => student.mark)
    );
}

// Function to update statistics
function updateStatistics() {
    document.getElementById("total").textContent =
        students.length;

    document.getElementById("average").textContent =
        calculateAverage();

    document.getElementById("highest").textContent =
        findHighest();
}

// Function to display student records
function displayStudents(records = students) {
    const list = document.getElementById("studentList");

    list.innerHTML = "";

    records.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.subject,
            student.mark,
            getGrade(student.mark)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = student.id;

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        list.appendChild(row);
    });

    updateStatistics();
}

// Function to display messages
function showMessage(message) {
    document.getElementById("message").textContent =
        message;
}


// 2. ARRAYS AND ADD STUDENT

document.getElementById("studentForm")
    .addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const mark = Number(document.getElementById("mark").value);

    if (
        name === "" ||
        subject === "" ||
        !Number.isInteger(mark) ||
        mark < 0 ||
        mark > 100
    ) {
        showMessage("Please enter valid student details.");
        return;
    }

    const newStudent = {
        id: students.length > 0
            ? Math.max(...students.map(s => s.id)) + 1
            : 1,
        name: name,
        subject: subject,
        mark: mark
    };

    students.push(newStudent);

    this.reset();

    document.getElementById("search").value = "";

    displayStudents();

    showMessage("Student added successfully!");
});


// 3. STRINGS AND SEARCH

document.getElementById("search")
    .addEventListener("input", function() {

    const searchText = this.value.trim().toLowerCase();

    const found = students.filter(student =>
        student.name.toLowerCase().includes(searchText) ||
        student.subject.toLowerCase().includes(searchText)
    );

    displayStudents(found);
});


// DELETE STUDENT USING FILTER

document.getElementById("studentList")
    .addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-btn")) {

        const id = Number(event.target.dataset.id);

        students = students.filter(
            student => student.id !== id
        );

        displayStudents();

        showMessage("Student deleted successfully!");
    }
});


// 4. OBJECTS

// Each student is represented as an object
// containing id, name, subject and mark.


// 5. FILE HANDLING - JSON EXPORT

document.getElementById("exportBtn")
    .addEventListener("click", function() {

    const jsonText = JSON.stringify(students, null, 2);

    const blob = new Blob([jsonText], {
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

    showMessage("Student records exported successfully!");
});


// FUNCTION TO VALIDATE IMPORTED DATA

function validateRecords(records) {

    if (!Array.isArray(records)) {
        return false;
    }

    const validRecords = records.every(student =>
        student !== null &&
        typeof student === "object" &&
        Number.isInteger(student.id) &&
        student.id > 0 &&
        typeof student.name === "string" &&
        student.name.trim() !== "" &&
        typeof student.subject === "string" &&
        student.subject.trim() !== "" &&
        Number.isInteger(student.mark) &&
        student.mark >= 0 &&
        student.mark <= 100
    );

    const uniqueIds = new Set(
        records.map(student => student.id)
    );

    return validRecords &&
        uniqueIds.size === records.length;
}


// JSON IMPORT USING BROWSER FILE API

document.getElementById("importFile")
    .addEventListener("change", async function() {

    const file = this.files[0];

    if (!file) return;

    try {
        const text = await file.text();

        const records = JSON.parse(text);

        if (!validateRecords(records)) {
            throw new Error("Invalid student record format.");
        }

        students = records;

        document.getElementById("search").value = "";

        displayStudents();

        showMessage("Student records imported successfully!");

    } catch (error) {

        showMessage("Import failed: " + error.message);

    }

    this.value = "";
});


// RESET SAMPLE DATA

document.getElementById("resetBtn")
    .addEventListener("click", function() {

    students = [...sampleStudents];

    document.getElementById("studentForm").reset();
    document.getElementById("search").value = "";

    displayStudents();

    showMessage("Sample data restored successfully!");
});


// INITIAL DISPLAY

displayStudents();

