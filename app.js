const courses = [
  { id: "coffee", title: "手沖咖啡入門", teacher: "林子晴", category: "生活品味", duration: "90 分鐘", price: 980, color: "#a9bea6", description: "認識咖啡風味、研磨與水溫，親手沖出穩定好喝的一杯。", sessions: [{ offset: 3, time: "10:00", seats: 5 }, { offset: 8, time: "14:00", seats: 2 }] },
  { id: "photo", title: "手機攝影構圖", teacher: "陳映安", category: "創意設計", duration: "120 分鐘", price: 1200, color: "#d7b39f", description: "不需要專業相機，掌握光線與構圖，日常也能拍出好照片。", sessions: [{ offset: 4, time: "19:00", seats: 8 }, { offset: 11, time: "13:30", seats: 6 }] },
  { id: "excel", title: "Excel 高效工作術", teacher: "王志遠", category: "職場技能", duration: "150 分鐘", price: 1600, color: "#92aaa2", description: "從常用函數到資料整理，建立真正能節省時間的工作流程。", sessions: [{ offset: 5, time: "18:30", seats: 10 }, { offset: 12, time: "09:30", seats: 4 }] },
  { id: "floral", title: "自然系花藝設計", teacher: "周庭羽", category: "生活品味", duration: "120 分鐘", price: 1880, color: "#c9b9c3", description: "練習花材搭配與結構安排，完成一件有季節感的桌花作品。", sessions: [{ offset: 6, time: "14:00", seats: 3 }, { offset: 13, time: "14:00", seats: 7 }] },
  { id: "presentation", title: "簡報敘事與表達", teacher: "許家豪", category: "職場技能", duration: "180 分鐘", price: 2200, color: "#aeb6ce", description: "把複雜資訊變成清楚故事，提升簡報結構與台上表達力。", sessions: [{ offset: 7, time: "09:00", seats: 12 }, { offset: 15, time: "13:00", seats: 9 }] },
  { id: "watercolor", title: "旅行水彩手帳", teacher: "吳若琳", category: "創意設計", duration: "120 分鐘", price: 1450, color: "#d5c59c", description: "用簡單線條與透明水彩，記錄旅途中最想留下的風景。", sessions: [{ offset: 9, time: "10:30", seats: 1 }, { offset: 16, time: "14:30", seats: 5 }] }
];

const state = { category: "全部課程", search: "", bookings: JSON.parse(localStorage.getItem("courseBookings") || "[]") };
const categoryFilters = document.querySelector("#categoryFilters");
const courseGrid = document.querySelector("#courseGrid");
const bookingModal = document.querySelector("#bookingModal");
const bookingsModal = document.querySelector("#bookingsModal");
const bookingForm = document.querySelector("#bookingForm");

function formatDate(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return new Intl.DateTimeFormat("zh-TW", { month: "long", day: "numeric", weekday: "short" }).format(date);
}

function sessionKey(courseId, session) { return `${courseId}-${session.offset}-${session.time}`; }
function bookedSeats(key) { return state.bookings.filter(item => item.sessionKey === key).length; }
function availableSeats(course, session) { return Math.max(0, session.seats - bookedSeats(sessionKey(course.id, session))); }

function renderFilters() {
  const categories = ["全部課程", ...new Set(courses.map(course => course.category))];
  categoryFilters.innerHTML = categories.map(category => `<button class="filter-button ${state.category === category ? "active" : ""}" data-category="${category}" type="button">${category}</button>`).join("");
}

function renderCourses() {
  const keyword = state.search.toLowerCase();
  const filtered = courses.filter(course => {
    const categoryMatch = state.category === "全部課程" || course.category === state.category;
    const textMatch = `${course.title}${course.teacher}${course.description}`.toLowerCase().includes(keyword);
    return categoryMatch && textMatch;
  });
  document.querySelector("#resultStatus").textContent = `共找到 ${filtered.length} 堂課程`;
  document.querySelector("#emptyState").hidden = filtered.length !== 0;
  courseGrid.innerHTML = filtered.map(course => {
    const next = course.sessions.find(session => availableSeats(course, session) > 0);
    return `<article class="course-card">
      <div class="course-visual" style="--card-color:${course.color}"><span>${course.category}</span></div>
      <div class="course-body">
        <h3>${course.title}</h3>
        <p class="course-description">${course.description}</p>
        <div class="course-info"><span>${course.teacher} 講師</span><span>${course.duration}</span></div>
        <div class="course-bottom">
          <div><div class="price">NT$ ${course.price.toLocaleString()}</div><small>${next ? `${formatDate(next.offset)}，剩 ${availableSeats(course, next)} 名` : "目前額滿"}</small></div>
          <button class="book-button" data-book="${course.id}" type="button" ${next ? "" : "disabled"}>立即預約</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

function openBooking(courseId) {
  const course = courses.find(item => item.id === courseId);
  document.querySelector("#courseId").value = course.id;
  document.querySelector("#selectedCourse").innerHTML = `<strong>${course.title}</strong><span>${course.teacher} 講師 · ${course.duration} · NT$ ${course.price.toLocaleString()}</span>`;
  const select = document.querySelector("#sessionSelect");
  select.innerHTML = course.sessions.map((session, index) => {
    const seats = availableSeats(course, session);
    return `<option value="${index}" ${seats === 0 ? "disabled" : ""}>${formatDate(session.offset)} ${session.time}（剩 ${seats} 名）</option>`;
  }).join("");
  bookingModal.showModal();
}

function saveBookings() {
  localStorage.setItem("courseBookings", JSON.stringify(state.bookings));
  document.querySelector("#bookingCount").textContent = state.bookings.length;
  renderCourses();
}

function renderBookings() {
  const list = document.querySelector("#bookingsList");
  if (!state.bookings.length) {
    list.innerHTML = `<div class="no-bookings"><h3>目前沒有預約</h3><p>選一堂感興趣的課程，開始安排學習吧。</p></div>`;
    return;
  }
  list.innerHTML = state.bookings.map(booking => `<article class="booking-item">
    <div><h3>${booking.courseTitle}</h3><p>${booking.date} ${booking.time}</p><p>預約人：${booking.name}</p><p>預約編號：${booking.id}</p></div>
    <button class="cancel-booking" data-cancel="${booking.id}" type="button">取消預約</button>
  </article>`).join("");
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}

categoryFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderFilters();
  renderCourses();
});

document.querySelector("#searchInput").addEventListener("input", event => {
  state.search = event.target.value.trim();
  renderCourses();
});

courseGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-book]");
  if (button) openBooking(button.dataset.book);
});

bookingForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(bookingForm);
  const course = courses.find(item => item.id === data.get("courseId"));
  const session = course.sessions[Number(data.get("session"))];
  if (availableSeats(course, session) < 1) {
    showToast("這個場次剛剛額滿了，請選擇其他場次");
    openBooking(course.id);
    return;
  }
  state.bookings.push({
    id: `BK${Date.now().toString().slice(-8)}`,
    courseId: course.id,
    courseTitle: course.title,
    sessionKey: sessionKey(course.id, session),
    date: formatDate(session.offset),
    time: session.time,
    name: data.get("name"),
    phone: data.get("phone"),
    email: data.get("email"),
    note: data.get("note")
  });
  saveBookings();
  bookingForm.reset();
  bookingModal.close();
  showToast("預約完成，已加入我的預約");
});

document.querySelector("#openBookings").addEventListener("click", () => {
  renderBookings();
  bookingsModal.showModal();
});

document.querySelector("#bookingsList").addEventListener("click", event => {
  const button = event.target.closest("[data-cancel]");
  if (!button || !window.confirm("確定要取消這筆預約嗎？")) return;
  state.bookings = state.bookings.filter(item => item.id !== button.dataset.cancel);
  saveBookings();
  renderBookings();
  showToast("預約已取消");
});

document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => document.querySelector(`#${button.dataset.close}`).close()));
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); }));

document.querySelector("#currentYear").textContent = new Date().getFullYear();
document.querySelector("#bookingCount").textContent = state.bookings.length;
renderFilters();
renderCourses();
