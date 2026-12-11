// Bitta darsning kaliti, masalan "html:1-2".
function lessonKey(courseId, lessonId) {
  return courseId + ':' + lessonId;
}

function isLessonDone(progress, courseId, lessonId) {
  return Boolean(progress.completed[lessonKey(courseId, lessonId)]);
}

function saveProgress(progress) {
  const saved = DataStore.writeProgress(store.state.session, progress);
  if (saved) store.set({ progress });
  return saved;
}

function openLesson(courseId, lessonId) {
  const progress = DataStore.readProgress(store.state.session);
  if (!progress.started[courseId]) {
    progress.started[courseId] = new Date().toISOString();
  }
  progress.last = { courseId, lessonId };
  return saveProgress(progress);
}

function setLessonDone(courseId, lessonId, done) {
  const progress = DataStore.readProgress(store.state.session);
  const key = lessonKey(courseId, lessonId);
  if (done) progress.completed[key] = new Date().toISOString();
  else delete progress.completed[key];
  return saveProgress(progress);
}

function resetProgress() {
  return saveProgress({ started: {}, completed: {} });
}

function percentage(done, total) {
  if (total === 0) return 0;
  return Math.round(done * 100 / total);
}

function courseProgress(course, progress) {
  const lessons = flatLessons(course);
  let done = 0;
  let next;
  for (const entry of lessons) {
    if (isLessonDone(progress, course.id, entry.lesson.id)) done++;
    else if (!next) next = entry;
  }
  return {
    done,
    total: lessons.length,
    percent: percentage(done, lessons.length),
    next: next ?? lessons[0],
    started: Boolean(progress.started[course.id]) || done > 0,
  };
}

function learningStats(progress) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);

  let startedCourses = 0;
  let totalLessons = 0;
  let completed = 0;
  let seconds = 0;
  let thisWeek = 0;
  for (const course of courses) {
    const result = courseProgress(course, progress);
    if (!result.started) continue;
    startedCourses++;
    totalLessons += result.total;
    completed += result.done;
    for (const entry of flatLessons(course)) {
      const date = progress.completed[lessonKey(course.id, entry.lesson.id)];
      if (!date) continue;
      seconds += toSeconds(entry.lesson.duration);
      if (new Date(date) >= monday) thisWeek++;
    }
  }
  return {
    startedCourses, completed, thisWeek,
    percent: percentage(completed, totalLessons),
    hours: Math.round((seconds / 3600) * 10) / 10,
    points: completed * 10,
  };
}

function recentLessons(progress, limit = 5) {
  const recent = [];
  for (const course of courses) {
    for (const entry of flatLessons(course)) {
      const at = progress.completed[lessonKey(course.id, entry.lesson.id)];
      if (at) recent.push({ course, ...entry, at });
    }
  }
  recent.sort((a, b) => b.at.localeCompare(a.at));
  return recent.slice(0, limit);
}
