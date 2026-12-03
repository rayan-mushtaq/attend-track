
// Load saved subjects from Local Storage

let subjects = JSON.parse(
    localStorage.getItem("attendTrackSubjects") || "[]"
);

let editIndex = -1;

const form = document.getElementById("subjectForm");
const subjectName = document.getElementById("subjectName");
const totalClasses = document.getElementById("totalClasses");
const attendedClasses = document.getElementById("attendedClasses");


// Save data in browser

function saveData() {
    localStorage.setItem(
        "attendTrackSubjects",
        JSON.stringify(subjects)
    );
}


// Calculate attendance percentage

function calculateAttendance(attended, total) {
    if (total === 0) {
        return 0;
    }

    return (attended / total) * 100;
}


// Calculate classes required to reach 75%

function classesRequired(attended, total) {
    return Math.max(0, 3 * total - 4 * attended);
}


// Calculate classes that can be missed

function classesCanMiss(attended, total) {
    return Math.max(
        0,
        Math.floor((4 * attended - 3 * total) / 3)
    );
}


// Prevent subject names from being treated as HTML

function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}


// Add or update a subject

form.addEventListener("submit", function(event) {

    event.preventDefault();

    let name = subjectName.value.trim();
    let total = Number(totalClasses.value);
    let attended = Number(attendedClasses.value);

    if (
        name === "" ||
        !Number.isInteger(total) ||
        !Number.isInteger(attended) ||
        total < 0 ||
        attended < 0 ||
        attended > total
    ) {
        alert("Please enter valid subject and attendance details.");
        return;
    }

    let subject = {
        name: name,
        total: total,
        attended: attended
    };

    if (editIndex === -1) {
        subjects.push(subject);
    } else {
        subjects[editIndex] = subject;
    }

    resetForm();
    saveData();
    displaySubjects();
});


// Display all subjects

function displaySubjects() {

    let list = document.getElementById("subjectList");

    list.innerHTML = "";

    if (subjects.length === 0) {
        list.innerHTML = `
            <div class="empty-message">
                No subjects added yet.
                Add your first subject to get started.
            </div>
        `;
    }

    subjects.forEach(function(subject, index) {

        let percentage = calculateAttendance(
            subject.attended,
            subject.total
        );

        let status = percentage >= 75
            ? "safe"
            : "shortage";

        let advice;

        if (subject.total === 0) {

            advice = "No classes recorded yet.";

        } else if (percentage >= 75) {

            let canMiss = classesCanMiss(
                subject.attended,
                subject.total
            );

            advice = `You can safely miss ${canMiss} class(es).`;

        } else {

            let required = classesRequired(
                subject.attended,
                subject.total
            );

            advice = `Attend ${required} consecutive class(es) to reach 75%.`;
        }

        list.innerHTML += `

            <div class="subject-card">

                <div class="subject-header">

                    <h3>${escapeHTML(subject.name)}</h3>

                    <span class="percentage ${status}">
                        ${percentage.toFixed(1)}%
                    </span>

                </div>

                <p class="attendance-info">
                    Attended: ${subject.attended}
                    | Total: ${subject.total}
                </p>

                <div class="progress-bar">
                    <div class="progress ${status}-bg"
                         style="width: ${percentage}%">
                    </div>
                </div>

                <p class="advice ${status}">
                    ${advice}
                </p>

                <div class="actions">

                    <button class="present-btn"
                            onclick="markPresent(${index})">
                        Present
                    </button>

                    <button class="absent-btn"
                            onclick="markAbsent(${index})">
                        Absent
                    </button>

                    <button class="edit-btn"
                            onclick="editSubject(${index})">
                        Edit
                    </button>

                    <button class="delete-btn"
                            onclick="deleteSubject(${index})">
                        Delete
                    </button>

                </div>

            </div>
        `;
    });

    updateDashboard();
}


// Mark a class as present

function markPresent(index) {

    subjects[index].total++;
    subjects[index].attended++;

    saveData();
    displaySubjects();
}


// Mark a class as absent

function markAbsent(index) {

    subjects[index].total++;

    saveData();
    displaySubjects();
}


// Edit subject details

function editSubject(index) {

    editIndex = index;

    subjectName.value = subjects[index].name;
    totalClasses.value = subjects[index].total;
    attendedClasses.value = subjects[index].attended;

    document.getElementById("formTitle").textContent =
        "Edit Subject";

    document.getElementById("submitButton").textContent =
        "Update Subject";

    document.getElementById("cancelButton").hidden = false;

    form.scrollIntoView({ behavior: "smooth" });
}


// Delete a subject

function deleteSubject(index) {

    if (confirm("Are you sure you want to delete this subject?")) {

        subjects.splice(index, 1);

        resetForm();
        saveData();
        displaySubjects();
    }
}


// Reset the form

function resetForm() {

    form.reset();
    editIndex = -1;

    document.getElementById("formTitle").textContent =
        "Add New Subject";

    document.getElementById("submitButton").textContent =
        "Add Subject";

    document.getElementById("cancelButton").hidden = true;
}


document.getElementById("cancelButton")
    .addEventListener("click", resetForm);


// Update dashboard statistics

function updateDashboard() {

    let total = 0;
    let attended = 0;
    let shortage = 0;

    subjects.forEach(function(subject) {

        total += subject.total;
        attended += subject.attended;

        if (
            subject.total > 0 &&
            calculateAttendance(
                subject.attended,
                subject.total
            ) < 75
        ) {
            shortage++;
        }
    });

    document.getElementById("subjectCount").textContent =
        subjects.length;

    document.getElementById("overallAttendance").textContent =
        calculateAttendance(attended, total).toFixed(1) + "%";

    document.getElementById("shortageCount").textContent =
        shortage;
}


// Display saved subjects when website opens

displaySubjects();
