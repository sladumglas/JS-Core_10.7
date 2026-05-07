const input = document.querySelector('.search__input');
const autocompleteList = document.querySelector('.autocomplete');
const repositoriesList = document.querySelector('.repositories');

function debounce(callback, delay) {
  let timerId;

  return function (...args) {
    clearTimeout(timerId);

    timerId = setTimeout(() => {
      callback.apply(this, args);
    }, delay);
  };
}

function clearAutocomplete() {
  autocompleteList.innerHTML = '';
}

function createAutocompleteItem(repository) {
  const item = document.createElement('li');

  item.classList.add('autocomplete__item');
  item.textContent = repository.name;

  item.addEventListener('click', () => {
    addRepository(repository);
    input.value = '';
    clearAutocomplete();
  });

  return item;
}

function renderAutocomplete(repositories) {
  clearAutocomplete();

  repositories.forEach((repository) => {
    const item = createAutocompleteItem(repository);
    autocompleteList.append(item);
  });
}

async function searchRepositories(query) {
  if (query.trim() === '') {
    clearAutocomplete();
    return;
  }

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5`
    );

    if (!response.ok) {
      throw new Error('Ошибка запроса');
    }

    const data = await response.json();

    renderAutocomplete(data.items);
  } catch (error) {
    console.log(error);
    clearAutocomplete();
  }
}

function addRepository(repository) {
  const item = document.createElement('li');

  item.classList.add('repositories__item');

  item.innerHTML = `
    <p class="repositories__text">Name: ${repository.name}</p>
    <p class="repositories__text">Owner: ${repository.owner.login}</p>
    <p class="repositories__text">Stars: ${repository.stargazers_count}</p>
    <button class="repositories__delete" type="button" aria-label="Удалить репозиторий"></button>
  `;

  const deleteButton = item.querySelector('.repositories__delete');

  deleteButton.addEventListener('click', () => {
    item.remove();
  });

  repositoriesList.append(item);
}

const debouncedSearchRepositories = debounce(searchRepositories, 500);

input.addEventListener('input', (event) => {
  debouncedSearchRepositories(event.target.value);
});