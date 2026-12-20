(function () {
  'use strict';

  const pending = new Map();

  function load(file) {
    if (pending.has(file)) return pending.get(file);

    const request = fetch('data/' + file + '.json', {
      cache: 'no-cache'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(
            file + ': HTTP ' + response.status
          );
        }
        return response.json();
      })
      .catch(error => {
        pending.delete(file);
        throw error;
      });

    pending.set(file, request);
    return request;
  }

  function forget(file) {
    pending.delete(file);
  }

  function show(app, request, render, back) {
    const box = document.createElement('div');
    box.className = 'card';

    const message = document.createElement('p');
    message.className = 'q sm';
    message.setAttribute('role', 'status');
    message.textContent = 'Loading lessons…';

    const retry = document.createElement('button');
    retry.className = 'big gold';
    retry.textContent = 'Try again';
    retry.hidden = true;

    const cancel = document.createElement('button');
    cancel.className = 'big ghost';
    cancel.textContent = 'Back';
    cancel.onclick = back;

    box.append(message, retry, cancel);
    app.replaceChildren(box);

    function attempt() {
      retry.hidden = true;
      message.textContent = 'Loading lessons…';

      Promise.resolve()
        .then(request)
        .then(
          () => {
            if (box.parentNode === app) render();
          },
          error => {
            console.error('Lesson loading failed', error);

            if (box.parentNode !== app) return;

            message.textContent =
              'Could not load lessons. Check your connection.';
            retry.hidden = false;
          }
        );
    }

    retry.onclick = attempt;
    attempt();
  }

  window.OAK_DATA = { load, forget, show };
})();
