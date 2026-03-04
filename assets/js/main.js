(function () {
  "use strict";

  const getElements = (selector, all = false) =>
    all ? Array.from(document.querySelectorAll(selector.trim())) : document.querySelector(selector.trim());

  const addEventListenerToElements = (eventType, selector, callback, all = false) => {
    const elements = getElements(selector, all);
    if (elements) {
      if (Array.isArray(elements)) {
        elements.forEach(element => element.addEventListener(eventType, callback));
      } else {
        elements.addEventListener(eventType, callback);
      }
    }
  };

  const smoothScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleActiveNavLink = (clickedLink, navLinks) => {
    navLinks.forEach(link => link.classList.remove("active"));
    clickedLink.classList.add("active");
  };

  const toggleHeaderAndSections = (header, sections, sectionToShow, isHeaderTop) => {
    if (!isHeaderTop) {
      header.classList.add("header-top");
      setTimeout(() => {
        sections.forEach(section => section.classList.remove("section-show"));
        sectionToShow.classList.add("section-show");
      }, 350);
    } else {
      sections.forEach(section => section.classList.remove("section-show"));
      sectionToShow.classList.add("section-show");
    }
  };

  addEventListenerToElements("click", "#navbar .nav-link", function (event) {
    const section = getElements(this.hash);
    if (section) {
      event.preventDefault();

      const navbar = getElements("#navbar");
      const header = getElements("#header");
      const sections = getElements("section", true);
      const navLinks = getElements("#navbar .nav-link", true);

      toggleActiveNavLink(this, navLinks);

      if (navbar.classList.contains("navbar-mobile")) {
        navbar.classList.remove("navbar-mobile");
        const mobileNavToggle = getElements(".mobile-nav-toggle");
        mobileNavToggle.classList.toggle("bi-list");
        mobileNavToggle.classList.toggle("bi-x");
      }

      if (this.hash === "#header") {
        header.classList.remove("header-top");
        sections.forEach(sec => sec.classList.remove("section-show"));
        return;
      }

      toggleHeaderAndSections(header, sections, section, header.classList.contains("header-top"));
      smoothScrollToTop();
    }
  }, true);

  window.addEventListener("load", () => {
    const initialHash = window.location.hash;
    if (initialHash) {
      const initialSection = getElements(initialHash);
      if (initialSection) {
        const header = getElements("#header");
        const navLinks = getElements("#navbar .nav-link", true);

        header.classList.add("header-top");

        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === initialHash);
        });

        setTimeout(() => {
          initialSection.classList.add("section-show");
        }, 350);

        smoothScrollToTop();
      }
    }
  });

})();

const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
const navLinks = document.querySelector('.navbar ul');

mobileNavToggle.addEventListener('click', () => {
  navLinks.classList.toggle('dead');
});
const controllers = [
  { src: "assets/img/ps1.png", year: "PS1 (1995)" },
  { src: "assets/img/nintendo64.png", year: "Nintendo 64 (1996)" },
  { src: "assets/img/xbox.png", year: "X-box original (2001)" },
  { src: "assets/img/xbox360.png", year: "X-box 360 (2005)" },
  { src: "assets/img/ps3.png", year: "PS3 (2006)" },
  { src: "assets/img/wii.png", year: "Nintendo Wii (2006)" },
  { src: "assets/img/xbox1.png", year: "X-box One (2013)" },
  { src: "assets/img/ps4.png", year: "PS4 (2013)" },
  { src: "assets/img/switch.png", year: "Nintendo Switch (2017)" },
  { src: "assets/img/xboxS.png", year: "X-box series X/S elite (2020)" },
  { src: "assets/img/ps5.png", year: "PS5 (2020)" },
  { src: "assets/img/nes.png", year: "NES (1985)" },
];

let currentIndex = 0;

const controllerImage = document.getElementById("controller");
const yearText = document.getElementById("year");

function updateController() {
  controllerImage.style.opacity = 0;
  yearText.style.opacity = 0;

  setTimeout(() => {
    controllerImage.src = controllers[currentIndex].src;
    yearText.textContent = controllers[currentIndex].year;
    controllerImage.style.opacity = 1;
    yearText.style.opacity = 1;
    currentIndex = (currentIndex + 1) % controllers.length;
  }, 1000);

}
setInterval(updateController, 2500);

/* De aici incepe partea din ianuarie 2025*/

/*MINIGAME*/
const gameContainer = document.getElementById('gameContainer');
const timerElement = document.getElementById('timer');
const startGameButton = document.getElementById('startGame');
const playerNameInput = document.getElementById('player-name');
const imageCountSelect = document.getElementById('imageCount');
const difficultySelect = document.getElementById('difficulty');
const noOverlapCheckbox = document.getElementById('noOverlap');

let startTime = null;
let timerInterval = null;
let imagesRemaining = 0;
let finalTime = 0;
let currentDifficulty = '';
let currentImageCount = 0;
let imagePath = '';
let noOverlap = false;
const occupiedPositions = [];


function fetchGameConfig() {
  return fetch('ajax.json')
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to load game configuration: ${response.status}`);
      }
      return response.json();
    })
    .then(config => config.gameConfig) 
    .catch(error => {
      console.error(error);
      return null;
    });
}


function populateDropdowns(config) {
  const { availableSettings } = config;


  availableSettings.difficulties.forEach(difficulty => {
    const option = document.createElement('option');
    option.value = difficulty;
    option.textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    difficultySelect.appendChild(option);
  });


  availableSettings.imageCounts.forEach(count => {
    const option = document.createElement('option');
    option.value = count;
    option.textContent = count;
    imageCountSelect.appendChild(option);
  });
}


function getUserSettings() {
  const imageCount = parseInt(imageCountSelect.value);
  const difficulty = difficultySelect.value;
  const noOverlap = noOverlapCheckbox.checked;

  return {
    imagePath: 'assets/img/space_invader.png',
    numberOfImages: imageCount,
    difficulty: difficulty,
    noOverlap: noOverlap
  };
}

function getRandomPositionNoOverlap(containerWidth, containerHeight, imageWidth, imageHeight) {
  let position;
  let isOverlapping;
  let maxAttempts = 100;
  let attempts = 0;

  do {
    position = {
      x: Math.floor(Math.random() * (containerWidth - imageWidth)),
      y: Math.floor(Math.random() * (containerHeight - imageHeight)),
    };

    isOverlapping = occupiedPositions.some(pos => {
      return (
        Math.abs(pos.x - position.x) < imageWidth &&
        Math.abs(pos.y - position.y) < imageHeight
      );
    });

    attempts++;
    if (attempts >= maxAttempts) {
      alert("Nu exista suficient spatiu pentru a plasa imaginile fara suprapuneri.");
      return null;
    }
  } while (isOverlapping);

  occupiedPositions.push(position);
  return position;
}

function getRandomPositionWithOverlap(containerWidth, containerHeight, imageWidth, imageHeight) {
  return {
    x: Math.floor(Math.random() * (containerWidth - imageWidth)),
    y: Math.floor(Math.random() * (containerHeight - imageHeight)),
  };
}

function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsedTime = Date.now() - startTime;
    const seconds = Math.floor(elapsedTime / 1000);
    const milliseconds = elapsedTime % 1000;
    timerElement.textContent = `Timp: ${seconds}.${milliseconds.toString().padStart(3, '0')}s`;
  }, 10);
}

function resetGame() {
  clearInterval(timerInterval);
  timerElement.textContent = 'Timp: 0.000s';
  startTime = null;
  gameContainer.innerHTML = '';
  finalTime = 0;
  occupiedPositions.length = 0;
  const submitButton = document.getElementById('submit-result');
  if (submitButton) submitButton.disabled = false;
}

function startGame() {
  resetGame();


  fetchGameConfig().then(config => {
    let userSettings = getUserSettings(); 

    if (!config) {
      alert('Failed to load game configuration. Using default values.');
      config = { defaultSettings: userSettings }; 
    }


    config = { ...config.defaultSettings, ...userSettings };


    imagePath = config.imagePath;
    currentImageCount = config.numberOfImages;
    currentDifficulty = config.difficulty;
    noOverlap = config.noOverlap;
    imagesRemaining = currentImageCount;

    const containerStyles = window.getComputedStyle(gameContainer);
    const containerWidth = parseInt(containerStyles.width);
    const containerHeight = parseInt(containerStyles.height);

    for (let i = 0; i < currentImageCount; i++) {
      const img = document.createElement('img');
      img.src = imagePath;
      img.alt = 'Clickable Image';
      img.classList.add('clickable-image');

      let randomPosition;
      if (noOverlap) {
        randomPosition = getRandomPositionNoOverlap(containerWidth, containerHeight, 100, 100);
        if (randomPosition === null) return;
      } else {
        randomPosition = getRandomPositionWithOverlap(containerWidth, containerHeight, 100, 100);
      }

      img.style.left = `${randomPosition.x}px`;
      img.style.top = `${randomPosition.y}px`;

      let imageRemoved = false;

      const removeImage = () => {
        if (imageRemoved) return;
        imageRemoved = true;

        img.style.opacity = '0.1';
        setTimeout(() => img.remove(), 50);
        imagesRemaining--;

        if (startTime === null) {
          startTimer();
        }

        if (imagesRemaining === 0) {
          clearInterval(timerInterval);
          finalTime = (Date.now() - startTime) / 1000;
          alert(`Felicitari! Ai reusit sa invingi extraterestrii in ${finalTime.toFixed(3)} secunde!`);
        }
      };

      if (currentDifficulty === 'clasic') {
        img.addEventListener('click', removeImage);
      } else if (currentDifficulty === 'hover') {
        img.addEventListener('mouseover', removeImage);
      }

      img.draggable = false;
      gameContainer.appendChild(img);
    }
  });
}

startGameButton.addEventListener('click', startGame);


fetchGameConfig().then(config => {
  if (config) {
    populateDropdowns(config);
  }
});




/* LEADERBOARD */


const leaderboards = JSON.parse(localStorage.getItem('leaderboards')) || {};


function saveLeaderboards() {
  localStorage.setItem('leaderboards', JSON.stringify(leaderboards));
}


function displayLeaderboard() {
  const leaderboardList = document.getElementById('leaderboard');
  leaderboardList.innerHTML = '';

  const allEntries = Object.values(leaderboards).flat();

  allEntries.sort((a, b) => a.time - b.time);


  allEntries.forEach((entry) => {
    const listItem = document.createElement('li');
    listItem.textContent = `${entry.name}  ㅤㅤ  ${entry.time}s, ${entry.imageCount} extraterestri, ${entry.difficulty}`;
    leaderboardList.appendChild(listItem);
  });
}


document.getElementById('submit-result').addEventListener('click', () => {
  const playerName = document.getElementById('player-name').value;
  if (playerNameInput.checkValidity()) {
    if (playerName && finalTime > 0) {

      const submitButton = document.getElementById('submit-result');
      submitButton.disabled = true;

      const leaderboardKey = `${currentDifficulty}-${currentImageCount}`;
      const leaderboard = leaderboards[leaderboardKey] || [];


      leaderboard.push({
        name: playerName,
        time: finalTime,
        imageCount: currentImageCount,
        difficulty: currentDifficulty,
      });


      leaderboard.sort((a, b) => a.time - b.time);


      if (leaderboard.length > 10) {
        leaderboard.pop();
      }

      leaderboards[leaderboardKey] = leaderboard;


      saveLeaderboards();

      displayLeaderboard();

    } else {
      alert('Inca nu ai ternimat jocul, sau nu ai ales un nume');
    }
  } else {
    alert('Numele tau nu se termina cu ":D". Deoarece ai reusit, ar trebui sa fii o persoana fericita, asa ca adauga :D la sfarsitul numelui tau');
  }
});



displayLeaderboard();











//SESIUNI LOGIN

const loginSection = document.getElementById('login-section');
const gameSection = document.getElementById('game-section');
const loginInput = document.getElementById('login-input');
const loginButton = document.getElementById('login-button');
const logoutButton = document.getElementById('logout-button');
const playerNameDisplay = document.getElementById('player-name'); 


function checkLoginStatus() {
  const playerName = localStorage.getItem('playerName');
  if (playerName) {
    loginSection.style.display = 'none';
    gameSection.style.display = 'block';
    alert(`Bine ai venit, ${playerName}!`);
    playerNameDisplay.textContent = ` ${playerName}`;
  } else {
    loginSection.style.display = 'block';
    gameSection.style.display = 'none';
  }
}
loginButton.addEventListener('click', () => {
  const playerName = loginInput.value.trim();

  const namePattern = /^[A-Za-z\s]+$/;

  if (!playerName) {
    alert('Te rog sa introduci un nume pentru a te putea loga!');
  } else if (!namePattern.test(playerName)) {
    alert('Este putin probabil ca acela sa fie numele tau real');
  } else {
    localStorage.setItem('playerName', playerName); 
    checkLoginStatus(); 
  }
});
logoutButton.addEventListener('click', () => {
  localStorage.removeItem('playerName'); 
  checkLoginStatus(); 
});
checkLoginStatus();































