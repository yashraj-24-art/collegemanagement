// Frontend: fetches student data, filters records, and updates dashboard statistics.
const API_URL = "/api/students";
const DASHBOARD_URL = "/api/dashboard";
const form = document.getElementById("student-form");
const formTitle = document.getElementById("form-title");
const idInput = document.getElementById("student-id");
const nameInput = document.getElementById("full-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const courseInput = document.getElementById("course");
const departmentInput = document.getElementById("department");
const semesterInput = document.getElementById("semester");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-edit");
const message = document.getElementById("message");
const searchInput = document.getElementById("search");
const courseFilter = document.getElementById("course-filter");
const tableBody = document.getElementById("students-table-body");
const studentCount = document.getElementById("student-count");
let allStudents = []; // Records currently loaded for the selected course.

// Display readable feedback to the user.
function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// Reusable fetch wrapper: parse JSON and throw a useful error for failed HTTP responses.
async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

// Dashboard: fetch total students, unique courses/departments, and counts per course.
async function loadDashboard() {
  try {
    const stats = await apiRequest(DASHBOARD_URL);
    document.getElementById("total-students").textContent = stats.totalStudents;
    document.getElementById("total-courses").textContent = stats.totalCourses;
    document.getElementById("total-departments").textContent = stats.totalDepartments;
    const list = document.getElementById("course-counts");
    list.replaceChildren();
    if (!stats.courseCounts.length) {
      const item = document.createElement("li");
      item.textContent = "No student data yet";
      list.appendChild(item);
    } else {
      stats.courseCounts.forEach((entry) => {
        const item = document.createElement("li");
        item.textContent = `${entry.course}: ${entry.studentCount}`;
        list.appendChild(item);
      });
    }
  } catch (error) {
    showMessage(`Dashboard could not load: ${error.message}`, "error");
  }
}

// Ask the backend for all students or just the selected course.
async function loadStudents() {
  studentCount.textContent = "Loading students...";
  try {
    const course = courseFilter.value;
    const url = course ? `${API_URL}?course=${encodeURIComponent(course)}` : API_URL;
    allStudents = await apiRequest(url);
    renderStudents();
  } catch (error) {
    studentCount.textContent = "Could not load records.";
    showMessage(`${error.message}. Check that Node.js and MySQL are running.`, "error");
  }
}

// Create a cell with textContent so user data is not interpreted as HTML.
function addTextCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value ?? "";
  row.appendChild(cell);
}

// Draw table rows and apply the search box to the current course results.
function renderStudents() {
  const term = searchInput.value.trim().toLowerCase();
  const shown = allStudents.filter((s) =>
    [s.full_name, s.email, s.phone, s.course, s.department, s.semester]
      .join(" ").toLowerCase().includes(term)
  );
  tableBody.replaceChildren();
  studentCount.textContent = `${shown.length} student(s) shown`;
  if (!shown.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.className = "empty-row";
    cell.textContent = "No matching students. Change the filters or add a record.";
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  shown.forEach((student) => {
    const row = document.createElement("tr");
    [student.full_name, student.email, student.phone, student.course,
      student.department, student.semester].forEach((value) => addTextCell(row, value));

    const actionCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "action-buttons";
    // Buttons store a student ID for the shared click handler below.
    const edit = document.createElement("button");
    edit.type = "button"; edit.textContent = "Edit"; edit.className = "secondary";
    edit.dataset.action = "edit"; edit.dataset.id = student.id;
    const remove = document.createElement("button");
    remove.type = "button"; remove.textContent = "Delete"; remove.className = "danger";
    remove.dataset.action = "delete"; remove.dataset.id = student.id;
    actions.append(edit, remove);
    actionCell.appendChild(actions);
    row.appendChild(actionCell);
    tableBody.appendChild(row);
  });
}

// POST creates a record; PUT updates the selected record.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Avoid a full browser page reload.
  const id = idInput.value;
  const student = {
    full_name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    course: courseInput.value,
    department: departmentInput.value,
    semester: Number(semesterInput.value)
  };
  try {
    await apiRequest(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(student)
    });
    showMessage(id ? "Student updated." : "Student added.", "success");
    resetForm();
    await Promise.all([loadStudents(), loadDashboard()]);
  } catch (error) { showMessage(error.message, "error"); }
});

// Event delegation means dynamically created Edit/Delete buttons need no individual listeners.
tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  const student = allStudents.find((item) => String(item.id) === String(id));

  if (button.dataset.action === "edit" && student) {
    idInput.value = student.id;
    nameInput.value = student.full_name;
    emailInput.value = student.email;
    phoneInput.value = student.phone;
    courseInput.value = student.course;
    departmentInput.value = student.department;
    semesterInput.value = student.semester;
    formTitle.textContent = "Edit student";
    saveButton.textContent = "Update student";
    cancelButton.classList.remove("hidden");
    nameInput.focus();
    return;
  }

  if (button.dataset.action === "delete" && window.confirm("Delete this student record?")) {
    try {
      await apiRequest(`${API_URL}/${id}`, { method: "DELETE" });
      showMessage("Student deleted.", "success");
      await Promise.all([loadStudents(), loadDashboard()]);
    } catch (error) { showMessage(error.message, "error"); }
  }
});

// Reset the form to create mode.
function resetForm() {
  form.reset();
  idInput.value = "";
  formTitle.textContent = "Add a student";
  saveButton.textContent = "Save student";
  cancelButton.classList.add("hidden");
}
cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderStudents);
courseFilter.addEventListener("change", loadStudents);
document.getElementById("refresh-button").addEventListener("click", () => {
  Promise.all([loadStudents(), loadDashboard()]);
});

// Initial load for both table and dashboard.
Promise.all([loadStudents(), loadDashboard()]);
