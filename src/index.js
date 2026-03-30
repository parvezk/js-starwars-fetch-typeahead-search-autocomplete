import "./styles.scss";
//https://swapi.py4e.com/documentation#search
const create = (el) => document.createElement(el);
const url = "https://swapi.py4e.com/api";
//Get random characters
(() => {
	const $ = { btn: null, el: null };
	const fetchRandom = (evt) => {
		evt.preventDefault();
		const randomNum = Math.floor(Math.random() * 50);
		const endpoint = `${url}/people/${randomNum}/?format=json`;
		try {
			fetch(endpoint)
				.then((response) => response && response.json())
				.then((data) => {
					displayRandom(data, $.el);
					fetchMovies(data.films, $.el);
				})
				.catch((error) => console.log(error))
				.finally(() => {});
		} catch (error) {
			console.log(error);
		}
	};

	const displayRandom = async (data, el) => {
		if (!Object.keys(data).length || !data.name) return;
		if (el.firstElementChild && el.firstElementChild.matches(".left"))
			el.firstElementChild.replaceWith(); // remove div.left

		const left = await getHTML(data, "left-template");
		el.insertAdjacentElement("afterbegin", left);

		const span = create("span");
		span.textContent = `Movies: ${data.films.length}`;
		left.insertBefore(span, left.firstElementChild.nextElementSibling);
	};

	const getSpeciesName = async (species) => {
		if (!species.length) return null;
		const response = await fetch(species[0]);
		if (!response.ok) return null;
		const result = await response.json();
		return result.name;
	};

	const getHTML = async ({ name, url, species, homeworld }, templateId) => {
		const getSuffix = (str, word) => str.slice(str.indexOf(word) + word.length);
		const template = document.getElementById(templateId);
		const html = template.content.cloneNode(true).firstElementChild;
		const [h3, small, span] = html.querySelectorAll("h3, small, span");

		h3.textContent = name;
		small.lastElementChild.textContent = `${getSuffix(homeworld, "planets")}`;

		const type = await getSpeciesName(species);
		span.lastElementChild.textContent = type ? type : `${getSuffix(url, "people")}`;
		return html;
	};

	const fetchMovies = async (films, el) => {
		if (!films || !films.length) return;

		const requests = films
			.map((url) => `${url}?format=json`)
			.map((url) => fetch(url).then((res) => res && res.json()));

		const list = await Promise.all(requests)
			.then((values) => values)
			.catch((error) => consolel.log(error));

		const frag = new DocumentFragment();
		for (const { title, director } of list) {
			const li = create("li");
			// li.innerHTML = `Movie: <strong>${title}</strong>; Director: <strong>${director}</strong>`;
			li.insertAdjacentHTML(
				"afterbegin",
				`Movie: <strong>${title}</strong>; Director: <strong>${director}</strong>`
			);
			frag.appendChild(li);
		}

		const ol = create("ol");
		ol.appendChild(frag);

		if (el.hasChildNodes() && el.lastElementChild.classList.contains("right")) {
			el.lastElementChild.replaceChildren(ol);
		} else {
			const right = create("div");
			right.className = "right";
			right.appendChild(ol);
			el.insertAdjacentElement("beforeend", right);
		}
	};

	$.btn = document.querySelector("#random-btn");
	$.el = $.btn.nextElementSibling;
	$.btn.addEventListener("click", fetchRandom);
})();
// Search auto suggestion
(() => {
	let timeoutId = null;
	const $ = { input: null, div: null };

	const searchQuery = ({ target: { value } }) => {
		// evt.preventDefault();
		debounce(fetchClient, value, 300);
	};

	const debounce = (callback, value, delay) => {
		if (timeoutId) clearTimeout(timeoutId);
		timeoutId = setTimeout(() => callback(value), delay);
	};

	const fetchClient = (query) => {
		//https://swapi.py4e.com/api/people/?search=
		const endpoint = `${url}/people/?search=${query}`;
		try {
			fetch(endpoint)
				.then((response) => response && response.json())
				.then(({ results, count }) => {
					clearChildren();
					if (count > 0) renderResults(results);
				})
				.catch((error) => console.log(error));
		} catch (error) {
			console.log(error);
		}
	};

	const clearChildren = () => {
		if ($.div.hasChildNodes() || $.div.childElementCount > 0 || $.div.children.length) {
			while ($.div.firstElementChild) $.div.removeChild($.div.firstChild);
			// replaceWith(); replaceChildren();
		}
	};

	const renderResults = (results) => {
		if (!results.length) return;
		const frag = document.createDocumentFragment();

		results.forEach(({ name }) => {
			const li = create("li");
			li.classList.add("item");
			li.textContent = name;
			frag.appendChild(li);
		});
		$.div.appendChild(frag);
	};

	$.input = document.forms["search-form"].elements["search"];
	$.div = document.getElementById("search-results");
	$.input.addEventListener("keyup", searchQuery);
})();
