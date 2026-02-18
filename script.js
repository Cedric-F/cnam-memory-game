(() => {

    /* CONSTANTS */

    const lives = document.getElementById('lives');
    const timer = document.getElementById('timer');
    const difficultySelect = document.getElementById('mode');
    const countdown = document.getElementById('countdown');
    const shuffleBtn = document.getElementById('shuffle');
    const board = document.querySelector('.board');
    const icons = ['star', 'heart', 'moon', 'sun', 'cloud', 'snowflake', 'bolt', 'leaf'];
    const MODE_CONFIG = {
        easy: { time: 75, lives: 5 },
        medium: { time: 60, lives: 4 },
        hard: { time: 45, lives: 3 }
    };
    const CARD_SELECTOR = '.card__face--back i';

    /* VARIABLES */

    let mapIdCards = {};
    let time = 0;
    let score = 0;
    let livesCount = 5;
    let coups = 0;
    let intervalTimer;
    let holderCard = null;

    /* FUNCTIONS */

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    function runTimer(cd = false) {
        console.log('run timer', cd, timer);
        if (cd) {
            time = MODE_CONFIG[difficultySelect.value].time;
            console.log(cd, time);
        } else time = 0;
        timer.textContent = formatTime(time);
        intervalTimer = setInterval(() => {
            time += cd ? -1 : 1;
            timer.textContent = formatTime(time);
            if (cd) {
                // si countdown activé, retirer une vie à chaque 100/lives % du temps écoulé
                const totalTime = MODE_CONFIG[difficultySelect.value].time;
                const timePerLife = totalTime / MODE_CONFIG[difficultySelect.value].lives;
                const livesToRemove = Math.floor((totalTime - time) / timePerLife);
                if (livesToRemove > MODE_CONFIG[difficultySelect.value].lives - livesCount) {
                    livesCount = MODE_CONFIG[difficultySelect.value].lives - livesToRemove;
                    [...lives.children].forEach((l, i) => l.classList.toggle('life--on', i < livesCount));
                } {
                    if (!livesCount) {
                        [...document.querySelectorAll('.card:not(.is-flipped)')].forEach(c => showCard(c, true));
                        openModal('lose');
                    }
                }
            }
            if (cd && time <= 0) {
                clearInterval(intervalTimer);
            }
        }, 1000);
    }

    function clearTimer() {
        time = 0;
        clearInterval(intervalTimer);
        timer.textContent = '00:00';
    }

    function checkWin() {
        if (document.querySelectorAll('.card.is-flipped').length === icons.length * 2) {
            openModal('win');
        } else if (!livesCount) {
            openModal('lose');
        }
    }

    function openModal(type) {
        clearInterval(intervalTimer);
        const modal = document.querySelector('.modal');
        modal.classList.add('is-open', `modal--${type}`);
        const modalTitle = modal.querySelector('.modal__title');
        modalTitle.textContent = type === 'win' ? 'Victoire !' : 'Défaite !';
        const modalDesc = modal.querySelector('.modal__desc');
        modalDesc.textContent = type === 'win' ? 'Toutes les paires ont été trouvées.' : 'Vous avez perdu toutes vos vies.';
        const modalTime = modal.querySelector('.modal__time');
        modalTime.textContent = timer.innerHTML;
        const modalMoves = modal.querySelector('.modal__moves');
        modalMoves.textContent = coups;
        const modalLives = modal.querySelector('.modal__lives');
        modalLives.innerHTML = lives.innerHTML;
    }

    function closeModal() {
        const modal = document.querySelector('.modal');
        modal.classList.remove('is-open', 'modal--win', 'modal--lose');
        clearTimer();
    }

    function hideCard(card) {
        card.querySelector(CARD_SELECTOR).className = '';
        card.classList.remove('is-flipped', 'card__red');
    }

    function showCard(card, red = false) {
        const icon = mapIdCards[card.id];
        card.querySelector(CARD_SELECTOR).className = `fas fa-${icon}`;
        card.classList.add('is-flipped');
        if (red) {
            card.classList.add('card__red');
        }
    }

    function checkMatch(card) {
        const mode = difficultySelect.value;
        
        if (!holderCard) { // première carte retournée
            holderCard = card;
            if ((mode === "easy")) showCard(card); // afficher la première carte si le mode est facile 
        } else { // deuxième carte retournée
            coups++;
            showCard(card);
            if ((mode !== "easy")) { // afficher les deux cartes si le mode est > facile
                showCard(holderCard);
            }
            if (mapIdCards[holderCard.id] !== mapIdCards[card.id]) { // pas de match
                board.removeEventListener('click', handleCardClick); // temporairement retirer l'écouteur pour éviter les clics pendant l'animation

                if (livesCount > 0) { // vérifier s'il reste des vies
                   !countdown.checked && [... lives.children][--livesCount].classList.toggle('life--on'); // retirer une vie

                    if (!livesCount) {
                        [holderCard, card, ...document.querySelectorAll('.card:not(.is-flipped)')].forEach(c => showCard(c, true)); // retourner toutes les cartes restantes
                        openModal('lose');
                    } else {
                        setTimeout((holderCard, card) => {
                            hideCard(holderCard);
                            hideCard(card);
                            board.addEventListener('click', handleCardClick); // réactiver l'écouteur après l'animation
                        }, 1000, holderCard, card);
                    }
                }
            } else {
                ++score >= 8 && checkWin();
            }
            holderCard = null;
        }
    }

    function handleCardClick(event) {
        const card = event.target.closest('.card');
        if (!card) return;
        if (holderCard === card) return; // éviter de cliquer deux fois sur la même carte

        checkMatch(card);
    }

    function setLives(count) {
        lives.innerHTML = '';
        livesCount = count;
        for (let i = 0; i < livesCount; i++) {
            const life = document.createElement('span');
            life.classList.add('life', 'life--on');
            life.setAttribute('aria-hidden', 'true');
            life.textContent = '♥';
            lives.appendChild(life);
        }
    }

    function createCard(card, id) {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card', 'is-flipped');
        cardElement.role = 'button';
        cardElement.id = id;
        const cardInner = document.createElement('div');
        cardInner.classList.add('card__inner');
        const cardFront = document.createElement('div');
        cardFront.classList.add('card__face', 'card__face--front');
        const cardBack = document.createElement('div');
        cardBack.classList.add('card__face', 'card__face--back');
        const icon = document.createElement('i');
        icon.className = `fas fa-${card}`;
        cardBack.appendChild(icon);
        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        cardElement.appendChild(cardInner);
        return cardElement;
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = ~~(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function createBoard() {
        clearTimer();
        const mode = difficultySelect.value;
        const cardArray = [...icons, ...icons];
        shuffle(cardArray); 
        [... lives.children].forEach(l => l.classList.add('life--on'));
        livesCount = MODE_CONFIG[mode].lives;
        setLives(livesCount);
        coups = 0;

        board.innerHTML = '';
        cardArray.forEach(card => {
            const uuid = crypto.randomUUID();
            const cardElement = createCard(card, uuid);
            mapIdCards[uuid] = card;
            board.appendChild(cardElement);
        });
        setTimeout(() => {
            document.querySelectorAll('.card').forEach(c => hideCard(c)); // retourner toutes les cartes après un court délai
            board.addEventListener('click', handleCardClick);
            runTimer(countdown.checked);
        }, 2500);
    }

    /* LISTENERS */

    shuffleBtn.addEventListener('click', createBoard);
    difficultySelect.addEventListener('change', createBoard);
    document.querySelector('.modal__close').addEventListener('click', closeModal);

    /* INITIALIZATION */
    createBoard();

})();