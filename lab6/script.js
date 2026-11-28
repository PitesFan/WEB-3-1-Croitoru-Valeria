const STORAGE_KEY = "students";

const form = document.getElementById("studentForm");
const nameInput = document.getElementById("nameInput");
const ageInput = document.getElementById("ageInput");
const groupInput = document.getElementById("groupInput");
const emailInput = document.getElementById("emailInput");
const errorBox = document.getElementById("errorBox");
const list = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const countLabel = document.getElementById("countLabel");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

let students = [];
let editingId = null;

const showError = (message) => {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
};

const hideError = () => {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
};

const loadStudents = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    students = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    students = [];
    showError("Local Storage is not available. Data will not be saved.");
  }
};

const saveStudents = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (error) {
    showError("Could not save data in Local Storage.");
  }
};

const updateCount = () => {
  countLabel.textContent = `Total: ${students.length}`;
};

const buildMessage = (text) => {
  const wrapper = document.createElement("div");
  wrapper.className = "col-12";

  const p = document.createElement("p");
  p.className = "text-center";
  p.textContent = text;

  wrapper.appendChild(p);
  return wrapper;
};

const buildField = (className, label, value) => {
  const p = document.createElement("p");
  p.className = className;
  p.textContent = `${label}: ${value}`;
  return p;
};

const buildActionButton = (label, action, id, outline) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = outline
    ? "btn btn-outline-dark btn-sm"
    : "btn btn-dark btn-sm";
  btn.dataset.action = action;
  btn.dataset.id = String(id);
  btn.textContent = label;
  return btn;
};

const buildCard = (student) => {
  const column = document.createElement("div");
  column.className = "col-12 col-sm-6";

  const card = document.createElement("div");
  card.className = "card mono-card h-100";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const title = document.createElement("h5");
  title.className = "card-title";
  title.textContent = student.name;

  const age = buildField("mb-1", "Age", student.age);
  const group = buildField("mb-1", "Group", student.group);
  const email = buildField("mb-3", "Email", student.email);

  const actions = document.createElement("div");
  actions.className = "d-flex gap-2 mt-auto";
  actions.append(
    buildActionButton("Edit", "edit", student.id, true),
    buildActionButton("Delete", "delete", student.id, false),
  );

  body.append(title, age, group, email, actions);
  card.appendChild(body);
  column.appendChild(card);

  return column;
};

const renderStudents = () => {
  list.textContent = "";
  updateCount();

  const search = searchInput.value.trim().toLowerCase();
  const visible = search
    ? students.filter((s) => s.name.toLowerCase().includes(search))
    : students;

  if (students.length === 0) {
    list.appendChild(buildMessage("No students registered."));
    return;
  }

  if (visible.length === 0) {
    list.appendChild(buildMessage("No students match the search."));
    return;
  }

  visible.forEach((student) => {
    list.appendChild(buildCard(student));
  });
};

const validateStudent = (student) => {
  if (!student.name || !student.age || !student.group || !student.email) {
    return "All fields are required.";
  }
  const age = Number(student.age);
  if (!Number.isInteger(age) || age <= 0) {
    return "Age must be a positive whole number.";
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(student.email)) {
    return "Please enter a valid email address.";
  }
  return "";
};

const resetForm = () => {
  form.reset();
  editingId = null;
  submitBtn.textContent = "Add student";
  cancelEditBtn.classList.add("d-none");
  nameInput.focus();
};

const startEditing = (id) => {
  const student = students.find((s) => s.id === id);
  if (!student) {
    return;
  }
  editingId = id;
  nameInput.value = student.name;
  ageInput.value = student.age;
  groupInput.value = student.group;
  emailInput.value = student.email;
  submitBtn.textContent = "Update student";
  cancelEditBtn.classList.remove("d-none");
  nameInput.focus();
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const student = {
    name: nameInput.value.trim(),
    age: ageInput.value.trim(),
    group: groupInput.value.trim(),
    email: emailInput.value.trim(),
  };

  const error = validateStudent(student);
  if (error) {
    showError(error);
    return;
  }

  hideError();

  if (editingId !== null) {
    const index = students.findIndex((s) => s.id === editingId);
    if (index !== -1) {
      students[index] = {
        id: editingId,
        name: student.name,
        age: Number(student.age),
        group: student.group,
        email: student.email,
      };
    }
  } else {
    students.push({
      id: Date.now(),
      name: student.name,
      age: Number(student.age),
      group: student.group,
      email: student.email,
    });
  }

  saveStudents();
  renderStudents();
  resetForm();
});

cancelEditBtn.addEventListener("click", () => {
  hideError();
  resetForm();
});

searchInput.addEventListener("input", renderStudents);

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "edit") {
    startEditing(id);
    return;
  }

  if (action === "delete") {
    students = students.filter((student) => student.id !== id);
    if (editingId === id) {
      resetForm();
    }
    saveStudents();
    renderStudents();
  }
});

clearAllBtn.addEventListener("click", () => {
  if (students.length === 0) {
    return;
  }
  const confirmed = window.confirm(
    "Delete all students? This cannot be undone.",
  );
  if (!confirmed) {
    return;
  }
  students = [];
  saveStudents();
  resetForm();
  hideError();
  renderStudents();
});

loadStudents();
renderStudents();
