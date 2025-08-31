let selectedOption = '0'; // Default to disabled
let mouseEntryPosition = '';
let hoverStartTime = 0;

// Listen for the selected option from the popup
chrome.storage.local.get(['selectedOption'], (result) => {
    if (result.selectedOption) {
        selectedOption = result.selectedOption;
    }
});

// Add listeners for dynamically added buttons
const observer = new MutationObserver(() => {
    addListenersToButtons();
});
observer.observe(document.body, { childList: true, subtree: true });

function addListenersToButtons() {
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.removeEventListener('mouseenter', handleMouseEnter);
        button.removeEventListener('mousemove', handleMouseMove);
        button.removeEventListener('mouseleave', handleMouseLeave);

        button.addEventListener('mouseenter', handleMouseEnter);
        button.addEventListener('mousemove', handleMouseMove);
        button.addEventListener('mouseleave', handleMouseLeave);
    });

    const hrefs = document.querySelectorAll('a');
    hrefs.forEach(href => {
        href.removeEventListener('mouseenter', handleMouseEnter);
        href.removeEventListener('mousemove', handleMouseMove);
        href.removeEventListener('mouseleave', handleMouseLeave);

        href.addEventListener('mouseenter', handleMouseEnter);
        href.addEventListener('mousemove', handleMouseMove);
        href.addEventListener('mouseleave', handleMouseLeave);
    });
}

function handleMouseEnter(event) {
    // Clear any existing state
    mouseEntryPosition = '';
    hoverStartTime = 0;

    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Determine entry position based on coordinates
    if (y < rect.height * 0.25) {
        mouseEntryPosition = 'top';
    }
}

function handleMouseMove(event) {
    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;

    if (selectedOption === '3') {
        // Start the timer when the mouse enters the right 25% of the button
        if (x > rect.width * 0.75 && hoverStartTime === 0) {
            hoverStartTime = Date.now();
        } else if (x <= rect.width * 0.75) {
            // Reset the timer if the mouse moves out of the zone
            hoverStartTime = 0;
        }
    }
}

function handleMouseLeave(event) {
    if (selectedOption === '0') return;

    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    let isValidSecret = false;
    const leavePosition = determineLeavePosition(rect, x, y);

    if (selectedOption === '1' && mouseEntryPosition === 'top' && leavePosition === 'right') {
        isValidSecret = true;
    } else if (selectedOption === '2' && mouseEntryPosition === 'top' && leavePosition === 'top') {
        isValidSecret = true;
    } else if (selectedOption === '3' && hoverStartTime !== 0) {
        // Check if the hover time is > 300 ms
        if (Date.now() - hoverStartTime >= 300) {
            isValidSecret = true;
        }
    }

    // If the secret is valid, trigger a click
    if (isValidSecret) {
        event.target.click();
    }
}

function determineLeavePosition(rect, x, y) {
    if (y < 0) return 'top';
    if (x > rect.width) return 'right';
    if (y > rect.height) return 'bottom';
    if (x < 0) return 'left';
    return '';
}

// Initial listener setup
addListenersToButtons();