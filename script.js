(() => {

    /* CONSTANTS */
    const button = document.querySelector("#shuffle");
    const board = document.querySelector("#board");
    const modal = document.querySelector("#modal");

    /* VARIABLES */
    let cardA = null;
    let cardB = null;
    let score = 0;

    /* FUNCTIONS */

    function shuffle() {}

    function flipCard(event) {
        const card = event.target.closest(".card");
        if (!card) return;
        if (card.classList.contains("is-flipped")) return;
        if (cardA && cardB) return;

        card.classList.toggle("is-flipped");

        if (!cardA) { // pas de card sélectionnée
            cardA = card;
        } else { // comparaison des deux cards
            cardB = card;
            isMatch()
        }
    }

    function isMatch() {
        let iconeA = cardA.querySelector("i").classList.value;
        let iconeB = cardB.querySelector("i").classList.value;

        if (iconeA == iconeB) {
            cardA = null;
            cardB = null;
            if (++score == 8) {
                //console.log("win")
                modal.classList.toggle("is-open");
                modal.classList.toggle("modal--win");
            }
        } else {
            setTimeout(() => {
                cardA.classList.toggle("is-flipped");
                cardB.classList.toggle("is-flipped");
                cardA = null;
                cardB = null;
            }, 1000)
        }
    }

    /* EVENT LISTENERS */

    button.addEventListener("click", shuffle);
    board.addEventListener("click", flipCard);

})();