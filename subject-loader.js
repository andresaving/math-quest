(function () {
  'use strict';

  const counts = {
    science: 180,
    history: 180,
    worldview: 180
  };

  const ready = new Set();
  const lessons = window.LESSONS = {};

  for (const [subject, count] of Object.entries(counts)) {
    lessons[subject] = new Array(count);
  }

  function has(subject) {
    return ready.has(subject);
  }

  async function ensure(subject) {
    if (has(subject)) return lessons[subject];

    if (!Object.prototype.hasOwnProperty.call(counts, subject)) {
      throw new Error('Unknown subject: ' + subject);
    }

    const rows = await OAK_DATA.load(subject);

    if (
      !Array.isArray(rows) ||
      rows.length !== counts[subject] ||
      !rows.every(row => row && row.id && row.mid)
    ) {
      OAK_DATA.forget(subject);
      throw new Error('Invalid curriculum: ' + subject);
    }

    const target = lessons[subject];

    // Preserve references already held by other code.
    for (let i = 0; i < rows.length; i++) {
      target[i] = rows[i];
    }

    ready.add(subject);
    return target;
  }

  window.OAK_SUBJECTS = { has, ensure };
})();
