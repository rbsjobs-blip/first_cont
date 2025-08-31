document.addEventListener('DOMContentLoaded', () => {
    const definitionsColumn = document.getElementById('definitions-column');
    const termsColumn = document.getElementById('terms-column');
    const activityArea = document.getElementById('activity-area');
    const svg = document.getElementById('connection-svg');
    const checkBtn = document.getElementById('check-answers-btn');
    const resetBtn = document.getElementById('reset-btn');
    const feedbackContainer = document.getElementById('feedback-container');

    const pairs = [
        { id: 1, term: 'budget', definition: 'We only have a limited amount of money available for the project.' },
        { id: 2, term: 'teamwork', definition: 'The main problem is that no one knows what anyone else is doing. We need a schedule where everyone works together for the project to succeed.' },
        { id: 3, term: 'updates', definition: 'Could you send me regular reports with the most recent information about our progress?' },
        { id: 4, term: 'deadline', definition: 'We have to finish the project by a certain point in time.' },
        { id: 5, term: 'objectives', definition: 'This project has three main things we are trying to achieve.' },
        { id: 6, term: 'milestone', definition: 'I really feel we are making progress now because today we completed a very important stage in the project.' },
        { id: 7, term: 'resources', definition: 'The reason we’re behind schedule is because I don’t have all the supplies and human expertise that I requested at the beginning.' }
    ];

    let selectedItem = null;
    let connections = [];

    const shuffle = (array) => array.sort(() => Math.random() - 0.5);

    const createItem = (text, id, type) => {
        const item = document.createElement('div');
        item.classList.add('item', `${type}-item`);
        item.dataset.matchId = id;
        item.textContent = text;
        return item;
    };

    const init = () => {
        // Clear any existing content
        definitionsColumn.innerHTML = '';
        termsColumn.innerHTML = '';
        svg.innerHTML = '';
        connections = [];
        selectedItem = null;

        const shuffledTerms = shuffle([...pairs]);
        const shuffledDefinitions = shuffle([...pairs]);

        shuffledDefinitions.forEach(pair => {
            definitionsColumn.appendChild(createItem(pair.definition, pair.id, 'definition'));
        });

        shuffledTerms.forEach(pair => {
            termsColumn.appendChild(createItem(pair.term, pair.id, 'term'));
        });

        // Reset UI state
        document.querySelectorAll('.item').forEach(item => item.classList.remove('selected', 'connected', 'correct', 'incorrect'));
        checkBtn.disabled = true;
        checkBtn.style.display = 'inline-block';
        resetBtn.style.display = 'none';
        feedbackContainer.textContent = '';
    };

    const getAnchorPoint = (element, side) => {
        const rect = element.getBoundingClientRect();
        const containerRect = activityArea.getBoundingClientRect();
        const x = side === 'left' ? rect.left - containerRect.left : rect.right - containerRect.left;
        const y = rect.top - containerRect.top + rect.height / 2;
        return { x, y };
    };

    const drawLine = (startElem, endElem) => {
        const startPoint = getAnchorPoint(startElem, 'right');
        const endPoint = getAnchorPoint(endElem, 'left');

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', startPoint.x);
        line.setAttribute('y1', startPoint.y);
        line.setAttribute('x2', endPoint.x);
        line.setAttribute('y2', endPoint.y);
        svg.appendChild(line);
        return line;
    };

    const updateLines = () => {
        connections.forEach(conn => {
            const startPoint = getAnchorPoint(conn.definition, 'right');
            const endPoint = getAnchorPoint(conn.term, 'left');
            conn.line.setAttribute('x1', startPoint.x);
            conn.line.setAttribute('y1', startPoint.y);
            conn.line.setAttribute('x2', endPoint.x);
            conn.line.setAttribute('y2', endPoint.y);
        });
    };

    const handleItemClick = (e) => {
        const clickedItem = e.target.closest('.item');
        if (!clickedItem || clickedItem.classList.contains('connected')) return;

        if (!selectedItem) {
            selectedItem = clickedItem;
            clickedItem.classList.add('selected');
        } else {
            // Prevent connecting two items of the same type
            if (selectedItem.classList[1] === clickedItem.classList[1]) {
                selectedItem.classList.remove('selected');
                selectedItem = clickedItem;
                clickedItem.classList.add('selected');
                return;
            }

            // We have a pair
            selectedItem.classList.remove('selected');
            selectedItem.classList.add('connected');
            clickedItem.classList.add('connected');

            const definition = selectedItem.classList.contains('definition-item') ? selectedItem : clickedItem;
            const term = selectedItem.classList.contains('term-item') ? selectedItem : clickedItem;

            const line = drawLine(definition, term);
            connections.push({ definition, term, line });

            selectedItem = null;

            if (connections.length === pairs.length) {
                checkBtn.disabled = false;
            }
        }
    };

    const checkAnswers = () => {
        let correctCount = 0;
        activityArea.removeEventListener('click', handleItemClick); // Disable further clicks

        connections.forEach(conn => {
            const isCorrect = conn.definition.dataset.matchId === conn.term.dataset.matchId;
            const feedbackClass = isCorrect ? 'correct' : 'incorrect';
            
            conn.line.classList.add(feedbackClass);
            // Optional: add feedback to items too
            // conn.definition.classList.add(feedbackClass);
            // conn.term.classList.add(feedbackClass);

            if (isCorrect) {
                correctCount++;
            }
        });

        feedbackContainer.textContent = `You scored ${correctCount} out of ${pairs.length}.`;
        checkBtn.style.display = 'none';
        resetBtn.style.display = 'inline-block';
    };

    const resetActivity = () => {
        init();
        activityArea.addEventListener('click', handleItemClick);
    };

    // Event Listeners
    activityArea.addEventListener('click', handleItemClick);
    checkBtn.addEventListener('click', checkAnswers);
    resetBtn.addEventListener('click', resetActivity);
    window.addEventListener('resize', updateLines);

    // Initial setup
    init();
});